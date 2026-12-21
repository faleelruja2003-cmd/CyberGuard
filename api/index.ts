import express from 'express';
import { registerApiRoutes } from '../src/server/apiApp.ts';

/**
 * Vercel Serverless Function entrypoint for CyberGuard `/api/*` routes.
 * Connects directly to Supabase PostgreSQL when DATABASE_URL is set in Vercel
 * Environment Variables, and falls back gracefully to the in-process hybrid
 * detection engine on public routes if DATABASE_URL has not been configured yet.
 */
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));

registerApiRoutes(app);

export default app;
