import crypto from 'node:crypto';
import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  datasetSamples,
  datasets,
  detectionRules,
  modelEvaluations,
  modelVersions,
  safetyEducation,
  scamCategories,
  scamReports,
  scanHistory,
} from './schema.ts';
import { DEFAULT_RULES } from '../engine/defaultRules.ts';
import { ILLUSTRATIVE_MULTILINGUAL_DATASET } from '../engine/dataset.ts';
import { runHeldOutEvaluation } from '../engine/mlClassifier.ts';
import { SEED_DEMO_SCANS, SEED_SAFETY_EDUCATION, SEED_SCAM_CATEGORIES } from './seedData.ts';

let seedPromise: Promise<void> | null = null;
let seededOnce = false;

export async function ensureSeeded(): Promise<void> {
  if (seededOnce) return;
  if (!seedPromise) {
    seedPromise = runSeed().then(() => {
      seededOnce = true;
    }).catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  // 1. Scam categories
  const [{ value: catCount }] = await db.select({ value: count() }).from(scamCategories);
  if (catCount === 0) {
    await db
      .insert(scamCategories)
      .values(
        SEED_SCAM_CATEGORIES.map((c) => ({
          ...c,
          isIllustrative: true,
        })),
      )
      .onConflictDoNothing();
  }

  // 2. Documented detection rules (R01-R12)
  const [{ value: ruleCount }] = await db.select({ value: count() }).from(detectionRules);
  if (ruleCount === 0) {
    await db
      .insert(detectionRules)
      .values(
        DEFAULT_RULES.map((r) => ({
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
        })),
      )
      .onConflictDoNothing();
  }

  // 3. Multilingual safety education modules
  const [{ value: eduCount }] = await db.select({ value: count() }).from(safetyEducation);
  if (eduCount === 0) {
    await db.insert(safetyEducation).values(SEED_SAFETY_EDUCATION).onConflictDoNothing();
  }

  // 4. Illustrative dataset + samples + real held-out model evaluation
  const [{ value: dsCount }] = await db.select({ value: count() }).from(datasets);
  if (dsCount === 0) {
    const [insertedDataset] = await db
      .insert(datasets)
      .values({
        name: 'Sri Lanka Multilingual Illustrative Corpus v1',
        description:
          'Curated illustrative benchmark containing English, Sinhala, Tamil, Singlish, Tanglish, and code-mixed scam and legitimate messages with strict train/test split separation.',
        sourceType: 'illustrative',
        languageScope: 'en, si, ta, singlish, tanglish, mixed',
        sampleCount: ILLUSTRATIVE_MULTILINGUAL_DATASET.length,
      })
      .onConflictDoNothing()
      .returning();

    if (insertedDataset) {
      await db.insert(datasetSamples).values(
        ILLUSTRATIVE_MULTILINGUAL_DATASET.map((s) => ({
          datasetId: insertedDataset.id,
          textContent: s.text,
          label: s.label,
          scamCategorySlug: s.scamCategorySlug,
          language: s.language,
          split: s.split,
          isApproved: true,
        })),
      );

      const [modelVer] = await db
        .insert(modelVersions)
        .values({
          versionTag: 'hybrid-tfidf-logreg-rules-v1.0',
          architecture: 'hybrid',
          description:
            'In-process TF-IDF (word + bigram + char 3-4-gram) Logistic Regression combined with documented R01–R12 context-aware rules.',
          datasetId: insertedDataset.id,
          isActive: true,
          isIllustrative: true,
        })
        .onConflictDoNothing()
        .returning();

      if (modelVer) {
        const metrics = runHeldOutEvaluation(ILLUSTRATIVE_MULTILINGUAL_DATASET, DEFAULT_RULES);
        await db.insert(modelEvaluations).values(
          metrics.map((m) => ({
            modelVersionId: modelVer.id,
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
    }
  }

  // 5. Clearly labelled demo scan history records so Dashboard has meaningful baseline data
  const [{ value: scanCount }] = await db.select({ value: count() }).from(scanHistory);
  if (scanCount === 0) {
    const now = Date.now();
    await db.insert(scanHistory).values(
      SEED_DEMO_SCANS.map((s) => ({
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
        createdAt: new Date(now - s.daysAgo * 24 * 60 * 60 * 1000),
      })),
    );
  }

  // 6. Seed 2 clearly unverified illustrative community reports for admin triage demonstration
  const [{ value: reportCount }] = await db.select({ value: count() }).from(scamReports);
  if (reportCount === 0) {
    await db.insert(scamReports).values([
      {
        anonymizedMessage:
          'Illustrative report: Received SMS saying "Aswesuma bonus approved, pay Rs. 500 verification fee at [URL]"',
        scamCategorySlug: 'government',
        language: 'en',
        description: 'Sent from an unknown personal mobile number.',
        consentConfirmed: true,
        status: 'unverified',
        reviewNotes: 'Awaiting administrator verification before any dataset inclusion.',
      },
      {
        anonymizedMessage:
          'Illustrative report: WhatsApp voice/text in Singlish asking for [PHONE] eZ Cash deposit to claim courier parcel.',
        scamCategorySlug: 'delivery',
        language: 'singlish',
        description: 'Impersonated local courier delivery team.',
        consentConfirmed: true,
        status: 'unverified',
        reviewNotes: '',
      },
    ]);
  }
}
