import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { verifyFirebaseIdToken } from '../lib/firebase-admin.ts';
import { db, isDatabaseConfigured } from '../db/index.ts';
import { userProfiles, users } from '../db/schema.ts';

// Session signing key: uses process.env.SESSION_SECRET when configured, else ephemeral in-memory random bytes
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
function getSessionSecret(): string {
  return process.env['SESSION_SECRET'] || EPHEMERAL_SESSION_SECRET;
}

const DEFAULT_INITIAL_ADMIN = 'faleelruja2003@gmail.com';
function getInitialAdminEmail(): string {
  return (process.env['INITIAL_ADMIN_EMAIL'] || DEFAULT_INITIAL_ADMIN).trim().toLowerCase();
}

export interface AuthenticatedUser {
  id: number;
  uid: string;
  email: string;
  role: 'user' | 'admin';
  authProvider: 'firebase' | 'local';
  displayName: string;
}

export interface AuthRequest extends Request {
  currentUser?: AuthenticatedUser;
}

/** Secure password hashing with Node crypto.scrypt and random 16-byte salt */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

/** Creates a compact HMAC-SHA256 signed token for email/password accounts (never stored in localStorage) */
export function issueLocalSessionToken(payload: { userId: number; uid: string; email: string; role: string }): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12h lifetime
  const data = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `cgl_${data}.${sig}`;
}

function verifyLocalSessionToken(token: string): { userId: number; uid: string; email: string; role: string } | null {
  if (!token.startsWith('cgl_')) return null;
  const raw = token.slice(4);
  const dot = raw.indexOf('.');
  if (dot <= 0) return null;
  const data = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
      userId: number;
      uid: string;
      email: string;
      role: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function syncFirebaseUser(uid: string, email: string, name?: string): Promise<AuthenticatedUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);

  if (existing.length > 0) {
    const row = existing[0];
    const shouldPromoteAdmin =
      normalizedEmail === getInitialAdminEmail() && row.role !== 'admin';
    if (shouldPromoteAdmin) {
      await db.update(users).set({ role: 'admin', updatedAt: new Date() }).where(eq(users.id, row.id));
    }
    const profileRows = await db.select().from(userProfiles).where(eq(userProfiles.userId, row.id)).limit(1);
    return {
      id: row.id,
      uid: row.uid,
      email: row.email,
      role: (shouldPromoteAdmin ? 'admin' : row.role) as 'user' | 'admin',
      authProvider: 'firebase',
      displayName: profileRows[0]?.displayName ?? name ?? normalizedEmail.split('@')[0],
    };
  }

  // Handle atomic upsert (including if email was previously registered)
  const initialRole = normalizedEmail === getInitialAdminEmail() ? 'admin' : 'user';
  const [inserted] = await db
    .insert(users)
    .values({
      uid,
      email: normalizedEmail,
      authProvider: 'firebase',
      role: initialRole,
      isActive: true,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: { email: normalizedEmail, updatedAt: new Date() },
    })
    .returning();

  await db
    .insert(userProfiles)
    .values({
      userId: inserted.id,
      displayName: (name || normalizedEmail.split('@')[0] || 'CyberGuard User').slice(0, 80),
      preferredLanguage: 'en',
      saveHistoryConsent: true,
      anonymizeStoredMessages: true,
    })
    .onConflictDoNothing();

  return {
    id: inserted.id,
    uid: inserted.uid,
    email: inserted.email,
    role: inserted.role as 'user' | 'admin',
    authProvider: 'firebase',
    displayName: name || normalizedEmail.split('@')[0],
  };
}

async function resolveUserFromRequest(req: Request): Promise<AuthenticatedUser | null> {
  if (!isDatabaseConfigured()) return null;
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;

  // 1. Local HMAC-SHA256 session token (PostgreSQL email/password accounts)
  if (token.startsWith('cgl_')) {
    const claims = verifyLocalSessionToken(token);
    if (!claims) return null;
    const rows = await db.select().from(users).where(eq(users.id, claims.userId)).limit(1);
    const userRow = rows[0];
    if (!userRow || !userRow.isActive) return null;
    const profiles = await db.select().from(userProfiles).where(eq(userProfiles.userId, userRow.id)).limit(1);
    return {
      id: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      role: userRow.role as 'user' | 'admin',
      authProvider: 'local',
      displayName: profiles[0]?.displayName ?? userRow.email.split('@')[0],
    };
  }

  // 2. Firebase ID token (Google Sign-In)
  try {
    const decoded = await verifyFirebaseIdToken(token);
    return await syncFirebaseUser(decoded.uid, decoded.email ?? '', decoded.name);
  } catch {
    return null;
  }
}

export async function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await resolveUserFromRequest(req);
    if (user) req.currentUser = user;
  } catch {
    // Do not block public endpoints when auth lookup fails silently
  }
  next();
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await resolveUserFromRequest(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
      return;
    }
    req.currentUser = user;
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.currentUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.currentUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges are required for this action.' });
    return;
  }
  next();
}

/** Lightweight sliding-window rate limiter per IP */
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count++;
    next();
  };
}
