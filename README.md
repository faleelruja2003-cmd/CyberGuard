# CyberGuard

Explainable multilingual scam detection and personal cybersecurity web application built for Sri Lanka as a BICT (Hons) undergraduate research project.

CyberGuard analyzes suspicious SMS, WhatsApp messages, and URLs across **English**, **Sinhala**, **Tamil**, **Singlish**, **Tanglish**, and **code-mixed** text. Rather than returning a binary label alone, it surfaces the detected script/language, triggered rule patterns, risk score, model confidence, scam category, and actionable safety guidance in English, Sinhala, or Tamil.

## Features

- **Multilingual Message Scanner** — Language-aware preprocessing, automatic script proportion detection (Latin, Sinhala, Tamil), hybrid R01–R12 rule engine + TF-IDF Logistic Regression classifier, highlighted trigger tokens, and localized safety recommendations.
- **Static URL & Link Checker** — Heuristic inspection for IP-literal hosts, lookalike Sri Lankan domains, risky TLDs, URL shorteners, and credential paths, with optional server-side Google Safe Browsing Lookup API v4 integration.
- **Full Trilingual Interface** — Instant switching between English (`EN`), Sinhala (`සිං`), and Tamil (`தமி`) across the landing page, authentication flow, dashboard, scanners, categories, education guides, scam reporting, research evaluation, profile, and admin console.
- **Community Scam Reporting** — Anonymized reporting workflow (automatic redaction of phone numbers, emails, OTPs, and card/account patterns) with admin verification and JSON export.
- **Categories & Safety Education** — Eight common Sri Lankan scam categories and practical step-by-step guidance available in all three languages.
- **Research & Evaluation Console** — Held-out test-split comparison across Rules, ML, and Hybrid approaches, confusion matrix, per-language metrics, and corpus split overview.
- **Authentication & Role-Based Access** — Email/password registration, login, forgot/reset password, and Google Sign-In (Firebase token verification), with `user` and `admin` roles enforced server-side.
- **Administrator Console** — Manage detection rules (enable/disable, weights), verify or reject community reports, manage user roles, add anonymized dataset samples, re-run evaluations, and review audit and threat-intelligence logs.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide React
- **Backend:** Express 4, TypeScript (`server.ts` for local/Node runtime, `api/index.ts` for Vercel serverless)
- **Database:** PostgreSQL (Supabase or standard PostgreSQL) with Drizzle ORM (14 normalized tables)
- **Authentication:** Custom `scrypt` password hashing + HMAC-signed sessions and Firebase Authentication (Google Sign-In verified with Node `crypto` against Google public X.509 certificates)
- **Detection Engine:** In-process hybrid TypeScript pipeline (`src/engine/`) with an optional companion Python FastAPI service (`python_backend/`)
- **Testing:** Node built-in test runner (`node:test`) executed via `tsx`

## Project Structure

```text
.
├── api/
│   └── index.ts                 # Vercel serverless entry point wrapping Express app
├── python_backend/              # Optional companion FastAPI ML service (scikit-learn)
│   ├── DEPLOYMENT.md
│   ├── main.py
│   ├── ml_pipeline.py
│   ├── requirements.txt
│   └── safe_browsing.py
├── src/
│   ├── assets/images/           # Visual assets loaded via Vite glob helper
│   ├── components/              # Landing, Auth, Dashboard, Scanners, Research, Admin, Profile views
│   ├── db/                      # Drizzle schema (14 tables), connection, bootstrap, seed data
│   ├── engine/                  # Preprocessing, language detector, R01–R12 rules, TF-IDF ML, URL analyzer, unit tests
│   ├── lib/                     # API client, Firebase client/verifier, i18n dictionaries, asset helper
│   ├── middleware/              # Auth and role-verification middleware
│   ├── server/apiApp.ts         # Express API routes and rate limiting
│   ├── services/                # Threat intelligence and ML service adapters
│   └── types/                   # Shared TypeScript interfaces and sample messages
├── supabase/
│   └── schema.sql               # Portable PostgreSQL DDL schema
├── server.ts                    # Local development and standalone Node server entry point
├── vercel.json                  # Vercel build, serverless function, and rewrite configuration
└── vite.config.ts               # Vite configuration
```

## Local Setup

### Prerequisites

- Node.js 20+
- PostgreSQL database (Supabase recommended)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Key variables:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (use Supabase Transaction Pooler port `6543` for Vercel) |
| `DIRECT_URL` | No | Direct/Session pooler URL (port `5432`) for running Drizzle migrations |
| `SUPABASE_DB_CA` | No | Custom CA certificate (PEM with escaped `\n`) for strict TLS |
| `SESSION_SECRET` | Yes (prod) | Random hex secret for signing email/password session tokens |
| `APP_URL` | No | Public URL of the deployed application |
| `VITE_API_BASE_URL` | No | Leave empty for same-origin Vercel deployment |
| `FIREBASE_PROJECT_ID` | No | Optional override for Firebase Google Sign-In verification |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | No | Optional Firebase service account JSON override |
| `INITIAL_ADMIN_EMAIL` | No | Email automatically promoted to `admin` on Firebase sign-in |
| `GOOGLE_SAFE_BROWSING_API_KEY` | No | Server-side key for Google Safe Browsing Lookup API v4 |
| `PYTHON_ML_API_URL` | No | Base URL of optional `python_backend/` FastAPI service |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | No | Optional SMTP configuration for password reset emails |

Generate a `SESSION_SECRET` locally:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Initialize the database

Apply the schema using Drizzle Kit or by running `supabase/schema.sql` in the Supabase SQL Editor:

```bash
npm run db:push
```

### 4. Run in development

```bash
npm run dev
```

The application serves both the frontend and `/api/*` endpoints on `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server (`tsx server.ts`) |
| `npm run build` | Build production frontend into `dist/` |
| `npm run start` | Run standalone Express server (`tsx server.ts`) |
| `npm run lint` | Type-check the codebase (`tsc --noEmit`) |
| `npm run db:push` | Push Drizzle schema to PostgreSQL |
| `npx tsx --test src/engine/engine.test.ts` | Run detection engine unit tests |

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register user account |
| `POST` | `/api/auth/login` | Public | Email/password sign-in |
| `POST` | `/api/auth/forgot-password` | Public | Request password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/auth/me` | Auth | Verify token and return current user |
| `PUT` | `/api/auth/profile` | Auth | Update profile details and language preference |
| `GET` | `/api/dashboard/summary` | Public / Auth | Dashboard statistics and recent activity |
| `GET` | `/api/categories` | Public | Sri Lankan scam categories |
| `GET` | `/api/education` | Public | Safety education guides |
| `GET` | `/api/rules` | Public | Active detection rules (R01–R12) |
| `POST` | `/api/analyze/message` | Public / Auth | Analyze message text and return explanation |
| `POST` | `/api/analyze/url` | Public / Auth | Static and Safe Browsing URL analysis |
| `GET` | `/api/history` | Public / Auth | Retrieve scan history |
| `DELETE` | `/api/history/:id` | Auth | Delete a saved scan record |
| `GET` | `/api/reports` | Public / Auth | List submitted scam reports |
| `POST` | `/api/reports` | Public / Auth | Submit an anonymized scam report |
| `GET` | `/api/research/evaluations` | Public | Evaluation metrics and confusion matrix |
| `GET` | `/api/admin/overview` | Admin | Admin console overview and logs |
| `PUT` | `/api/admin/rules/:ruleId` | Admin | Update rule status or weight |
| `PUT` | `/api/admin/reports/:id` | Admin | Verify or reject a community report |
| `GET` | `/api/admin/reports/export` | Admin | Export verified reports as JSON |
| `PUT` | `/api/admin/users/:id/role` | Admin | Change a user role |
| `POST` | `/api/admin/datasets/:id/samples` | Admin | Add a labelled sample to a dataset |
| `POST` | `/api/admin/research/rerun` | Admin | Re-run held-out model evaluation |

## Deploying to Vercel + Supabase

1. Create a Supabase PostgreSQL project and execute `supabase/schema.sql` in the SQL Editor (or run `npm run db:push` using `DIRECT_URL`).
2. Import the repository into Vercel. `vercel.json` is preconfigured to build `dist/` with Vite and route `/api/*` requests to `api/index.ts`.
3. Add the required environment variables (`DATABASE_URL`, `SESSION_SECRET`, and any optional keys listed above) in Vercel **Project Settings → Environment Variables**.
4. Deploy the project. Keep `VITE_API_BASE_URL` empty so the frontend calls `/api/*` on the same origin.

For deploying the optional companion FastAPI ML service, see [`python_backend/DEPLOYMENT.md`](python_backend/DEPLOYMENT.md).

## Disclaimer

Automated risk scores and explanations are advisory indicators, not guaranteed security verdicts. Always verify financial, account, or OTP requests through official channels.

## License

Developed as an individual BICT (Hons) undergraduate research project.
