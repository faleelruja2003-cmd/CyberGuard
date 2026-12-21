import express, { type NextFunction, type Request, type Response } from 'express';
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

// Global JSON error handler so Vercel never returns an unexpected non-JSON HTML error page
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API error:', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Internal server error. Check Vercel function logs for details.' });
  }
});

export default app;
