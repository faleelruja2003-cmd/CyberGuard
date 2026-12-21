import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export type DatabaseProvider = 'supabase_postgres_url' | 'cloudsql_socket' | 'unconfigured';

function getConnectionUrl(): string | null {
  const raw =
    process.env['DATABASE_URL'] ||
    process.env['POSTGRES_URL'] ||
    process.env['SUPABASE_DB_URL'] ||
    '';
  const url = raw.trim().replace(/^['"]+|['"]+$/g, '').trim();
  return url ? url : null;
}

export function getDatabaseProvider(): DatabaseProvider {
  if (getConnectionUrl()) return 'supabase_postgres_url';
  if (process.env['SQL_HOST']?.trim() && process.env['SQL_DB_NAME']?.trim()) {
    return 'cloudsql_socket';
  }
  return 'unconfigured';
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseProvider() !== 'unconfigured';
}

function buildPoolConfig(): PoolConfig {
  const connectionUrl = getConnectionUrl();
  const isServerless = Boolean(process.env['VERCEL'] || process.env['AWS_LAMBDA_FUNCTION_NAME']);

  if (connectionUrl) {
    const isLocal =
      connectionUrl.includes('localhost') ||
      connectionUrl.includes('127.0.0.1') ||
      connectionUrl.includes('sslmode=disable');

    // Supabase Transaction/Session Pooler and Direct connections require TLS.
    // Strip conflicting sslmode query params so explicit Pool ssl config always applies cleanly.
    let normalizedUrl = connectionUrl;
    if (!isLocal) {
      try {
        const parsed = new URL(connectionUrl);
        parsed.searchParams.delete('sslmode');
        normalizedUrl = parsed.toString();
      } catch {
        // Leave connection string untouched if URL parsing fails
      }
    }

    // If a custom CA certificate is supplied via SUPABASE_DB_CA, verify strictly against it.
    const customCa = process.env['SUPABASE_DB_CA']?.replace(/\\n/g, '\n').trim();
    const ssl = isLocal
      ? false
      : customCa
        ? { ca: customCa, rejectUnauthorized: true }
        : { rejectUnauthorized: false };

    return {
      connectionString: normalizedUrl,
      ssl,
      max: isServerless ? 3 : 10,
      idleTimeoutMillis: isServerless ? 10_000 : 30_000,
      connectionTimeoutMillis: 15_000,
      allowExitOnIdle: isServerless,
    };
  }

  // Fallback for Google Cloud SQL (AI Studio / Cloud Run Unix socket or host config)
  return {
    host: process.env['SQL_HOST'],
    user: process.env['SQL_USER'],
    password: process.env['SQL_PASSWORD'],
    database: process.env['SQL_DB_NAME'],
    max: isServerless ? 3 : 10,
    connectionTimeoutMillis: 15_000,
  };
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(buildPoolConfig());

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
