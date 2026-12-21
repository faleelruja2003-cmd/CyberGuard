export type SupportedLanguage = 'en' | 'si' | 'ta' | 'singlish' | 'tanglish' | 'mixed';
export type LanguageInput = SupportedLanguage | 'auto';
export type RiskCategory = 'Low' | 'Medium' | 'High';
export type SourceChannel = 'sms' | 'whatsapp' | 'social' | 'email' | 'url';

export interface DetectionRuleConfig {
  ruleId: string;
  name: string;
  description: string;
  supportedLanguages: string[];
  patterns: Record<string, string[]>;
  riskWeight: number;
  categorySlug: string;
  example: string;
  explanation: string;
  isActive: boolean;
}

export interface LanguageDetectionResult {
  detectedLanguage: SupportedLanguage;
  writingStyle: string;
  confidence: number; // 0..100
  isCodeMixed: boolean;
  scriptShares: {
    latin: number;
    sinhala: number;
    tamil: number;
  };
  evidence: string[];
}

export interface MatchedRuleResult {
  ruleId: string;
  ruleName: string;
  categorySlug: string;
  weight: number;
  effectiveContribution: number;
  matchedPhrases: string[];
  matchedLanguageKey: string;
  explanation: string;
}

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  ruleId: string;
  reason: string;
}

export interface UrlIndicator {
  code: string;
  label: string;
  severity: 'Low' | 'Medium' | 'High';
  detail: string;
  scoreImpact: number;
}

export interface UrlAnalysisResult {
  originalUrl: string;
  normalizedHost: string;
  isValidFormat: boolean;
  usesHttps: boolean;
  urlLength: number;
  subdomainDepth: number;
  hasIpHost: boolean;
  isShortener: boolean;
  hasSuspiciousTld: boolean;
  hasUnusualChars: boolean;
  impersonatedBrand: string | null;
  riskScore: number; // 0..100
  riskCategory: RiskCategory;
  indicators: UrlIndicator[];
  checkedAt: string;
}

export interface ThreatIntelResult {
  provider: string;
  status: 'unsafe' | 'no_match' | 'unavailable';
  threatTypes: string[];
  message: string;
  checkedAt: string;
  limitations: string[];
}

export interface MlPredictionResult {
  probabilityScam: number; // 0..1
  predictedLabel: 'scam' | 'legitimate';
  predictedCategory: string;
  modelVersion: string;
  topFeatures: Array<{ token: string; weight: number }>;
  isTrainedInProcess: boolean;
}

export interface MessageAnalysisResult {
  riskCategory: RiskCategory;
  riskScore: number; // 0..100 (separate from modelConfidence)
  modelConfidence: number; // 0..100%
  detectedLanguage: SupportedLanguage;
  languageDetails: LanguageDetectionResult;
  scamCategorySlug: string;
  scamCategoryLabel: string;
  suspiciousPhrases: string[];
  triggeredRules: MatchedRuleResult[];
  highlightSpans: HighlightSpan[];
  urlAnalyses: UrlAnalysisResult[];
  reasons: string[];
  benignSignals: string[];
  explanation: string;
  recommendation: string;
  localizedAdvice: {
    en: string;
    si: string;
    ta: string;
  };
  mlPrediction: MlPredictionResult;
  ruleScore: number;
  engineMode: 'hybrid_local_tfidf_rules' | 'rule_based_only' | 'python_fastapi_ml';
  engineNote: string;
  redactedPreview: string;
  disclaimer: string;
  analyzedAt: string;
}

export interface EvaluationSample {
  text: string;
  label: 'scam' | 'legitimate';
  scamCategorySlug: string;
  language: SupportedLanguage;
  split: 'train' | 'test';
}

export interface ClassificationMetrics {
  approach: 'rule_based' | 'ml_tfidf_logreg' | 'hybrid';
  languageSlice: string;
  sampleCount: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
  confusionMatrix: {
    tp: number;
    tn: number;
    fp: number;
    fn: number;
  };
  lowSampleWarning: boolean;
  isMeasured: boolean;
  notes: string;
}
