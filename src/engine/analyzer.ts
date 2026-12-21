import { DEFAULT_RULES, SCAM_CATEGORY_LABELS } from './defaultRules.ts';
import { detectLanguage, getLanguageLabel } from './languageDetector.ts';
import { getDefaultMlClassifier, type ScamClassifier } from './mlClassifier.ts';
import { anonymizeMessage, preprocessMessage } from './preprocessor.ts';
import { evaluateRules } from './ruleEngine.ts';
import { analyzeUrlStatic } from './urlAnalyzer.ts';
import type {
  DetectionRuleConfig,
  LanguageInput,
  MessageAnalysisResult,
  RiskCategory,
  SupportedLanguage,
} from './types.ts';

function buildLocalizedAdvice(categorySlug: string, risk: RiskCategory): { en: string; si: string; ta: string } {
  if (risk === 'Low') {
    return {
      en: 'No major scam indicators were detected. Still, stay cautious with unexpected links or payment requests and verify directly if unsure.',
      si: 'ප්‍රධාන වංචා ලක්ෂණ හමු නොවීය. එසේ වුවත් නොදන්නා සබැඳි හෝ මුදල් ඉල්ලීම් ගැන සැලකිලිමත් වන්න.',
      ta: 'முக்கிய மோசடி அறிகுறிகள் கண்டறியப்படவில்லை. இருப்பினும் தெரியாத இணைப்புகள் அல்லது பணக் கோரிக்கைகளில் கவனமாக இருங்கள்.',
    };
  }

  switch (categorySlug) {
    case 'otp':
      return {
        en: 'Do not share your OTP, verification code, or password with anyone. Contact your bank using the official number printed on your card.',
        si: 'ඔබේ OTP කේතය හෝ මුරපදය කිසිවෙකුට ලබා නොදෙන්න. ඔබේ කාඩ්පතේ ඇති නිල දුරකථන අංකයෙන් බැංකුව අමතන්න.',
        ta: 'உங்கள் OTP குறியீடு அல்லது கடவுச்சொல்லை யாருக்கும் பகிர வேண்டாம். உங்கள் அட்டையில் உள்ள அதிகாரப்பூர்வ எண்ணை தொடர்பு கொள்ளுங்கள்.',
      };
    case 'prize_lottery':
      return {
        en: 'Do not pay processing fees or share bank details to claim an unsolicited prize. Legitimate draws never require advance payments.',
        si: 'නොදන්නා ත්‍යාගයක් ලබාගැනීමට ගාස්තු ගෙවීම හෝ බැංකු විස්තර ලබාදීම නොකරන්න.',
        ta: 'தெரியாத பரிசைப் பெற முன்பணம் செலுத்தவோ வங்கி விவரங்களைப் பகிரவோ வேண்டாம்.',
      };
    case 'delivery':
      return {
        en: 'Avoid clicking redelivery links or paying small fees via SMS. Check tracking status only on the official courier website.',
        si: 'SMS හරහා එන බෙදාහැරීමේ සබැඳි ක්ලික් නොකරන්න. නිල කුරියර් වෙබ් අඩවියෙන් පමණක් පරීක්ෂා කරන්න.',
        ta: 'SMS மூலம் வரும் இணைப்புகளை கிளிக் செய்ய வேண்டாம். அதிகாரப்பூர்வ கூரியர் இணையதளத்தில் மட்டும் சரிபார்க்கவும்.',
      };
    case 'fake_job':
      return {
        en: 'Never pay registration or task deposits for remote jobs. Verify employers independently through official company websites.',
        si: 'රැකියාවක් සඳහා ලියාපදිංචි ගාස්තු හෝ තැන්පතු මුදල් ගෙවන්න එපා. නිල ආයතනික වෙබ් අඩවි හරහා තහවුරු කරගන්න.',
        ta: 'வேலை வாய்ப்புகளுக்காக பதிவு கட்டணம் அல்லது முன்பணம் செலுத்த வேண்டாம். நிறுவனத்தின் அதிகாரப்பூர்வ இணையதளத்தில் உறுதிப்படுத்தவும்.',
      };
    case 'investment':
      return {
        en: 'Treat guaranteed or risk-free return claims as high-risk fraud. Check whether the firm is authorized by the Central Bank of Sri Lanka.',
        si: 'නිශ්චිත ලාභ හෝ අවදානමක් නැති ආයෝජන පොරොන්දු ගැන ප්‍රවේශම් වන්න. ශ්‍රී ලංකා මහ බැංකුවේ අනුමැතිය පරීක්ෂා කරන්න.',
        ta: 'உத்தரவாத லாபம் அல்லது ஆபத்து இல்லாத முதலீட்டு வாக்குறுதிகளை நம்ப வேண்டாம். மத்திய வங்கியின் அனுமதியை சரிபார்க்கவும்.',
      };
    case 'government':
      return {
        en: 'Government agencies do not collect fees or bank passwords over unofficial links. Confirm notices via official .gov.lk channels or local offices.',
        si: 'රජයේ ආයතන නිල නොවන සබැඳි හරහා මුදල් හෝ මුරපද ඉල්ලන්නේ නැත. නිල .gov.lk වෙබ් අඩවි හරහා තහවුරු කරගන්න.',
        ta: 'அரசு நிறுவனங்கள் அதிகாரப்பூர்வமற்ற இணைப்புகள் மூலம் கட்டணமோ கடவுச்சொல்லோ கேட்காது. .gov.lk தளங்களில் உறுதிப்படுத்தவும்.',
      };
    default:
      return {
        en: 'Do not click unverified links, share OTPs/PINs, or send money. Verify this message directly through the organisation’s official communication channels.',
        si: 'තහවුරු නොකළ සබැඳි ක්ලික් කිරීම, OTP ලබාදීම හෝ මුදල් යැවීම නොකරන්න. ආයතනයේ නිල මාර්ග හරහා සෘජුවම තහවුරු කරගන්න.',
        ta: 'உறுதிப்படுத்தப்படாத இணைப்புகளை கிளிக் செய்யவோ, OTP பகிரவோ, பணம் அனுப்பவோ வேண்டாம். அதிகாரப்பூர்வ தொடர்பு வழியில் சரிபார்க்கவும்.',
      };
  }
}

export interface AnalyzeOptions {
  selectedLanguage?: LanguageInput;
  rules?: DetectionRuleConfig[];
  classifier?: ScamClassifier;
}

export function analyzeMessage(rawText: string, options: AnalyzeOptions = {}): MessageAnalysisResult {
  const analyzedAt = new Date().toISOString();
  const text = rawText.trim();
  const rules = options.rules ?? DEFAULT_RULES;
  const classifier = options.classifier ?? getDefaultMlClassifier();

  // 1. Language identification
  const autoLang = detectLanguage(text);
  const selected = options.selectedLanguage ?? 'auto';
  const effectiveLang: SupportedLanguage =
    selected !== 'auto' ? selected : autoLang.detectedLanguage;

  // 2. Preprocessing & static URL extraction/inspection
  const prep = preprocessMessage(text);
  const urlAnalyses = prep.extractedUrls.map((u) => analyzeUrlStatic(u));
  const maxUrlRisk = urlAnalyses.length > 0 ? Math.max(...urlAnalyses.map((u) => u.riskScore)) : 0;
  const hasSuspiciousUrl = maxUrlRisk >= 35;

  // 3. Context-aware Rule Engine (R01–R12)
  const ruleEval = evaluateRules(text, rules, hasSuspiciousUrl);

  // 4. Real in-process TF-IDF + Logistic Regression classification
  const mlPrediction = classifier.predict(text);
  const mlScore = Math.round(mlPrediction.probabilityScam * 100);

  // 5. Hybrid Evidence Fusion (Risk Score 0..100)
  let riskScore: number;
  if (mlPrediction.isTrainedInProcess) {
    riskScore = Math.round(ruleEval.adjustedRuleScore * 0.58 + mlScore * 0.42);
  } else {
    riskScore = ruleEval.adjustedRuleScore;
  }

  // Boost when embedded URL has severe static phishing traits
  if (hasSuspiciousUrl) {
    riskScore = Math.min(100, riskScore + Math.round(maxUrlRisk * 0.22));
  }

  // Dampen carefully when explicit security-awareness framing is present with no malicious URL
  if (ruleEval.benignSignals.length > 0 && !hasSuspiciousUrl) {
    riskScore = Math.max(0, Math.round(riskScore * 0.4));
  }

  // Ensure single weak indicator never shoots to High Risk purely from ML noise
  if (ruleEval.matchedRules.length === 0 && !hasSuspiciousUrl && mlScore < 72) {
    riskScore = Math.min(riskScore, 28);
  }

  riskScore = Math.max(0, Math.min(100, riskScore));

  // Risk category threshold
  const riskCategory: RiskCategory = riskScore >= 65 ? 'High' : riskScore >= 36 ? 'Medium' : 'Low';

  // Separate Model Confidence (how strongly Rule & ML evidence agree + signal strength)
  const mlCertainty = Math.abs(mlPrediction.probabilityScam - 0.5) * 2; // 0..1
  const ruleDecisiveness = Math.abs(ruleEval.adjustedRuleScore - 42) / 58; // 0..1
  const agreementBonus =
    (ruleEval.adjustedRuleScore >= 40 && mlPrediction.probabilityScam >= 0.5) ||
    (ruleEval.adjustedRuleScore < 35 && mlPrediction.probabilityScam < 0.5)
      ? 14
      : -10;
  const languageFactor = effectiveLang === 'en' ? 4 : effectiveLang === 'si' || effectiveLang === 'ta' ? 0 : -4;
  const modelConfidence = Math.max(
    42,
    Math.min(95, Math.round(52 + mlCertainty * 22 + ruleDecisiveness * 16 + agreementBonus + languageFactor)),
  );

  // Category attribution
  let scamCategorySlug = ruleEval.primaryCategorySlug;
  if (scamCategorySlug === 'legitimate' && riskCategory !== 'Low' && mlPrediction.predictedCategory !== 'legitimate') {
    scamCategorySlug = mlPrediction.predictedCategory;
  } else if (riskCategory === 'Low') {
    scamCategorySlug = 'legitimate';
  }
  const scamCategoryLabel = SCAM_CATEGORY_LABELS[scamCategorySlug] ?? 'Suspicious Message';

  // Suspicious phrases
  const phraseSet = new Set<string>();
  for (const mr of ruleEval.matchedRules) {
    for (const p of mr.matchedPhrases) phraseSet.add(p);
  }
  const suspiciousPhrases = Array.from(phraseSet).slice(0, 10);

  // Plain-language reasons
  const reasons: string[] = [];
  for (const mr of ruleEval.matchedRules) {
    reasons.push(`${mr.ruleName} (${mr.ruleId}): ${mr.explanation}`);
  }
  for (const url of urlAnalyses) {
    if (url.riskScore >= 30) {
      reasons.push(`Embedded URL risk (${url.normalizedHost}): ${url.indicators[0]?.label ?? 'Suspicious link structure'}.`);
    }
  }
  if (mlPrediction.probabilityScam >= 0.65 && ruleEval.matchedRules.length === 0) {
    reasons.push(`Text similarity model detected phrasing statistically closer to known scam examples (${Math.round(mlPrediction.probabilityScam * 100)}% probability).`);
  }
  if (ruleEval.benignSignals.length > 0) {
    reasons.push('Protective/awareness wording detected (e.g. warning not to share OTP or password), reducing false-positive risk.');
  }
  if (reasons.length === 0) {
    reasons.push('No strong urgency, credential harvesting, prize lure, or suspicious URL patterns were identified.');
  }

  // Synthesized human explanation
  let explanation: string;
  if (riskCategory === 'High') {
    const names = ruleEval.matchedRules.slice(0, 3).map((r) =>
      r.ruleName
        .toLowerCase()
        .replace(/\botp\b/g, 'OTP')
        .replace(/\burl\b/g, 'URL')
        .replace(/\bkyc\b/g, 'KYC'),
    );
    const triggerSummary = names.length > 0 ? names.join(', ') : 'high-risk phrasing and/or link structure';
    explanation = `This ${getLanguageLabel(effectiveLang)} message shows multiple high-risk indicators including ${triggerSummary}. It resembles common Sri Lankan ${scamCategoryLabel.toLowerCase()} patterns designed to pressure recipients into sharing sensitive details or sending money.`;
  } else if (riskCategory === 'Medium') {
    explanation = `This ${getLanguageLabel(effectiveLang)} message contains some suspicious signals associated with ${scamCategoryLabel.toLowerCase()}, but evidence is mixed. Treat it cautiously and verify the sender through an independent official channel before taking action.`;
  } else {
    explanation =
      ruleEval.benignSignals.length > 0
        ? `This message includes security-awareness language warning recipients to protect credentials rather than demanding them. No strong scam indicators were found.`
        : `No strong phishing or scam patterns were found in this ${getLanguageLabel(effectiveLang)} message. However, automated analysis cannot guarantee that an unfamiliar sender is legitimate.`;
  }

  const localizedAdvice = buildLocalizedAdvice(scamCategorySlug, riskCategory);

  return {
    riskCategory,
    riskScore,
    modelConfidence,
    detectedLanguage: effectiveLang,
    languageDetails: autoLang,
    scamCategorySlug,
    scamCategoryLabel,
    suspiciousPhrases,
    triggeredRules: ruleEval.matchedRules,
    highlightSpans: ruleEval.highlightSpans,
    urlAnalyses,
    reasons,
    benignSignals: ruleEval.benignSignals,
    explanation,
    recommendation: localizedAdvice.en,
    localizedAdvice,
    mlPrediction,
    ruleScore: ruleEval.adjustedRuleScore,
    engineMode: mlPrediction.isTrainedInProcess ? 'hybrid_local_tfidf_rules' : 'rule_based_only',
    engineNote: mlPrediction.isTrainedInProcess
      ? 'Analyzed by in-process Hybrid Engine: Documented Rule Engine (R01–R12) + TF-IDF Logistic Regression trained on the illustrative Sri Lankan multilingual corpus.'
      : 'Analyzed by Rule-Based Preliminary Engine (R01–R12).',
    redactedPreview: anonymizeMessage(text),
    disclaimer:
      'Automated risk estimates are not guaranteed security verdicts. Never rely solely on an automated score—always verify financial or account requests using official channels.',
    analyzedAt,
  };
}
