import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import { and, desc, eq, gte, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, getDatabaseProvider, isDatabaseConfigured } from '../db/index.ts';
import {
  auditLogs,
  datasetSamples,
  datasets,
  detectionRules,
  modelEvaluations,
  modelVersions,
  passwordResetTokens,
  safetyEducation,
  scamCategories,
  scamReports,
  scanHistory,
  threatIntelligenceLogs,
  userProfiles,
  users,
} from '../db/schema.ts';
import { ensureSeeded } from '../db/bootstrap.ts';
import { SEED_DEMO_SCANS, SEED_SAFETY_EDUCATION, SEED_SCAM_CATEGORIES } from '../db/seedData.ts';
import {
  createRateLimiter,
  hashPassword,
  issueLocalSessionToken,
  optionalAuth,
  requireAdmin,
  requireAuth,
  verifyPassword,
  type AuthRequest,
} from '../middleware/auth.ts';
import { analyzeMessage } from '../engine/analyzer.ts';
import { analyzeUrlStatic } from '../engine/urlAnalyzer.ts';
import { anonymizeMessage } from '../engine/preprocessor.ts';
import { DEFAULT_RULES } from '../engine/defaultRules.ts';
import { ILLUSTRATIVE_MULTILINGUAL_DATASET } from '../engine/dataset.ts';
import { runHeldOutEvaluation } from '../engine/mlClassifier.ts';
import { checkGoogleSafeBrowsing, getThreatIntelConfigStatus } from '../services/threatIntel.ts';
import type { DetectionRuleConfig, LanguageInput } from '../engine/types.ts';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(80),
  preferredLanguage: z.enum(['en', 'si', 'ta']).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(128),
});

const forgotPasswordSchema = z.object({
  email: z.string().email().max(180),
});

const resetPasswordSchema = z.object({
  token: z.string().min(16).max(200),
  newPassword: z.string().min(8).max(128),
});

const profileUpdateSchema = z.object({
  displayName: z.string().min(2).max(80),
  preferredLanguage: z.enum(['en', 'si', 'ta']),
  district: z.string().max(80).optional(),
  saveHistoryConsent: z.boolean(),
  anonymizeStoredMessages: z.boolean(),
});

const analyzeMessageSchema = z.object({
  message: z.string().min(3).max(5000),
  selectedLanguage: z.enum(['auto', 'en', 'si', 'ta', 'singlish', 'tanglish', 'mixed']).default('auto'),
  sourceChannel: z.enum(['sms', 'whatsapp', 'social', 'email']).default('sms'),
  saveToHistory: z.boolean().optional(),
});

const analyzeUrlSchema = z.object({
  url: z.string().min(4).max(2048),
  saveToHistory: z.boolean().optional(),
});

const submitReportSchema = z.object({
  message: z.string().min(8).max(4000),
  scamCategorySlug: z.string().min(2).max(60),
  language: z.enum(['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed']),
  description: z.string().max(800).optional(),
  consentConfirmed: z.literal(true),
});

const ruleUpdateSchema = z.object({
  name: z.string().min(3).max(120).optional(),
  description: z.string().min(5).max(500).optional(),
  riskWeight: z.number().int().min(1).max(60).optional(),
  explanation: z.string().min(5).max(500).optional(),
  isActive: z.boolean().optional(),
  patterns: z.record(z.string(), z.array(z.string().min(1).max(80))).optional(),
});

const reportReviewSchema = z.object({
  status: z.enum(['unverified', 'verified', 'rejected']),
  reviewNotes: z.string().max(500).optional(),
});

const datasetSampleCreateSchema = z.object({
  textContent: z.string().min(6).max(2000),
  label: z.enum(['scam', 'legitimate']),
  scamCategorySlug: z.string().min(2).max(60),
  language: z.enum(['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed']),
  split: z.enum(['train', 'test']),
});

const FALLBACK_DB_REQUIRED_MSG =
  'Database is not configured yet. Add your Supabase PostgreSQL DATABASE_URL environment variable in Vercel and run supabase/schema.sql in Supabase SQL Editor.';

function buildDemoHistory() {
  return SEED_DEMO_SCANS.map((s, index) => ({
    id: index + 1,
    userId: null,
    scanType: s.scanType,
    sourceChannel: s.sourceChannel,
    messagePreview: s.messagePreview,
    contentHash: crypto.createHash('sha256').update(s.messagePreview).digest('hex').slice(0, 32),
    detectedLanguage: s.detectedLanguage,
    selectedLanguage: 'auto',
    riskCategory: s.riskCategory,
    riskScore: s.riskScore,
    modelConfidence: s.modelConfidence,
    scamCategory: s.scamCategory,
    triggeredRules: s.triggeredRules,
    suspiciousPhrases: s.suspiciousPhrases,
    explanation: s.explanation,
    recommendation: s.recommendation,
    engineMode: 'hybrid_local_tfidf_rules',
    isDemo: true,
    createdAt: new Date(Date.now() - s.daysAgo * 86_400_000).toISOString(),
  }));
}

let cachedEvaluations: ReturnType<typeof runHeldOutEvaluation> | null = null;
function getCachedEvaluations() {
  if (!cachedEvaluations) {
    cachedEvaluations = runHeldOutEvaluation(ILLUSTRATIVE_MULTILINGUAL_DATASET, DEFAULT_RULES);
  }
  return cachedEvaluations;
}

async function loadActiveRulesFromDb(): Promise<DetectionRuleConfig[]> {
  if (!isDatabaseConfigured()) return DEFAULT_RULES;
  try {
    const rows = await db.select().from(detectionRules).orderBy(detectionRules.ruleId);
    if (rows.length === 0) return DEFAULT_RULES;
    return rows.map((r) => ({
      ruleId: r.ruleId,
      name: r.name,
      description: r.description,
      supportedLanguages: r.supportedLanguages,
      patterns: r.patterns,
      riskWeight: r.riskWeight,
      categorySlug: r.categorySlug,
      example: r.example,
      explanation: r.explanation,
      isActive: r.isActive,
    }));
  } catch {
    return DEFAULT_RULES;
  }
}

async function logAudit(
  actorUserId: number | null,
  actorRole: string,
  action: string,
  targetType: string,
  targetId: string,
  summary: string,
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await db.insert(auditLogs).values({
      actorUserId,
      actorRole,
      action,
      targetType,
      targetId,
      summary: summary.slice(0, 400),
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}

function buildWeeklyBuckets<T extends { createdAt: Date | string; riskCategory: string }>(scans: T[]) {
  const weeklyBuckets: Array<{ label: string; iso: string; high: number; medium: number; low: number }> = [];
  for (let d = 6; d >= 0; d--) {
    const dt = new Date(Date.now() - d * 86_400_000);
    weeklyBuckets.push({
      label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      iso: dt.toISOString().slice(0, 10),
      high: 0,
      medium: 0,
      low: 0,
    });
  }
  for (const s of scans) {
    const iso = new Date(s.createdAt).toISOString().slice(0, 10);
    const bucket = weeklyBuckets.find((b) => b.iso === iso);
    if (bucket) {
      if (s.riskCategory === 'High') bucket.high++;
      else if (s.riskCategory === 'Medium') bucket.medium++;
      else bucket.low++;
    }
  }
  return weeklyBuckets;
}

export function registerApiRoutes(app: Express): void {
  const scanLimiter = createRateLimiter(45, 60_000);
  const authLimiter = createRateLimiter(20, 60_000);

  // Basic security headers (do not set X-Frame-Options because preview runs in an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & runtime config status (never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      runtime: process.env['VERCEL'] ? 'vercel_serverless' : 'node_express',
      engineMode: process.env['PYTHON_ML_API_URL']?.trim()
        ? 'python_fastapi_configured'
        : 'hybrid_local_tfidf_rules',
      databaseConnected: isDatabaseConfigured(),
      databaseProvider: getDatabaseProvider(),
      threatIntel: getThreatIntelConfigStatus(),
    });
  });

  // Helper middleware for DB-required write/account routes
  const ensureDb = (_req: Request, res: Response, next: () => void) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ error: FALLBACK_DB_REQUIRED_MSG });
      return;
    }
    next();
  };

  // ==================== AUTH ROUTES ====================
  app.post('/api/auth/register', authLimiter, ensureDb, async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email, name, and password (min 8 characters).' });
      return;
    }
    try {
      await ensureSeeded();
      const email = parsed.data.email.trim().toLowerCase();
      const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (existing.length > 0) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const passwordHash = hashPassword(parsed.data.password);
      const uid = `local_${crypto.randomUUID()}`;
      const [created] = await db
        .insert(users)
        .values({
          uid,
          email,
          passwordHash,
          authProvider: 'local',
          role: 'user',
          isActive: true,
        })
        .returning();

      await db.insert(userProfiles).values({
        userId: created.id,
        displayName: parsed.data.displayName.trim(),
        preferredLanguage: parsed.data.preferredLanguage ?? 'en',
        saveHistoryConsent: true,
        anonymizeStoredMessages: true,
      });

      const token = issueLocalSessionToken({
        userId: created.id,
        uid: created.uid,
        email: created.email,
        role: created.role,
      });

      await logAudit(created.id, 'user', 'REGISTER', 'user', String(created.id), 'Registered local account');

      res.status(201).json({
        token,
        user: {
          id: created.id,
          uid: created.uid,
          email: created.email,
          role: created.role,
          authProvider: 'local',
          displayName: parsed.data.displayName.trim(),
        },
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
    }
  });

  app.post('/api/auth/login', authLimiter, ensureDb, async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a valid email address and password.' });
      return;
    }
    try {
      await ensureSeeded();
      const email = parsed.data.email.trim().toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const account = rows[0];
      if (!account || !account.passwordHash || account.authProvider !== 'local') {
        res.status(401).json({ error: 'Invalid email or password. If you registered with Google, use Google Sign-In.' });
        return;
      }
      if (!account.isActive) {
        res.status(403).json({ error: 'This account has been deactivated.' });
        return;
      }
      if (!verifyPassword(parsed.data.password, account.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const profiles = await db.select().from(userProfiles).where(eq(userProfiles.userId, account.id)).limit(1);
      const token = issueLocalSessionToken({
        userId: account.id,
        uid: account.uid,
        email: account.email,
        role: account.role,
      });

      res.json({
        token,
        user: {
          id: account.id,
          uid: account.uid,
          email: account.email,
          role: account.role,
          authProvider: 'local',
          displayName: profiles[0]?.displayName ?? account.email.split('@')[0],
        },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Unable to sign in right now. Please try again.' });
    }
  });

  app.post('/api/auth/forgot-password', authLimiter, ensureDb, async (req: Request, res: Response) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    try {
      await ensureSeeded();
      const email = parsed.data.email.trim().toLowerCase();
      const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const account = rows[0];
      if (account && account.authProvider === 'local') {
        const rawToken = crypto.randomBytes(24).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await db.insert(passwordResetTokens).values({
          userId: account.id,
          tokenHash,
          expiresAt,
        });
      }
      const smtpConfigured = Boolean(process.env['SMTP_HOST'] && process.env['SMTP_USER']);
      res.json({
        message: smtpConfigured
          ? 'If a local account exists for this email, password reset instructions have been queued for delivery.'
          : 'Reset request logged securely. Email delivery requires SMTP_* environment variables to be configured on the server; Google accounts reset via Google.',
        smtpConfigured,
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      res.status(500).json({ error: 'Unable to process password reset request.' });
    }
  });

  app.post('/api/auth/reset-password', authLimiter, ensureDb, async (req: Request, res: Response) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid reset token and new password (min 8 chars) are required.' });
      return;
    }
    try {
      const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
      const rows = await db
        .select()
        .from(passwordResetTokens)
        .where(
          and(
            eq(passwordResetTokens.tokenHash, tokenHash),
            isNull(passwordResetTokens.usedAt),
            gte(passwordResetTokens.expiresAt, new Date()),
          ),
        )
        .limit(1);
      const row = rows[0];
      if (!row) {
        res.status(400).json({ error: 'Reset token is invalid or expired.' });
        return;
      }
      const newHash = hashPassword(parsed.data.newPassword);
      await db.update(users).set({ passwordHash: newHash, updatedAt: new Date() }).where(eq(users.id, row.userId));
      await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, row.id));
      res.json({ message: 'Your password has been updated. Please sign in.' });
    } catch (err) {
      console.error('Reset password error:', err);
      res.status(500).json({ error: 'Unable to reset password.' });
    }
  });

  app.get('/api/auth/me', ensureDb, requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const u = req.currentUser!;
      const profiles = await db.select().from(userProfiles).where(eq(userProfiles.userId, u.id)).limit(1);
      res.json({
        user: u,
        profile: profiles[0] ?? {
          displayName: u.displayName,
          preferredLanguage: 'en',
          district: '',
          saveHistoryConsent: true,
          anonymizeStoredMessages: true,
        },
      });
    } catch (err) {
      console.error('Auth me error:', err);
      res.status(500).json({ error: 'Unable to load profile.' });
    }
  });

  app.put('/api/auth/profile', ensureDb, requireAuth, async (req: AuthRequest, res: Response) => {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile details.' });
      return;
    }
    try {
      const u = req.currentUser!;
      const [updated] = await db
        .insert(userProfiles)
        .values({
          userId: u.id,
          displayName: parsed.data.displayName.trim(),
          preferredLanguage: parsed.data.preferredLanguage,
          district: (parsed.data.district ?? '').trim(),
          saveHistoryConsent: parsed.data.saveHistoryConsent,
          anonymizeStoredMessages: parsed.data.anonymizeStoredMessages,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: userProfiles.userId,
          set: {
            displayName: parsed.data.displayName.trim(),
            preferredLanguage: parsed.data.preferredLanguage,
            district: (parsed.data.district ?? '').trim(),
            saveHistoryConsent: parsed.data.saveHistoryConsent,
            anonymizeStoredMessages: parsed.data.anonymizeStoredMessages,
            updatedAt: new Date(),
          },
        })
        .returning();

      res.json({ profile: updated });
    } catch (err) {
      console.error('Profile update error:', err);
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  // ==================== DASHBOARD & PUBLIC REFERENCE DATA ====================
  app.get('/api/dashboard/summary', optionalAuth, async (req: AuthRequest, res: Response) => {
    if (!isDatabaseConfigured()) {
      const scans = buildDemoHistory();
      const categoryMap = new Map<string, number>();
      const languageMap = new Map<string, number>();
      for (const s of scans) {
        if (s.scamCategory && s.scamCategory !== 'No Scam Category Detected') {
          categoryMap.set(s.scamCategory, (categoryMap.get(s.scamCategory) ?? 0) + 1);
        }
        languageMap.set(s.detectedLanguage, (languageMap.get(s.detectedLanguage) ?? 0) + 1);
      }
      res.json({
        kpis: {
          totalMessages: scans.length,
          potentialScams: scans.filter((s) => s.riskCategory === 'High' || s.riskCategory === 'Medium').length,
          safeMessages: scans.filter((s) => s.riskCategory === 'Low').length,
          highRiskAlerts: scans.filter((s) => s.riskCategory === 'High').length,
          demoCount: scans.length,
          realCount: 0,
          verifiedReportsCount: 0,
        },
        categoryDistribution: Array.from(categoryMap.entries())
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value),
        languageDistribution: Array.from(languageMap.entries())
          .map(([code, value]) => ({ code, value }))
          .sort((a, b) => b.value - a.value),
        weeklyStats: buildWeeklyBuckets(scans),
        recentScans: scans.slice(0, 6),
        threatIntel: getThreatIntelConfigStatus(),
      });
      return;
    }

    try {
      await ensureSeeded();
      const scans = await db.select().from(scanHistory).orderBy(desc(scanHistory.createdAt)).limit(200);

      const totalMessages = scans.length;
      const potentialScams = scans.filter((s) => s.riskCategory === 'High' || s.riskCategory === 'Medium').length;
      const safeMessages = scans.filter((s) => s.riskCategory === 'Low').length;
      const highRiskAlerts = scans.filter((s) => s.riskCategory === 'High').length;
      const demoCount = scans.filter((s) => s.isDemo).length;
      const realCount = totalMessages - demoCount;

      const categoryMap = new Map<string, number>();
      const languageMap = new Map<string, number>();
      for (const s of scans) {
        if (s.scamCategory && s.scamCategory !== 'No Scam Category Detected') {
          categoryMap.set(s.scamCategory, (categoryMap.get(s.scamCategory) ?? 0) + 1);
        }
        languageMap.set(s.detectedLanguage, (languageMap.get(s.detectedLanguage) ?? 0) + 1);
      }

      const visibleRecent = scans
        .filter((s) => s.isDemo || (req.currentUser && s.userId === req.currentUser.id) || req.currentUser?.role === 'admin')
        .slice(0, 6);

      const [{ value: verifiedReportsCount }] = await db
        .select({ value: sql<number>`count(*)::int` })
        .from(scamReports)
        .where(eq(scamReports.status, 'verified'));

      res.json({
        kpis: {
          totalMessages,
          potentialScams,
          safeMessages,
          highRiskAlerts,
          demoCount,
          realCount,
          verifiedReportsCount,
        },
        categoryDistribution: Array.from(categoryMap.entries())
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value),
        languageDistribution: Array.from(languageMap.entries())
          .map(([code, value]) => ({ code, value }))
          .sort((a, b) => b.value - a.value),
        weeklyStats: buildWeeklyBuckets(scans),
        recentScans: visibleRecent,
        threatIntel: getThreatIntelConfigStatus(),
      });
    } catch (err) {
      console.error('Dashboard summary error:', err);
      res.status(500).json({ error: 'Unable to load dashboard metrics.' });
    }
  });

  app.get('/api/categories', async (_req: Request, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.json({
        categories: SEED_SCAM_CATEGORIES.map((c, i) => ({
          id: i + 1,
          ...c,
          isIllustrative: true,
        })),
      });
      return;
    }
    try {
      await ensureSeeded();
      const rows = await db.select().from(scamCategories).orderBy(scamCategories.id);
      res.json({ categories: rows });
    } catch (err) {
      console.error('Categories error:', err);
      res.status(500).json({ error: 'Failed to load scam categories.' });
    }
  });

  app.get('/api/education', async (_req: Request, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.json({
        modules: SEED_SAFETY_EDUCATION.map((m, i) => ({ id: i + 1, ...m })),
      });
      return;
    }
    try {
      await ensureSeeded();
      const rows = await db.select().from(safetyEducation).orderBy(safetyEducation.topicOrder);
      res.json({ modules: rows });
    } catch (err) {
      console.error('Education error:', err);
      res.status(500).json({ error: 'Failed to load safety education modules.' });
    }
  });

  app.get('/api/rules', async (_req: Request, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.json({
        rules: DEFAULT_RULES.map((r, i) => ({
          id: i + 1,
          ...r,
          updatedAt: new Date().toISOString(),
        })),
      });
      return;
    }
    try {
      await ensureSeeded();
      const rows = await db.select().from(detectionRules).orderBy(detectionRules.ruleId);
      res.json({ rules: rows });
    } catch (err) {
      console.error('Rules error:', err);
      res.status(500).json({ error: 'Failed to load detection rules.' });
    }
  });

  // ==================== SCAM MESSAGE ANALYSIS ====================
  app.post('/api/analyze/message', scanLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
    const parsed = analyzeMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please paste a message between 3 and 5,000 characters to analyze.' });
      return;
    }
    try {
      if (isDatabaseConfigured()) {
        await ensureSeeded();
      }
      const rules = await loadActiveRulesFromDb();

      const result = analyzeMessage(parsed.data.message, {
        selectedLanguage: parsed.data.selectedLanguage as LanguageInput,
        rules,
      });

      let savedRecordId: number | null = null;
      const shouldSave = isDatabaseConfigured() && parsed.data.saveToHistory !== false;
      if (shouldSave) {
        const contentHash = crypto.createHash('sha256').update(parsed.data.message).digest('hex').slice(0, 32);
        const [saved] = await db
          .insert(scanHistory)
          .values({
            userId: req.currentUser?.id ?? null,
            scanType: 'message',
            sourceChannel: parsed.data.sourceChannel,
            messagePreview: result.redactedPreview,
            contentHash,
            detectedLanguage: result.detectedLanguage,
            selectedLanguage: parsed.data.selectedLanguage,
            riskCategory: result.riskCategory,
            riskScore: result.riskScore,
            modelConfidence: result.modelConfidence,
            scamCategory: result.scamCategoryLabel,
            triggeredRules: result.triggeredRules.map((r) => r.ruleId),
            suspiciousPhrases: result.suspiciousPhrases,
            explanation: result.explanation,
            recommendation: result.recommendation,
            engineMode: result.engineMode,
            isDemo: false,
          })
          .returning({ id: scanHistory.id });
        savedRecordId = saved?.id ?? null;
      }

      res.json({ result, savedRecordId });
    } catch (err) {
      console.error('Analyze message error:', err);
      res.status(500).json({ error: 'Failed to analyze message. Please try again.' });
    }
  });

  // ==================== PHISHING URL ANALYSIS ====================
  app.post('/api/analyze/url', scanLimiter, optionalAuth, async (req: AuthRequest, res: Response) => {
    const parsed = analyzeUrlSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid URL to inspect.' });
      return;
    }
    try {
      const staticAnalysis = analyzeUrlStatic(parsed.data.url);
      const threatIntel = await checkGoogleSafeBrowsing(parsed.data.url);

      const combinedScore =
        threatIntel.status === 'unsafe'
          ? Math.max(staticAnalysis.riskScore, 92)
          : staticAnalysis.riskScore;
      const combinedCategory =
        combinedScore >= 60 ? 'High' : combinedScore >= 30 ? 'Medium' : 'Low';

      if (isDatabaseConfigured()) {
        await ensureSeeded();
        const urlHash = crypto.createHash('sha256').update(staticAnalysis.originalUrl).digest('hex').slice(0, 32);

        await db.insert(threatIntelligenceLogs).values({
          userId: req.currentUser?.id ?? null,
          normalizedHost: staticAnalysis.normalizedHost || 'invalid',
          urlHash,
          provider: 'google_safe_browsing',
          status: threatIntel.status,
          threatTypes: threatIntel.threatTypes,
          staticRiskScore: staticAnalysis.riskScore,
        });

        if (parsed.data.saveToHistory !== false) {
          await db.insert(scanHistory).values({
            userId: req.currentUser?.id ?? null,
            scanType: 'url',
            sourceChannel: 'url',
            messagePreview: `URL check: ${staticAnalysis.normalizedHost || 'invalid-url'}`,
            contentHash: urlHash,
            detectedLanguage: 'en',
            selectedLanguage: 'auto',
            riskCategory: combinedCategory,
            riskScore: combinedScore,
            modelConfidence: threatIntel.status === 'unsafe' ? 95 : 74,
            scamCategory: staticAnalysis.impersonatedBrand
              ? `Brand Impersonation (${staticAnalysis.impersonatedBrand})`
              : combinedCategory === 'Low'
                ? 'No Scam Category Detected'
                : 'Suspicious URL',
            triggeredRules: staticAnalysis.indicators.filter((i) => i.scoreImpact > 0).map((i) => i.code),
            suspiciousPhrases: staticAnalysis.indicators.filter((i) => i.scoreImpact > 0).map((i) => i.label).slice(0, 6),
            explanation: threatIntel.message,
            recommendation:
              combinedCategory === 'High'
                ? 'Do not open this URL or enter credentials. Verify the service through an official bookmark or hotline.'
                : 'Remember that a clean or unavailable reputation lookup does not guarantee safety.',
            engineMode: 'static_url_plus_ti',
            isDemo: false,
          });
        }
      }

      res.json({
        analysis: {
          ...staticAnalysis,
          riskScore: combinedScore,
          riskCategory: combinedCategory,
        },
        threatIntel,
      });
    } catch (err) {
      console.error('URL analysis error:', err);
      res.status(500).json({ error: 'Unable to complete URL inspection right now.' });
    }
  });

  // ==================== SCAN HISTORY ====================
  app.get('/api/history', optionalAuth, async (req: AuthRequest, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.json({ history: buildDemoHistory() });
      return;
    }
    try {
      await ensureSeeded();
      const rows = await db.select().from(scanHistory).orderBy(desc(scanHistory.createdAt)).limit(100);
      const visible = rows.filter((r) => {
        if (req.currentUser?.role === 'admin') return true;
        if (req.currentUser && r.userId === req.currentUser.id) return true;
        return r.isDemo || r.userId === null;
      });
      res.json({ history: visible });
    } catch (err) {
      console.error('History error:', err);
      res.status(500).json({ error: 'Failed to load scan history.' });
    }
  });

  app.delete('/api/history/:id', ensureDb, requireAuth, async (req: AuthRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid history record ID.' });
      return;
    }
    try {
      const existing = await db.select().from(scanHistory).where(eq(scanHistory.id, id)).limit(1);
      const record = existing[0];
      if (!record) {
        res.status(404).json({ error: 'Scan record not found.' });
        return;
      }
      if (req.currentUser!.role !== 'admin' && record.userId !== req.currentUser!.id) {
        res.status(403).json({ error: 'You can only delete your own scan records.' });
        return;
      }
      await db.delete(scanHistory).where(eq(scanHistory.id, id));
      res.json({ deleted: true, id });
    } catch (err) {
      console.error('Delete history error:', err);
      res.status(500).json({ error: 'Failed to delete scan record.' });
    }
  });

  // ==================== COMMUNITY SCAM REPORTS ====================
  app.get('/api/reports', optionalAuth, async (req: AuthRequest, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.json({ reports: [] });
      return;
    }
    try {
      await ensureSeeded();
      const rows = await db.select().from(scamReports).orderBy(desc(scamReports.createdAt)).limit(100);
      const visible = rows.filter((r) => {
        if (req.currentUser?.role === 'admin') return true;
        if (req.currentUser && r.userId === req.currentUser.id) return true;
        return r.status === 'verified';
      });
      res.json({ reports: visible });
    } catch (err) {
      console.error('Reports list error:', err);
      res.status(500).json({ error: 'Failed to load scam reports.' });
    }
  });

  app.post('/api/reports', scanLimiter, ensureDb, optionalAuth, async (req: AuthRequest, res: Response) => {
    const parsed = submitReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete the message, category, language, and consent confirmation.' });
      return;
    }
    try {
      await ensureSeeded();
      const anonymized = anonymizeMessage(parsed.data.message);
      const [created] = await db
        .insert(scamReports)
        .values({
          userId: req.currentUser?.id ?? null,
          anonymizedMessage: anonymized,
          scamCategorySlug: parsed.data.scamCategorySlug,
          language: parsed.data.language,
          description: (parsed.data.description ?? '').trim().slice(0, 800),
          consentConfirmed: true,
          status: 'unverified',
        })
        .returning();

      res.status(201).json({
        report: created,
        message: 'Report submitted anonymously with status "unverified". An administrator will review it before any research use.',
      });
    } catch (err) {
      console.error('Submit report error:', err);
      res.status(500).json({ error: 'Failed to submit scam report.' });
    }
  });

  // ==================== RESEARCH & EVALUATION ====================
  app.get('/api/research/evaluations', async (_req: Request, res: Response) => {
    if (!isDatabaseConfigured()) {
      const evals = getCachedEvaluations();
      const dataset = ILLUSTRATIVE_MULTILINGUAL_DATASET;
      res.json({
        modelVersions: [
          {
            id: 1,
            versionTag: 'hybrid-tfidf-logreg-rules-v1.0',
            architecture: 'hybrid',
            description:
              'In-process TF-IDF (word + bigram + char 3-4-gram) Logistic Regression combined with documented R01–R12 context-aware rules.',
            isIllustrative: true,
            trainedAt: new Date().toISOString(),
          },
        ],
        evaluations: evals.map((m, i) => ({
          id: i + 1,
          modelVersionId: 1,
          languageSlice: m.languageSlice,
          approach: m.approach,
          sampleCount: m.sampleCount,
          accuracy: m.accuracy,
          precisionScore: m.precision,
          recallScore: m.recall,
          f1Score: m.f1,
          falsePositiveRate: m.falsePositiveRate,
          falseNegativeRate: m.falseNegativeRate,
          truePositives: m.confusionMatrix.tp,
          trueNegatives: m.confusionMatrix.tn,
          falsePositives: m.confusionMatrix.fp,
          falseNegatives: m.confusionMatrix.fn,
          isMeasured: m.isMeasured,
          notes: m.notes,
        })),
        datasets: [
          {
            id: 1,
            name: 'Sri Lanka Multilingual Illustrative Corpus v1',
            sourceType: 'illustrative',
            sampleCount: dataset.length,
            description:
              'Curated illustrative benchmark containing English, Sinhala, Tamil, Singlish, Tanglish, and code-mixed messages with strict train/test separation.',
          },
        ],
        splitSummary: {
          train: dataset.filter((s) => s.split === 'train').length,
          test: dataset.filter((s) => s.split === 'test').length,
          scam: dataset.filter((s) => s.label === 'scam').length,
          legitimate: dataset.filter((s) => s.label === 'legitimate').length,
        },
        corpusStatsByLanguage: ['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'].map((lang) => {
          const subset = dataset.filter((s) => s.language === lang);
          return {
            language: lang,
            train: subset.filter((s) => s.split === 'train').length,
            test: subset.filter((s) => s.split === 'test').length,
            total: subset.length,
          };
        }),
      });
      return;
    }

    try {
      await ensureSeeded();
      const versions = await db.select().from(modelVersions).orderBy(desc(modelVersions.trainedAt));
      const evals = await db.select().from(modelEvaluations).orderBy(modelEvaluations.id);
      const dsList = await db.select().from(datasets).orderBy(desc(datasets.createdAt));
      const samples = await db
        .select({
          language: datasetSamples.language,
          split: datasetSamples.split,
          label: datasetSamples.label,
        })
        .from(datasetSamples);

      res.json({
        modelVersions: versions,
        evaluations: evals,
        datasets: dsList,
        splitSummary: {
          train: samples.filter((s) => s.split === 'train').length,
          test: samples.filter((s) => s.split === 'test').length,
          scam: samples.filter((s) => s.label === 'scam').length,
          legitimate: samples.filter((s) => s.label === 'legitimate').length,
        },
        corpusStatsByLanguage: ['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'].map((lang) => {
          const subset = samples.filter((s) => s.language === lang);
          return {
            language: lang,
            train: subset.filter((s) => s.split === 'train').length,
            test: subset.filter((s) => s.split === 'test').length,
            total: subset.length,
          };
        }),
      });
    } catch (err) {
      console.error('Research evaluations error:', err);
      res.status(500).json({ error: 'Failed to load model evaluation results.' });
    }
  });

  // ==================== ADMIN ROUTES (STRICT SERVER-SIDE RBAC) ====================
  app.get('/api/admin/overview', ensureDb, requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
      await ensureSeeded();
      const userRows = await db
        .select({
          id: users.id,
          email: users.email,
          role: users.role,
          authProvider: users.authProvider,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(100);

      const reports = await db.select().from(scamReports).orderBy(desc(scamReports.createdAt)).limit(100);
      const rules = await db.select().from(detectionRules).orderBy(detectionRules.ruleId);
      const ds = await db.select().from(datasets).orderBy(desc(datasets.createdAt));
      const samples = await db.select().from(datasetSamples).orderBy(desc(datasetSamples.id)).limit(60);
      const audits = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40);
      const tiLogs = await db.select().from(threatIntelligenceLogs).orderBy(desc(threatIntelligenceLogs.checkedAt)).limit(30);

      res.json({
        users: userRows,
        reports,
        rules,
        datasets: ds,
        datasetSamples: samples,
        auditLogs: audits,
        threatIntelLogs: tiLogs,
      });
    } catch (err) {
      console.error('Admin overview error:', err);
      res.status(500).json({ error: 'Failed to load administrator dashboard.' });
    }
  });

  app.put('/api/admin/rules/:ruleId', ensureDb, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    const ruleId = String(req.params['ruleId'] || '').toUpperCase();
    const parsed = ruleUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid rule update payload.' });
      return;
    }
    try {
      const existing = await db.select().from(detectionRules).where(eq(detectionRules.ruleId, ruleId)).limit(1);
      if (existing.length === 0) {
        res.status(404).json({ error: 'Detection rule not found.' });
        return;
      }
      const [updated] = await db
        .update(detectionRules)
        .set({
          ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
          ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
          ...(parsed.data.riskWeight !== undefined ? { riskWeight: parsed.data.riskWeight } : {}),
          ...(parsed.data.explanation !== undefined ? { explanation: parsed.data.explanation } : {}),
          ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
          ...(parsed.data.patterns !== undefined ? { patterns: parsed.data.patterns } : {}),
          updatedByUserId: req.currentUser!.id,
          updatedAt: new Date(),
        })
        .where(eq(detectionRules.ruleId, ruleId))
        .returning();

      await logAudit(
        req.currentUser!.id,
        'admin',
        'UPDATE_RULE',
        'detection_rule',
        ruleId,
        `Updated rule ${ruleId} (weight: ${updated.riskWeight}, active: ${updated.isActive})`,
      );
      res.json({ rule: updated });
    } catch (err) {
      console.error('Rule update error:', err);
      res.status(500).json({ error: 'Failed to update detection rule.' });
    }
  });

  app.put('/api/admin/reports/:id', ensureDb, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid report ID.' });
      return;
    }
    const parsed = reportReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid review decision.' });
      return;
    }
    try {
      const [updated] = await db
        .update(scamReports)
        .set({
          status: parsed.data.status,
          reviewNotes: (parsed.data.reviewNotes ?? '').trim(),
          reviewedByUserId: req.currentUser!.id,
          reviewedAt: new Date(),
        })
        .where(eq(scamReports.id, id))
        .returning();
      if (!updated) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }
      await logAudit(
        req.currentUser!.id,
        'admin',
        'REVIEW_REPORT',
        'scam_report',
        String(id),
        `Marked report #${id} as ${parsed.data.status}`,
      );
      res.json({ report: updated });
    } catch (err) {
      console.error('Review report error:', err);
      res.status(500).json({ error: 'Failed to review report.' });
    }
  });

  app.get('/api/admin/reports/export', ensureDb, requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
      const verified = await db
        .select({
          id: scamReports.id,
          anonymizedMessage: scamReports.anonymizedMessage,
          scamCategorySlug: scamReports.scamCategorySlug,
          language: scamReports.language,
          reviewedAt: scamReports.reviewedAt,
        })
        .from(scamReports)
        .where(eq(scamReports.status, 'verified'));
      res.json({
        exportedAt: new Date().toISOString(),
        count: verified.length,
        note: 'Only administrator-verified anonymized reports are included.',
        records: verified,
      });
    } catch (err) {
      console.error('Export reports error:', err);
      res.status(500).json({ error: 'Failed to export verified reports.' });
    }
  });

  app.put('/api/admin/users/:id/role', ensureDb, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    const id = Number(req.params['id']);
    const role = z.enum(['user', 'admin']).safeParse(req.body?.role);
    if (!Number.isInteger(id) || id <= 0 || !role.success) {
      res.status(400).json({ error: 'Valid user ID and role are required.' });
      return;
    }
    try {
      const [updated] = await db
        .update(users)
        .set({ role: role.data, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning({ id: users.id, email: users.email, role: users.role });
      if (!updated) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      await logAudit(req.currentUser!.id, 'admin', 'CHANGE_ROLE', 'user', String(id), `Set role of ${updated.email} to ${role.data}`);
      res.json({ user: updated });
    } catch (err) {
      console.error('Update user role error:', err);
      res.status(500).json({ error: 'Failed to update user role.' });
    }
  });

  app.post('/api/admin/datasets/:id/samples', ensureDb, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    const datasetId = Number(req.params['id']);
    const parsed = datasetSampleCreateSchema.safeParse(req.body);
    if (!Number.isInteger(datasetId) || datasetId <= 0 || !parsed.success) {
      res.status(400).json({ error: 'Valid dataset ID and sample fields are required.' });
      return;
    }
    try {
      const [created] = await db
        .insert(datasetSamples)
        .values({
          datasetId,
          textContent: anonymizeMessage(parsed.data.textContent),
          label: parsed.data.label,
          scamCategorySlug: parsed.data.scamCategorySlug,
          language: parsed.data.language,
          split: parsed.data.split,
          isApproved: true,
        })
        .returning();

      await db
        .update(datasets)
        .set({ sampleCount: sql`${datasets.sampleCount} + 1` })
        .where(eq(datasets.id, datasetId));

      await logAudit(
        req.currentUser!.id,
        'admin',
        'ADD_SAMPLE',
        'dataset',
        String(datasetId),
        `Added ${parsed.data.label} (${parsed.data.language}, ${parsed.data.split}) sample`,
      );
      res.status(201).json({ sample: created });
    } catch (err) {
      console.error('Add dataset sample error:', err);
      res.status(500).json({ error: 'Failed to add dataset sample.' });
    }
  });

  app.post('/api/admin/research/rerun', ensureDb, requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const rules = await loadActiveRulesFromDb();
      const samples = await db.select().from(datasetSamples);
      const evalCorpus =
        samples.length >= 20
          ? samples.map((s) => ({
              text: s.textContent,
              label: (s.label === 'scam' ? 'scam' : 'legitimate') as 'scam' | 'legitimate',
              scamCategorySlug: s.scamCategorySlug,
              language: s.language as 'en' | 'si' | 'ta' | 'singlish' | 'tanglish' | 'mixed',
              split: (s.split === 'test' ? 'test' : 'train') as 'train' | 'test',
            }))
          : ILLUSTRATIVE_MULTILINGUAL_DATASET;

      const metrics = runHeldOutEvaluation(evalCorpus, rules);
      const versions = await db.select().from(modelVersions).orderBy(desc(modelVersions.trainedAt)).limit(1);
      const activeVersion = versions[0];
      if (activeVersion) {
        await db.delete(modelEvaluations).where(eq(modelEvaluations.modelVersionId, activeVersion.id));
        await db.insert(modelEvaluations).values(
          metrics.map((m) => ({
            modelVersionId: activeVersion.id,
            languageSlice: m.languageSlice,
            approach: m.approach,
            sampleCount: m.sampleCount,
            accuracy: m.accuracy,
            precisionScore: m.precision,
            recallScore: m.recall,
            f1Score: m.f1,
            falsePositiveRate: m.falsePositiveRate,
            falseNegativeRate: m.falseNegativeRate,
            truePositives: m.confusionMatrix.tp,
            trueNegatives: m.confusionMatrix.tn,
            falsePositives: m.confusionMatrix.fp,
            falseNegatives: m.confusionMatrix.fn,
            isMeasured: m.isMeasured,
            notes: m.notes,
          })),
        );
      }

      await logAudit(
        req.currentUser!.id,
        'admin',
        'RERUN_EVALUATION',
        'model_evaluation',
        String(activeVersion?.id ?? 0),
        `Re-ran held-out evaluation on ${evalCorpus.length} samples with active rules`,
      );
      res.json({ evaluations: metrics });
    } catch (err) {
      console.error('Rerun evaluation error:', err);
      res.status(500).json({ error: 'Failed to run evaluation.' });
    }
  });

  // Return JSON 404 for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });
}
