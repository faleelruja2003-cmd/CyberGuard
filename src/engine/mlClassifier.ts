import { ILLUSTRATIVE_MULTILINGUAL_DATASET } from './dataset.ts';
import { DEFAULT_RULES } from './defaultRules.ts';
import { preprocessMessage } from './preprocessor.ts';
import { evaluateRules } from './ruleEngine.ts';
import { analyzeUrlStatic } from './urlAnalyzer.ts';
import type {
  ClassificationMetrics,
  DetectionRuleConfig,
  EvaluationSample,
  MlPredictionResult,
  SupportedLanguage,
} from './types.ts';

/**
 * Modular classifier interface so the in-process TF-IDF + Logistic Regression model
 * can be swapped with an external Python FastAPI scikit-learn or transformer model
 * without redesigning the application.
 */
export interface ScamClassifier {
  readonly modelVersion: string;
  predict(rawText: string): MlPredictionResult;
}

function sigmoid(z: number): number {
  if (z > 30) return 1;
  if (z < -30) return 0;
  return 1 / (1 + Math.exp(-z));
}

function extractCombinedFeatures(rawText: string): string[] {
  const prep = preprocessMessage(rawText);
  return [...prep.tokens, ...prep.charNgrams];
}

export class TfidfLogisticClassifier implements ScamClassifier {
  public readonly modelVersion: string;
  private vocab = new Map<string, number>();
  private idf: number[] = [];
  private weights: number[] = [];
  private bias = 0;
  private categoryWeights = new Map<string, Map<string, number>>();
  private isTrained = false;

  constructor(modelVersion = 'tfidf-logreg-inprocess-v1.0') {
    this.modelVersion = modelVersion;
  }

  public fit(samples: EvaluationSample[], epochs = 38, learningRate = 0.28, l2 = 0.002): void {
    const trainDocs = samples.filter((s) => s.split === 'train');
    if (trainDocs.length === 0) return;

    const tokenizedDocs = trainDocs.map((doc) => extractCombinedFeatures(doc.text));
    const docFreq = new Map<string, number>();

    for (const feats of tokenizedDocs) {
      const seen = new Set(feats);
      for (const f of seen) {
        docFreq.set(f, (docFreq.get(f) ?? 0) + 1);
      }
    }

    // Build vocabulary (keep features appearing in >= 2 docs or meaningful word tokens)
    let idx = 0;
    this.vocab.clear();
    this.idf = [];
    const nDocs = trainDocs.length;
    for (const [term, df] of docFreq.entries()) {
      const isChar = term.startsWith('c:');
      if (isChar && df < 2) continue;
      if (idx >= 3500) break;
      this.vocab.set(term, idx);
      // Smooth IDF
      this.idf.push(Math.log((1 + nDocs) / (1 + df)) + 1);
      idx++;
    }

    const dim = this.vocab.size;
    this.weights = new Array(dim).fill(0);
    this.bias = 0;

    // Precompute normalized TF-IDF sparse vectors
    const sparseVectors = tokenizedDocs.map((feats) => this.vectorizeFromFeatures(feats));

    // Train binary Logistic Regression via deterministic SGD (shuffled deterministically)
    for (let epoch = 0; epoch < epochs; epoch++) {
      const lr = learningRate / (1 + epoch * 0.04);
      for (let i = 0; i < trainDocs.length; i++) {
        // Deterministic pseudo-permutation per epoch
        const k = (i * 17 + epoch * 13) % trainDocs.length;
        const vec = sparseVectors[k];
        const y = trainDocs[k].label === 'scam' ? 1 : 0;

        let z = this.bias;
        for (const [fIdx, val] of vec) {
          z += this.weights[fIdx] * val;
        }
        const err = sigmoid(z) - y;

        this.bias -= lr * err;
        for (const [fIdx, val] of vec) {
          this.weights[fIdx] -= lr * (err * val + l2 * this.weights[fIdx]);
        }
      }
    }

    // Train simple multinomial Naive-style token weights per scam category (for category suggestion)
    this.categoryWeights.clear();
    for (let i = 0; i < trainDocs.length; i++) {
      const doc = trainDocs[i];
      if (doc.label !== 'scam') continue;
      let catMap = this.categoryWeights.get(doc.scamCategorySlug);
      if (!catMap) {
        catMap = new Map();
        this.categoryWeights.set(doc.scamCategorySlug, catMap);
      }
      const uniqueWords = new Set(tokenizedDocs[i].filter((t) => !t.startsWith('c:')));
      for (const w of uniqueWords) {
        catMap.set(w, (catMap.get(w) ?? 0) + 1);
      }
    }

    this.isTrained = true;
  }

  private vectorizeFromFeatures(features: string[]): Array<[number, number]> {
    const counts = new Map<number, number>();
    for (const f of features) {
      const fIdx = this.vocab.get(f);
      if (fIdx === undefined) continue;
      counts.set(fIdx, (counts.get(fIdx) ?? 0) + 1);
    }

    let normSq = 0;
    const weighted: Array<[number, number]> = [];
    for (const [fIdx, tf] of counts.entries()) {
      const v = (1 + Math.log(tf)) * this.idf[fIdx];
      weighted.push([fIdx, v]);
      normSq += v * v;
    }

    const norm = Math.sqrt(normSq) || 1;
    return weighted.map(([fIdx, v]) => [fIdx, v / norm]);
  }

  public predict(rawText: string): MlPredictionResult {
    if (!this.isTrained) {
      return {
        probabilityScam: 0.5,
        predictedLabel: 'legitimate',
        predictedCategory: 'legitimate',
        modelVersion: this.modelVersion,
        topFeatures: [],
        isTrainedInProcess: false,
      };
    }

    const feats = extractCombinedFeatures(rawText);
    const vec = this.vectorizeFromFeatures(feats);

    // Reverse lookup index -> term for top explainable contributions
    const indexToTerm = new Map<number, string>();
    for (const [term, i] of this.vocab.entries()) {
      indexToTerm.set(i, term);
    }

    let z = this.bias;
    const contributions: Array<{ token: string; weight: number }> = [];
    for (const [fIdx, val] of vec) {
      const contrib = this.weights[fIdx] * val;
      z += contrib;
      const term = indexToTerm.get(fIdx);
      if (term && !term.startsWith('c:') && Math.abs(contrib) > 0.04) {
        contributions.push({ token: term, weight: Number(contrib.toFixed(3)) });
      }
    }

    contributions.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
    const prob = sigmoid(z);

    // Suggest scam category if predicted scam
    let predictedCategory = 'legitimate';
    if (prob >= 0.5) {
      const wordSet = new Set(feats.filter((f) => !f.startsWith('c:')));
      let bestScore = -1;
      for (const [cat, map] of this.categoryWeights.entries()) {
        let score = 0;
        for (const w of wordSet) {
          score += map.get(w) ?? 0;
        }
        if (score > bestScore) {
          bestScore = score;
          predictedCategory = cat;
        }
      }
    }

    return {
      probabilityScam: Number(prob.toFixed(4)),
      predictedLabel: prob >= 0.5 ? 'scam' : 'legitimate',
      predictedCategory,
      modelVersion: this.modelVersion,
      topFeatures: contributions.slice(0, 6),
      isTrainedInProcess: true,
    };
  }
}

// Singleton trained deterministically on the illustrative train split ONLY
let cachedClassifier: TfidfLogisticClassifier | null = null;

export function getDefaultMlClassifier(): TfidfLogisticClassifier {
  if (!cachedClassifier) {
    cachedClassifier = new TfidfLogisticClassifier('tfidf-logreg-inprocess-v1.0');
    cachedClassifier.fit(ILLUSTRATIVE_MULTILINGUAL_DATASET);
  }
  return cachedClassifier;
}

export function computeMetrics(
  approach: 'rule_based' | 'ml_tfidf_logreg' | 'hybrid',
  languageSlice: string,
  pairs: Array<{ actual: boolean; predicted: boolean }>,
  notes: string,
): ClassificationMetrics {
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  for (const p of pairs) {
    if (p.actual && p.predicted) tp++;
    else if (!p.actual && !p.predicted) tn++;
    else if (!p.actual && p.predicted) fp++;
    else fn++;
  }
  const total = tp + tn + fp + fn || 1;
  const accuracy = (tp + tn) / total;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const fpr = fp + tn === 0 ? 0 : fp / (fp + tn);
  const fnr = fn + tp === 0 ? 0 : fn / (fn + tp);

  return {
    approach,
    languageSlice,
    sampleCount: pairs.length,
    accuracy: Number((accuracy * 100).toFixed(1)),
    precision: Number((precision * 100).toFixed(1)),
    recall: Number((recall * 100).toFixed(1)),
    f1: Number((f1 * 100).toFixed(1)),
    falsePositiveRate: Number((fpr * 100).toFixed(1)),
    falseNegativeRate: Number((fnr * 100).toFixed(1)),
    confusionMatrix: { tp, tn, fp, fn },
    lowSampleWarning: pairs.length < 15,
    isMeasured: true,
    notes,
  };
}

/**
 * Runs a REAL zero-leakage evaluation strictly on the held-out TEST split
 * comparing Rule-Based, ML (TF-IDF + Logistic Regression), and Hybrid approaches,
 * overall and separately per language slice.
 */
export function runHeldOutEvaluation(
  dataset: EvaluationSample[] = ILLUSTRATIVE_MULTILINGUAL_DATASET,
  rules: DetectionRuleConfig[] = DEFAULT_RULES,
): ClassificationMetrics[] {
  const trainCount = dataset.filter((d) => d.split === 'train').length;
  const testSet = dataset.filter((d) => d.split === 'test');
  const classifier = new TfidfLogisticClassifier('tfidf-logreg-eval');
  classifier.fit(dataset);

  const slices: Array<string> = ['all', 'en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'];
  const results: ClassificationMetrics[] = [];

  for (const slice of slices) {
    const subset = slice === 'all' ? testSet : testSet.filter((d) => d.language === (slice as SupportedLanguage));
    if (subset.length === 0) continue;

    const rulePairs: Array<{ actual: boolean; predicted: boolean }> = [];
    const mlPairs: Array<{ actual: boolean; predicted: boolean }> = [];
    const hybridPairs: Array<{ actual: boolean; predicted: boolean }> = [];

    for (const sample of subset) {
      const actual = sample.label === 'scam';
      const urls = preprocessMessage(sample.text).extractedUrls;
      const hasSuspiciousUrl = urls.some((u) => analyzeUrlStatic(u).riskScore >= 35);
      const ruleEval = evaluateRules(sample.text, rules, hasSuspiciousUrl);
      const mlPred = classifier.predict(sample.text);

      // Hybrid score matches analyzer weighting
      const mlScore = mlPred.probabilityScam * 100;
      let hybridScore = Math.round(ruleEval.adjustedRuleScore * 0.58 + mlScore * 0.42);
      if (hasSuspiciousUrl) hybridScore = Math.min(100, hybridScore + 8);
      if (ruleEval.benignSignals.length > 0 && !hasSuspiciousUrl) {
        hybridScore = Math.max(0, Math.round(hybridScore * 0.45));
      }

      rulePairs.push({ actual, predicted: ruleEval.adjustedRuleScore >= 40 });
      mlPairs.push({ actual, predicted: mlPred.probabilityScam >= 0.5 });
      hybridPairs.push({ actual, predicted: hybridScore >= 46 });
    }

    const note =
      slice === 'all'
        ? `Measured on ${subset.length} held-out test messages (trained on ${trainCount} separate illustrative train samples; zero overlap).`
        : `Illustrative held-out slice (${subset.length} test messages). Small sample size — expand labelled corpus before generalizing.`;

    results.push(computeMetrics('rule_based', slice, rulePairs, note));
    results.push(computeMetrics('ml_tfidf_logreg', slice, mlPairs, note));
    results.push(computeMetrics('hybrid', slice, hybridPairs, note));
  }

  return results;
}
