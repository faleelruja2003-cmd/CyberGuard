-- CyberGuard PostgreSQL Schema for Supabase
-- Run this once in the Supabase Dashboard -> SQL Editor -> New query.
-- Tables match src/db/schema.ts column-for-column and are safe to re-run (idempotent).
-- On the first API request after setting DATABASE_URL in Vercel, the backend
-- automatically seeds R01-R12 rules, scam categories, trilingual education modules,
-- illustrative evaluation data, and demo baseline scan records.

-- 1. Users table
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "uid" text NOT NULL UNIQUE,
  "email" text NOT NULL UNIQUE,
  "password_hash" text,
  "auth_provider" text DEFAULT 'firebase' NOT NULL,
  "role" text DEFAULT 'user' NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_idx" ON "users" ("email");
CREATE INDEX IF NOT EXISTS "users_role_idx" ON "users" ("role");

-- 2. User profiles
CREATE TABLE IF NOT EXISTS "user_profiles" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE cascade,
  "display_name" text NOT NULL,
  "preferred_language" text DEFAULT 'en' NOT NULL,
  "district" text DEFAULT '',
  "save_history_consent" boolean DEFAULT true NOT NULL,
  "anonymize_stored_messages" boolean DEFAULT true NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- 3. Password reset tokens (single-use, hashed, time-limited)
CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamp NOT NULL,
  "used_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "prt_user_idx" ON "password_reset_tokens" ("user_id");

-- 4. Sri Lankan scam categories
CREATE TABLE IF NOT EXISTS "scam_categories" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "warning_signs" jsonb NOT NULL,
  "example_patterns" jsonb NOT NULL,
  "prevention_advice" jsonb NOT NULL,
  "severity_level" text DEFAULT 'High' NOT NULL,
  "is_illustrative" boolean DEFAULT true NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- 5. Configurable documented detection rules (R01-R12)
CREATE TABLE IF NOT EXISTS "detection_rules" (
  "id" serial PRIMARY KEY NOT NULL,
  "rule_id" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "supported_languages" jsonb NOT NULL,
  "patterns" jsonb NOT NULL,
  "risk_weight" integer DEFAULT 15 NOT NULL,
  "category_slug" text NOT NULL,
  "example" text NOT NULL,
  "explanation" text NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "updated_by_user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "rules_active_idx" ON "detection_rules" ("is_active");

-- 6. Scan history (stores redacted preview + hash by default for privacy)
CREATE TABLE IF NOT EXISTS "scan_history" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "scan_type" text DEFAULT 'message' NOT NULL,
  "source_channel" text DEFAULT 'sms' NOT NULL,
  "message_preview" text NOT NULL,
  "content_hash" text NOT NULL,
  "detected_language" text NOT NULL,
  "selected_language" text DEFAULT 'auto' NOT NULL,
  "risk_category" text NOT NULL,
  "risk_score" integer NOT NULL,
  "model_confidence" integer NOT NULL,
  "scam_category" text NOT NULL,
  "triggered_rules" jsonb NOT NULL,
  "suspicious_phrases" jsonb NOT NULL,
  "explanation" text NOT NULL,
  "recommendation" text NOT NULL,
  "engine_mode" text DEFAULT 'hybrid_local_tfidf_rules' NOT NULL,
  "is_demo" boolean DEFAULT false NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "scan_history_user_idx" ON "scan_history" ("user_id");
CREATE INDEX IF NOT EXISTS "scan_history_lang_idx" ON "scan_history" ("detected_language");
CREATE INDEX IF NOT EXISTS "scan_history_risk_idx" ON "scan_history" ("risk_category");
CREATE INDEX IF NOT EXISTS "scan_history_created_idx" ON "scan_history" ("created_at");

-- 7. Community scam reports
CREATE TABLE IF NOT EXISTS "scam_reports" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "anonymized_message" text NOT NULL,
  "scam_category_slug" text NOT NULL,
  "language" text NOT NULL,
  "description" text DEFAULT '',
  "consent_confirmed" boolean DEFAULT false NOT NULL,
  "status" text DEFAULT 'unverified' NOT NULL,
  "review_notes" text DEFAULT '',
  "reviewed_by_user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "reviewed_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "scam_reports_status_idx" ON "scam_reports" ("status");
CREATE INDEX IF NOT EXISTS "scam_reports_lang_idx" ON "scam_reports" ("language");

-- 8. Research datasets
CREATE TABLE IF NOT EXISTS "datasets" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL UNIQUE,
  "description" text NOT NULL,
  "source_type" text DEFAULT 'illustrative' NOT NULL,
  "language_scope" text DEFAULT 'multilingual' NOT NULL,
  "sample_count" integer DEFAULT 0 NOT NULL,
  "created_by_user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "created_at" timestamp DEFAULT now() NOT NULL
);

-- 9. Dataset samples (split tagged to prevent data leakage)
CREATE TABLE IF NOT EXISTS "dataset_samples" (
  "id" serial PRIMARY KEY NOT NULL,
  "dataset_id" integer NOT NULL REFERENCES "datasets"("id") ON DELETE cascade,
  "text_content" text NOT NULL,
  "label" text NOT NULL,
  "scam_category_slug" text NOT NULL,
  "language" text NOT NULL,
  "split" text DEFAULT 'train' NOT NULL,
  "is_approved" boolean DEFAULT false NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "dataset_samples_dataset_idx" ON "dataset_samples" ("dataset_id");
CREATE INDEX IF NOT EXISTS "dataset_samples_split_idx" ON "dataset_samples" ("split");

-- 10. Model versions
CREATE TABLE IF NOT EXISTS "model_versions" (
  "id" serial PRIMARY KEY NOT NULL,
  "version_tag" text NOT NULL UNIQUE,
  "architecture" text NOT NULL,
  "description" text NOT NULL,
  "dataset_id" integer REFERENCES "datasets"("id") ON DELETE set null,
  "is_active" boolean DEFAULT false NOT NULL,
  "is_illustrative" boolean DEFAULT true NOT NULL,
  "trained_at" timestamp DEFAULT now() NOT NULL
);

-- 11. Model evaluation runs
CREATE TABLE IF NOT EXISTS "model_evaluations" (
  "id" serial PRIMARY KEY NOT NULL,
  "model_version_id" integer NOT NULL REFERENCES "model_versions"("id") ON DELETE cascade,
  "language_slice" text DEFAULT 'all' NOT NULL,
  "approach" text NOT NULL,
  "sample_count" integer NOT NULL,
  "accuracy" real NOT NULL,
  "precision_score" real NOT NULL,
  "recall_score" real NOT NULL,
  "f1_score" real NOT NULL,
  "false_positive_rate" real NOT NULL,
  "false_negative_rate" real NOT NULL,
  "true_positives" integer NOT NULL,
  "true_negatives" integer NOT NULL,
  "false_positives" integer NOT NULL,
  "false_negatives" integer NOT NULL,
  "is_measured" boolean DEFAULT true NOT NULL,
  "notes" text DEFAULT '',
  "evaluated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "model_eval_version_idx" ON "model_evaluations" ("model_version_id");

-- 12. Threat intelligence lookup logs
CREATE TABLE IF NOT EXISTS "threat_intelligence_logs" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "normalized_host" text NOT NULL,
  "url_hash" text NOT NULL,
  "provider" text DEFAULT 'google_safe_browsing' NOT NULL,
  "status" text NOT NULL,
  "threat_types" jsonb NOT NULL,
  "static_risk_score" integer NOT NULL,
  "checked_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "ti_logs_checked_idx" ON "threat_intelligence_logs" ("checked_at");

-- 13. Multilingual Cyber Safety Education content
CREATE TABLE IF NOT EXISTS "safety_education" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "topic_order" integer DEFAULT 1 NOT NULL,
  "title_en" text NOT NULL,
  "title_si" text NOT NULL,
  "title_ta" text NOT NULL,
  "summary_en" text NOT NULL,
  "summary_si" text NOT NULL,
  "summary_ta" text NOT NULL,
  "steps_en" jsonb NOT NULL,
  "steps_si" jsonb NOT NULL,
  "steps_ta" jsonb NOT NULL,
  "example_label" text NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- 14. Security & Admin audit logs
CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" serial PRIMARY KEY NOT NULL,
  "actor_user_id" integer REFERENCES "users"("id") ON DELETE set null,
  "actor_role" text NOT NULL,
  "action" text NOT NULL,
  "target_type" text NOT NULL,
  "target_id" text NOT NULL,
  "summary" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "audit_logs_created_idx" ON "audit_logs" ("created_at");

-- Enable Row Level Security on every table so Supabase's public PostgREST API
-- cannot read or mutate rows directly. All access goes through the authenticated
-- server-side Express / Vercel API using DATABASE_URL.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "password_reset_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "scam_categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "detection_rules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "scan_history" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "scam_reports" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "datasets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "dataset_samples" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "model_versions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "model_evaluations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "threat_intelligence_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "safety_education" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;
