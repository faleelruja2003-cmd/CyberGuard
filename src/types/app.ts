export type ViewId =
  | 'dashboard'
  | 'message-scanner'
  | 'url-scanner'
  | 'history'
  | 'categories'
  | 'education'
  | 'report'
  | 'research'
  | 'admin'
  | 'profile';

export interface AuthUser {
  id: number;
  uid: string;
  email: string;
  role: 'user' | 'admin';
  authProvider: 'firebase' | 'local';
  displayName: string;
}

export interface UserProfile {
  displayName: string;
  preferredLanguage: 'en' | 'si' | 'ta';
  district?: string | null;
  saveHistoryConsent: boolean;
  anonymizeStoredMessages: boolean;
}

export interface ScanRecord {
  id: number;
  userId: number | null;
  scanType: string;
  sourceChannel: string;
  messagePreview: string;
  detectedLanguage: string;
  selectedLanguage: string;
  riskCategory: 'Low' | 'Medium' | 'High';
  riskScore: number;
  modelConfidence: number;
  scamCategory: string;
  triggeredRules: string[];
  suspiciousPhrases: string[];
  explanation: string;
  recommendation: string;
  engineMode: string;
  isDemo: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  kpis: {
    totalMessages: number;
    potentialScams: number;
    safeMessages: number;
    highRiskAlerts: number;
    demoCount: number;
    realCount: number;
    verifiedReportsCount: number;
  };
  categoryDistribution: Array<{ name: string; value: number }>;
  languageDistribution: Array<{ code: string; value: number }>;
  weeklyStats: Array<{ label: string; iso: string; high: number; medium: number; low: number }>;
  recentScans: ScanRecord[];
  threatIntel: { configured: boolean; provider: string };
}

export interface ScamCategoryItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  warningSigns: string[];
  examplePatterns: string[];
  preventionAdvice: string[];
  severityLevel: string;
  isIllustrative: boolean;
}

export interface EducationModule {
  id: number;
  slug: string;
  topicOrder: number;
  titleEn: string;
  titleSi: string;
  titleTa: string;
  summaryEn: string;
  summarySi: string;
  summaryTa: string;
  stepsEn: string[];
  stepsSi: string[];
  stepsTa: string[];
  exampleLabel: string;
}

export interface DetectionRuleRow {
  id: number;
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
  updatedAt: string;
}

export interface ScamReportRow {
  id: number;
  userId: number | null;
  anonymizedMessage: string;
  scamCategorySlug: string;
  language: string;
  description: string | null;
  consentConfirmed: boolean;
  status: 'unverified' | 'verified' | 'rejected';
  reviewNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface EvaluationRow {
  id: number;
  modelVersionId: number;
  languageSlice: string;
  approach: 'rule_based' | 'ml_tfidf_logreg' | 'hybrid';
  sampleCount: number;
  accuracy: number;
  precisionScore: number;
  recallScore: number;
  f1Score: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
  truePositives: number;
  trueNegatives: number;
  falsePositives: number;
  falseNegatives: number;
  isMeasured: boolean;
  notes: string | null;
}

export const LANGUAGE_LABELS: Record<string, string> = {
  auto: 'Auto-detect',
  en: 'English',
  si: 'Sinhala',
  ta: 'Tamil',
  singlish: 'Singlish',
  tanglish: 'Tanglish',
  mixed: 'Code-Mixed',
};

export const ILLUSTRATIVE_SAMPLES: Array<{
  id: string;
  label: string;
  language: string;
  channel: 'sms' | 'whatsapp' | 'social' | 'email';
  text: string;
}> = [
  {
    id: 'singlish-otp',
    label: 'Singlish OTP Scam',
    language: 'Singlish',
    channel: 'whatsapp',
    text: 'Oyage banku ginuma adama block wei! Ikmanata 6-digit OTP eka ewanna me link eka click karanna http://boc-alert.xyz/verify',
  },
  {
    id: 'sinhala-prize',
    label: 'Sinhala Prize Lure',
    language: 'Sinhala',
    channel: 'sms',
    text: 'සුභ පැතුම්! ඔබ රුපියල් ලක්ෂ 5 ක ලොතරැයි ත්‍යාගය දිනාගෙන ඇත. මුදල් ලබාගැනීමට ලියාපදිංචි ගාස්තු ගෙවන්න සහ මෙම සබැඳියට පිවිසෙන්න.',
  },
  {
    id: 'tamil-bank',
    label: 'Tamil Bank Threat',
    language: 'Tamil',
    channel: 'sms',
    text: 'உடனடியாக உங்கள் வங்கி கணக்கு முடக்கப்படும். OTP எண் மற்றும் கடவுச்சொல் அனுப்பவும் http://bank-verify.top',
  },
  {
    id: 'tanglish-otp',
    label: 'Tanglish Bank Alert',
    language: 'Tanglish',
    channel: 'whatsapp',
    text: 'Unga vanki kanakku udane mudakkapadum. Ippove OTP sollunga link click pannunga http://combank-check.xyz',
  },
  {
    id: 'mixed-alert',
    label: 'Code-Mixed Scam',
    language: 'Mixed',
    channel: 'whatsapp',
    text: 'URGENT BOC Alert: ඔබේ account eka suspended wei! Verify karanna OTP eka ewanna within 24 hours at http://boc-kyc.xyz',
  },
  {
    id: 'en-benign',
    label: 'Safe Security Notice',
    language: 'English',
    channel: 'sms',
    text: 'Security reminder: We will never ask for your OTP, ATM PIN, or online banking password via SMS or phone call.',
  },
];

export const HERO_SHIELD_IMG = '/src/assets/images/cyberguard_hero_shield_1797665355674.jpg';
export const EDU_PHISHING_IMG = '/src/assets/images/education_phishing_guide_1797665355623.jpg';
export const EDU_URL_IMG = '/src/assets/images/education_url_defense_1797665355727.jpg';
