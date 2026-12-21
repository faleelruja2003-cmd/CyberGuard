# CyberGuard Deployment Guide

## 1. Live Full-Stack Runtime (React + Express + PostgreSQL + Hybrid Engine)
This repository runs end-to-end as a unified full-stack Node.js application:
- Frontend: React + TypeScript + Tailwind CSS + Recharts
- API Server: Express (`server.ts`)
- Database: Cloud SQL for PostgreSQL via Drizzle ORM (`src/db/schema.ts`)
- Detection Engine: Context-aware R01–R12 rules + real in-process TF-IDF Logistic Regression (`src/engine/`)
- Threat Intelligence: Server-side Google Safe Browsing v4 client (`src/services/threatIntel.ts`)

### Required Environment Variables
See `.env.example` at the project root for:
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (schema push only)
- `GOOGLE_SAFE_BROWSING_API_KEY` (optional server-side key)
- `INITIAL_ADMIN_EMAIL` (for Google Sign-In administrator bootstrap)
- `SESSION_SECRET` (optional signing secret for local email/password tokens)

## 2. Optional External Python FastAPI Hosting (Render + Vercel)
1. Deploy `python_backend/` to **Render** as a Web Service:
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Set environment variable `GOOGLE_SAFE_BROWSING_API_KEY`
2. Optionally set `PYTHON_ML_API_URL` on the main server to point to your deployed FastAPI service.
3. For standalone frontend hosting on **Vercel**, configure API rewrites to your Express/FastAPI backend origin.

## 3. Running Unit Tests
```bash
npx --yes tsx --test src/engine/engine.test.ts
```
