import type { LanguageDetectionResult, SupportedLanguage } from './types.ts';

const SINGLISH_MARKERS = new Set([
  'oyage', 'oyaa', 'oya', 'oyaata', 'oyata', 'obe', 'oba', 'obage',
  'karanna', 'karala', 'karapu', 'karanawa', 'karaan', 'karann',
  'danna', 'ewanna', 'ewapan', 'laba', 'labenna', 'labenawa', 'labuna',
  'salli', 'mudal', 'ginuma', 'ginumata', 'ginum', 'banku',
  'thiyenawa', 'tiyenawa', 'thiyena', 'tiyena', 'wela', 'wenawa', 'wena',
  'ikmanata', 'ikmanin', 'danma', 'daanma', 'adama', 'heta',
  'dinna', 'dinagena', 'dinum', 'jayagrahanaya', 'thagi', 'thaagi',
  'loku', 'puluwan', 'hari', 'wage', 'eka', 'ekata', 'ekak', 'me',
  'katha', 'ahanna', 'balanna', 'ganna', 'yanna', 'denna', 'kanna',
  'api', 'apita', 'mata', 'mage', 'nisa', 'nathnam', 'naththam',
  'prashnayak', 'awulak', 'tika', 'tikak', 'kohomada', 'mokakda',
  'pamanai', 'pamani', 'thawath', 'thawa', 'passe', 'kalin',
  'anika', 'kiyanna', 'kiwwa', 'baha', 'epa', 'naha', 'na', 'wei',
  'athulath', 'sandaha', 'pini', 'obawa', 'wishesha', 'mulu',
  'parikshaa', 'pariksha', 'rakiyawa', 'rakiyawan', 'bhaanda',
  'paarsalaya', 'parsalaya', 'gaasthu', 'gasthu', 'gastuwa',
  'mudala', 'lakh', 'rupiyal', 'rahas', 'ankaya', 'ankayata',
  'awasan', 'nawatha', 'sathi', 'dina', 'payak', 'payakata',
]);

const TANGLISH_MARKERS = new Set([
  'ungal', 'unga', 'ungalukku', 'ungakku', 'unakku', 'unna',
  'panam', 'kaasu', 'kasu', 'roobai', 'rubai', 'laksham',
  'anuppu', 'anuppunga', 'anupungal', 'anuppavum',
  'udane', 'udanadi', 'ippove', 'ippo', 'indru', 'naalai',
  'kidaikkum', 'kidaichiduchu', 'kidaithulladhu', 'kidaithullathu',
  'kanakku', 'kankku', 'vanki', 'vangi',
  'seiyunga', 'seyyunga', 'seiyavum', 'seiya', 'pannunga', 'pannu', 'panna',
  'sollunga', 'sollu', 'sollavum', 'paarunga', 'parunga', 'paaru',
  'venum', 'vendam', 'mudiyum', 'mudiyadhu', 'mudiyathu', 'illai', 'illa',
  'irukku', 'irukkudhu', 'irukkiradhu', 'irukirathu', 'vittadhu', 'vittathu',
  'namma', 'enna', 'epdi', 'eppadi', 'enga', 'inge', 'ange',
  'velai', 'velaiyirukku', 'velaivaippu', 'veedu', 'veetla',
  'parisu', 'vetri', 'koorunga', 'kuri', 'mudakkapadum', 'niruthapadum',
  'thadai', 'therivu', 'therinthu', 'mukkiyam', 'avasaram',
  'thodarbu', 'kollunga', 'kollavum', 'azhaikkavum', 'vazhi',
  'ragasiya', 'en', 'ennai', 'thondarvukku', 'manikavum',
  'paathukaappu', 'moolam', 'adhu', 'idhu', 'oru', 'romba',
  'nalla', 'seri', 'sari', 'vanakkam', 'nandri', 'podunga',
]);

const ENGLISH_COMMON = new Set([
  'the', 'is', 'are', 'was', 'were', 'your', 'you', 'will', 'have', 'has',
  'this', 'that', 'with', 'from', 'please', 'click', 'here', 'now', 'for',
  'and', 'not', 'but', 'our', 'can', 'been', 'would', 'should', 'could',
  'account', 'bank', 'verify', 'urgent', 'immediately', 'message', 'dear',
  'customer', 'suspended', 'blocked', 'lottery', 'prize', 'won', 'winner',
  'delivery', 'parcel', 'payment', 'fee', 'job', 'salary', 'work', 'home',
  'meeting', 'today', 'tomorrow', 'thank', 'hello', 'morning', 'team',
  'attached', 'report', 'schedule', 'reminder', 'security', 'never', 'share',
  'code', 'link', 'password', 'login', 'claim', 'confirm', 'update', 'call',
]);

export function detectLanguage(rawText: string): LanguageDetectionResult {
  const text = rawText.trim();
  if (!text) {
    return {
      detectedLanguage: 'en',
      writingStyle: 'Empty input',
      confidence: 0,
      isCodeMixed: false,
      scriptShares: { latin: 0, sinhala: 0, tamil: 0 },
      evidence: [],
    };
  }

  let sinhalaChars = 0;
  let tamilChars = 0;
  let latinChars = 0;

  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x0d80 && code <= 0x0dff) sinhalaChars++;
    else if (code >= 0x0b80 && code <= 0x0bff) tamilChars++;
    else if ((code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a)) latinChars++;
  }

  const totalLetters = sinhalaChars + tamilChars + latinChars || 1;
  const sinhalaShare = Math.round((sinhalaChars / totalLetters) * 100);
  const tamilShare = Math.round((tamilChars / totalLetters) * 100);
  const latinShare = Math.round((latinChars / totalLetters) * 100);

  // Strip URLs before lexical checks so URL tokens don't distort English/Singlish ratios
  const textWithoutUrls = text.replace(/https?:\/\/\S+|www\.\S+/gi, ' ');
  const tokens = textWithoutUrls
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  let singlishHits = 0;
  let tanglishHits = 0;
  let englishHits = 0;
  const matchedSinglish: string[] = [];
  const matchedTanglish: string[] = [];

  for (const tok of tokens) {
    if (SINGLISH_MARKERS.has(tok)) {
      singlishHits++;
      if (matchedSinglish.length < 4 && !matchedSinglish.includes(tok)) matchedSinglish.push(tok);
    }
    if (TANGLISH_MARKERS.has(tok)) {
      tanglishHits++;
      if (matchedTanglish.length < 4 && !matchedTanglish.includes(tok)) matchedTanglish.push(tok);
    }
    if (ENGLISH_COMMON.has(tok)) englishHits++;
  }

  const evidence: string[] = [];
  if (sinhalaChars > 0) evidence.push(`Sinhala script: ${sinhalaShare}% of alphabetic characters`);
  if (tamilChars > 0) evidence.push(`Tamil script: ${tamilShare}% of alphabetic characters`);
  if (latinChars > 0) evidence.push(`Latin script: ${latinShare}% of alphabetic characters`);
  if (matchedSinglish.length > 0) evidence.push(`Singlish markers: ${matchedSinglish.join(', ')}`);
  if (matchedTanglish.length > 0) evidence.push(`Tanglish markers: ${matchedTanglish.join(', ')}`);

  // Multi-script code-mixing check
  const hasMeaningfulEnglishWords = englishHits >= 2 || (latinShare >= 32 && tokens.length >= 3);
  if (sinhalaShare >= 12 && tamilShare >= 12) {
    return {
      detectedLanguage: 'mixed',
      writingStyle: 'Sinhala + Tamil code-mixed script',
      confidence: 91,
      isCodeMixed: true,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }
  if ((sinhalaShare >= 12 || (sinhalaChars >= 2 && (singlishHits >= 1 || latinShare >= 40))) && sinhalaShare < 68 && hasMeaningfulEnglishWords) {
    return {
      detectedLanguage: 'mixed',
      writingStyle: 'Sinhala + English code-mixed',
      confidence: 88,
      isCodeMixed: true,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }
  if ((tamilShare >= 12 || (tamilChars >= 2 && (tanglishHits >= 1 || latinShare >= 40))) && tamilShare < 68 && hasMeaningfulEnglishWords) {
    return {
      detectedLanguage: 'mixed',
      writingStyle: 'Tamil + English code-mixed',
      confidence: 88,
      isCodeMixed: true,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  // Dominant native scripts
  if (sinhalaShare >= 40) {
    return {
      detectedLanguage: 'si',
      writingStyle: 'Native Sinhala script',
      confidence: Math.min(97, 72 + Math.round(sinhalaShare * 0.25)),
      isCodeMixed: latinShare >= 10,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  if (tamilShare >= 40) {
    return {
      detectedLanguage: 'ta',
      writingStyle: 'Native Tamil script',
      confidence: Math.min(97, 72 + Math.round(tamilShare * 0.25)),
      isCodeMixed: latinShare >= 10,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  // Transliterated Singlish + Tanglish mixed
  if (singlishHits >= 2 && tanglishHits >= 2) {
    return {
      detectedLanguage: 'mixed',
      writingStyle: 'Singlish + Tanglish mixed Romanized text',
      confidence: 80,
      isCodeMixed: true,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  // Singlish / English mix or pure Singlish
  if (singlishHits >= 2 || (singlishHits >= 1 && tokens.length <= 6 && englishHits <= 2)) {
    const isHeavilyMixedWithEnglish = englishHits >= 3 && singlishHits / Math.max(1, englishHits + singlishHits) < 0.65;
    if (isHeavilyMixedWithEnglish) {
      return {
        detectedLanguage: 'mixed',
        writingStyle: 'Singlish + English code-mixed (Romanized)',
        confidence: 82,
        isCodeMixed: true,
        scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
        evidence,
      };
    }
    return {
      detectedLanguage: 'singlish',
      writingStyle: 'Romanized Sinhala (Singlish)',
      confidence: Math.min(92, 60 + singlishHits * 8),
      isCodeMixed: englishHits >= 2,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  // Tanglish / English mix or pure Tanglish
  if (tanglishHits >= 2 || (tanglishHits >= 1 && tokens.length <= 6 && englishHits <= 2)) {
    const isHeavilyMixedWithEnglish = englishHits >= 3 && tanglishHits / Math.max(1, englishHits + tanglishHits) < 0.65;
    if (isHeavilyMixedWithEnglish) {
      return {
        detectedLanguage: 'mixed',
        writingStyle: 'Tanglish + English code-mixed (Romanized)',
        confidence: 82,
        isCodeMixed: true,
        scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
        evidence,
      };
    }
    return {
      detectedLanguage: 'tanglish',
      writingStyle: 'Romanized Tamil (Tanglish)',
      confidence: Math.min(92, 60 + tanglishHits * 8),
      isCodeMixed: englishHits >= 2,
      scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
      evidence,
    };
  }

  return {
    detectedLanguage: 'en',
    writingStyle: 'English (Latin script)',
    confidence: tokens.length === 0 ? 50 : Math.min(95, 65 + Math.min(englishHits * 5, 28)),
    isCodeMixed: false,
    scriptShares: { latin: latinShare, sinhala: sinhalaShare, tamil: tamilShare },
    evidence: evidence.length > 0 ? evidence : ['Latin characters with standard English vocabulary'],
  };
}

export function getLanguageLabel(lang: SupportedLanguage | string): string {
  switch (lang) {
    case 'en':
      return 'English';
    case 'si':
      return 'Sinhala';
    case 'ta':
      return 'Tamil';
    case 'singlish':
      return 'Singlish';
    case 'tanglish':
      return 'Tanglish';
    case 'mixed':
      return 'Code-Mixed';
    default:
      return lang;
  }
}
