import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, getApps, getApp, cert, type AppOptions } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

let cachedAuth: Auth | null = null;

function resolveProjectId(): string | undefined {
  const fromEnv =
    process.env['FIREBASE_PROJECT_ID']?.trim() ||
    process.env['VITE_FIREBASE_PROJECT_ID']?.trim();
  if (fromEnv) return fromEnv;

  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
    // Ignore missing or unreadable optional config file
  }
  return undefined;
}

function buildAdminOptions(): AppOptions {
  const serviceAccountJson = process.env['FIREBASE_SERVICE_ACCOUNT_JSON']?.trim();
  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(serviceAccountJson);
      return { credential: cert(parsed) };
    } catch (err) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    }
  }
  const projectId = resolveProjectId();
  return projectId ? { projectId } : {};
}

/**
 * Lazily initializes Firebase Admin Auth without using import.meta.url so the
 * module loads cleanly under both ESM (AI Studio / Node 22) and CJS (Vercel).
 */
export function getAdminAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  const adminApp = getApps().length ? getApp() : initializeApp(buildAdminOptions());
  cachedAuth = getAuth(adminApp);
  return cachedAuth;
}
