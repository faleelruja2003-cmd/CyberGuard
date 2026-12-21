import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  real,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. Users table (supports both Firebase Auth UID and email/password local accounts)
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash'),
    authProvider: text('auth_provider').notNull().default('firebase'), // 'firebase' | 'local'
    role: text('role').notNull().default('user'), // 'user' | 'admin'
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('users_email_idx').on(table.email),
    index('users_role_idx').on(table.role),
  ],
);

// 2. User profiles (separate table for personal preferences & minimization)
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  displayName: text('display_name').notNull(),
  preferredLanguage: text('preferred_language').notNull().default('en'), // 'en' | 'si' | 'ta'
  district: text('district').default(''),
  saveHistoryConsent: boolean('save_history_consent').notNull().default(true),
  anonymizeStoredMessages: boolean('anonymize_stored_messages').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. Password reset tokens (single-use, hashed, time-limited)
export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    usedAt: timestamp('used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('prt_user_idx').on(table.userId)],
);

// 4. Sri Lankan scam categories
export const scamCategories = pgTable('scam_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  warningSigns: jsonb('warning_signs').$type<string[]>().notNull(),
  examplePatterns: jsonb('example_patterns').$type<string[]>().notNull(),
  preventionAdvice: jsonb('prevention_advice').$type<string[]>().notNull(),
  severityLevel: text('severity_level').notNull().default('High'),
  isIllustrative: boolean('is_illustrative').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Configurable documented detection rules (R01–R12)
export const detectionRules = pgTable(
  'detection_rules',
  {
    id: serial('id').primaryKey(),
    ruleId: text('rule_id').notNull().unique(), // R01..R12
    name: text('name').notNull(),
    description: text('description').notNull(),
    supportedLanguages: jsonb('supported_languages').$type<string[]>().notNull(),
    patterns: jsonb('patterns').$type<Record<string, string[]>>().notNull(),
    riskWeight: integer('risk_weight').notNull().default(15),
    categorySlug: text('category_slug').notNull(),
    example: text('example').notNull(),
    explanation: text('explanation').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('rules_active_idx').on(table.isActive)],
);

// 6. Scan history (stores redacted preview + hash by default for privacy)
export const scanHistory = pgTable(
  'scan_history',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    scanType: text('scan_type').notNull().default('message'), // 'message' | 'url'
    sourceChannel: text('source_channel').notNull().default('sms'), // 'sms' | 'whatsapp' | 'social' | 'email' | 'url'
    messagePreview: text('message_preview').notNull(), // Redacted/truncated snippet (no OTPs/passwords stored)
    contentHash: text('content_hash').notNull(),
    detectedLanguage: text('detected_language').notNull(), // 'en' | 'si' | 'ta' | 'singlish' | 'tanglish' | 'mixed'
    selectedLanguage: text('selected_language').notNull().default('auto'),
    riskCategory: text('risk_category').notNull(), // 'Low' | 'Medium' | 'High'
    riskScore: integer('risk_score').notNull(),
    modelConfidence: integer('model_confidence').notNull(),
    scamCategory: text('scam_category').notNull(),
    triggeredRules: jsonb('triggered_rules').$type<string[]>().notNull(),
    suspiciousPhrases: jsonb('suspicious_phrases').$type<string[]>().notNull(),
    explanation: text('explanation').notNull(),
    recommendation: text('recommendation').notNull(),
    engineMode: text('engine_mode').notNull().default('hybrid_local_tfidf_rules'),
    isDemo: boolean('is_demo').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('scan_history_user_idx').on(table.userId),
    index('scan_history_lang_idx').on(table.detectedLanguage),
    index('scan_history_risk_idx').on(table.riskCategory),
    index('scan_history_created_idx').on(table.createdAt),
  ],
);

// 7. Community scam reports (never automatically treated as confirmed truth!)
export const scamReports = pgTable(
  'scam_reports',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    anonymizedMessage: text('anonymized_message').notNull(),
    scamCategorySlug: text('scam_category_slug').notNull(),
    language: text('language').notNull(),
    description: text('description').default(''),
    consentConfirmed: boolean('consent_confirmed').notNull().default(false),
    status: text('status').notNull().default('unverified'), // 'unverified' | 'verified' | 'rejected'
    reviewNotes: text('review_notes').default(''),
    reviewedByUserId: integer('reviewed_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    reviewedAt: timestamp('reviewed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('scam_reports_status_idx').on(table.status),
    index('scam_reports_lang_idx').on(table.language),
  ],
);

// 8. Research datasets
export const datasets = pgTable('datasets', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  sourceType: text('source_type').notNull().default('illustrative'), // 'illustrative' | 'curated_research' | 'community_approved'
  languageScope: text('language_scope').notNull().default('multilingual'),
  sampleCount: integer('sample_count').notNull().default(0),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Dataset samples (split tagged to prevent data leakage!)
export const datasetSamples = pgTable(
  'dataset_samples',
  {
    id: serial('id').primaryKey(),
    datasetId: integer('dataset_id')
      .notNull()
      .references(() => datasets.id, { onDelete: 'cascade' }),
    textContent: text('text_content').notNull(),
    label: text('label').notNull(), // 'scam' | 'legitimate'
    scamCategorySlug: text('scam_category_slug').notNull(),
    language: text('language').notNull(), // 'en' | 'si' | 'ta' | 'singlish' | 'tanglish' | 'mixed'
    split: text('split').notNull().default('train'), // 'train' | 'test'
    isApproved: boolean('is_approved').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('dataset_samples_dataset_idx').on(table.datasetId),
    index('dataset_samples_split_idx').on(table.split),
  ],
);

// 10. Model versions
export const modelVersions = pgTable('model_versions', {
  id: serial('id').primaryKey(),
  versionTag: text('version_tag').notNull().unique(),
  architecture: text('architecture').notNull(), // 'tfidf_logreg' | 'rule_engine' | 'hybrid' | 'xlmr_planned'
  description: text('description').notNull(),
  datasetId: integer('dataset_id').references(() => datasets.id, { onDelete: 'set null' }),
  isActive: boolean('is_active').notNull().default(false),
  isIllustrative: boolean('is_illustrative').notNull().default(true),
  trainedAt: timestamp('trained_at').defaultNow().notNull(),
});

// 11. Model evaluation runs
export const modelEvaluations = pgTable(
  'model_evaluations',
  {
    id: serial('id').primaryKey(),
    modelVersionId: integer('model_version_id')
      .notNull()
      .references(() => modelVersions.id, { onDelete: 'cascade' }),
    languageSlice: text('language_slice').notNull().default('all'), // 'all' | 'en' | 'si' | 'ta' | 'singlish' | 'tanglish' | 'mixed'
    approach: text('approach').notNull(), // 'rule_based' | 'ml_tfidf_logreg' | 'hybrid'
    sampleCount: integer('sample_count').notNull(),
    accuracy: real('accuracy').notNull(),
    precisionScore: real('precision_score').notNull(),
    recallScore: real('recall_score').notNull(),
    f1Score: real('f1_score').notNull(),
    falsePositiveRate: real('false_positive_rate').notNull(),
    falseNegativeRate: real('false_negative_rate').notNull(),
    truePositives: integer('true_positives').notNull(),
    trueNegatives: integer('true_negatives').notNull(),
    falsePositives: integer('false_positives').notNull(),
    falseNegatives: integer('false_negatives').notNull(),
    isMeasured: boolean('is_measured').notNull().default(true),
    notes: text('notes').default(''),
    evaluatedAt: timestamp('evaluated_at').defaultNow().notNull(),
  },
  (table) => [index('model_eval_version_idx').on(table.modelVersionId)],
);

// 12. Threat intelligence lookup logs (no raw secrets/API keys)
export const threatIntelligenceLogs = pgTable(
  'threat_intelligence_logs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    normalizedHost: text('normalized_host').notNull(),
    urlHash: text('url_hash').notNull(),
    provider: text('provider').notNull().default('google_safe_browsing'),
    status: text('status').notNull(), // 'unsafe' | 'no_match' | 'unavailable'
    threatTypes: jsonb('threat_types').$type<string[]>().notNull(),
    staticRiskScore: integer('static_risk_score').notNull(),
    checkedAt: timestamp('checked_at').defaultNow().notNull(),
  },
  (table) => [index('ti_logs_checked_idx').on(table.checkedAt)],
);

// 13. Multilingual Cyber Safety Education content
export const safetyEducation = pgTable('safety_education', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  topicOrder: integer('topic_order').notNull().default(1),
  titleEn: text('title_en').notNull(),
  titleSi: text('title_si').notNull(),
  titleTa: text('title_ta').notNull(),
  summaryEn: text('summary_en').notNull(),
  summarySi: text('summary_si').notNull(),
  summaryTa: text('summary_ta').notNull(),
  stepsEn: jsonb('steps_en').$type<string[]>().notNull(),
  stepsSi: jsonb('steps_si').$type<string[]>().notNull(),
  stepsTa: jsonb('steps_ta').$type<string[]>().notNull(),
  exampleLabel: text('example_label').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 14. Security & Admin audit logs
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    actorRole: text('actor_role').notNull(),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: text('target_id').notNull(),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)],
);

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  scans: many(scanHistory),
  reports: many(scamReports),
}));

export const datasetsRelations = relations(datasets, ({ many }) => ({
  samples: many(datasetSamples),
  models: many(modelVersions),
}));

export const modelVersionsRelations = relations(modelVersions, ({ one, many }) => ({
  dataset: one(datasets, {
    fields: [modelVersions.datasetId],
    references: [datasets.id],
  }),
  evaluations: many(modelEvaluations),
}));
