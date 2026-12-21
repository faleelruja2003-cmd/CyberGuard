import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionUrl =
  process.env['DIRECT_URL']?.trim() ||
  process.env['DATABASE_URL']?.trim() ||
  process.env['POSTGRES_URL']?.trim() ||
  process.env['SUPABASE_DB_URL']?.trim();

const sqlHost = process.env['SQL_HOST']?.trim();
const sqlDbName = process.env['SQL_DB_NAME']?.trim();
const user = process.env['SQL_ADMIN_USER']?.trim() || process.env['SQL_USER']?.trim();
const password = process.env['SQL_ADMIN_PASSWORD']?.trim() || process.env['SQL_PASSWORD']?.trim();

function resolveCredentials() {
  if (connectionUrl) {
    return { url: connectionUrl };
  }
  if (!sqlHost || !sqlDbName || !user || !password) {
    throw new Error(
      'Set DIRECT_URL / DATABASE_URL (for Supabase) or SQL_HOST, SQL_DB_NAME, SQL_ADMIN_USER, SQL_ADMIN_PASSWORD (for Cloud SQL).',
    );
  }
  return {
    host: sqlHost,
    user,
    password,
    database: sqlDbName,
    ssl: false as const,
  };
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: resolveCredentials(),
  verbose: true,
});
