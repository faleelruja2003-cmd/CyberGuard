import type { MessageAnalysisResult, RiskCategory, ThreatIntelResult, UrlIndicator } from '../engine/types.ts';
import type { UiLanguage } from './i18n.tsx';

export function localizeRiskUpper(risk: RiskCategory, lang: UiLanguage): string {
  if (lang === 'ta') {
    return risk === 'High' ? 'அதிக ஆபத்து' : risk === 'Medium' ? 'நடுத்தர ஆபத்து' : 'குறைந்த ஆபத்து';
  }
  if (lang === 'si') {
    return risk === 'High' ? 'ඉහළ අවදානම' : risk === 'Medium' ? 'මධ්‍යම අවදානම' : 'අඩු අවදානම';
  }
  return `${risk.toUpperCase()} RISK`;
}

export function localizeRiskBadge(risk: string, lang: UiLanguage): string {
  if (lang === 'ta') {
    return risk === 'High' ? 'அதிக ஆபத்து' : risk === 'Medium' ? 'நடுத்தர ஆபத்து' : 'குறைந்த ஆபத்து';
  }
  if (lang === 'si') {
    return risk === 'High' ? 'ඉහළ අවදානම' : risk === 'Medium' ? 'මධ්‍යම අවදානම' : 'අඩු අවදානම';
  }
  return `${risk} Risk`;
}

export function localizeLanguageName(code: string, lang: UiLanguage): string {
  const map: Record<UiLanguage, Record<string, string>> = {
    en: {
      auto: 'Auto-detect',
      en: 'English',
      si: 'Sinhala',
      ta: 'Tamil',
      singlish: 'Singlish',
      tanglish: 'Tanglish',
      mixed: 'Code-Mixed',
    },
    si: {
      auto: 'ස්වයංක්‍රීය හඳුනාගැනීම',
      en: 'ඉංග්‍රීසි',
      si: 'සිංහල',
      ta: 'දෙමළ',
      singlish: 'සිංග්ලිෂ්',
      tanglish: 'ටැන්ග්ලිෂ්',
      mixed: 'මිශ්‍ර භාෂාව',
    },
    ta: {
      auto: 'தானாக கண்டறி',
      en: 'ஆங்கிலம்',
      si: 'சிங்களம்',
      ta: 'தமிழ்',
      singlish: 'சிங்கிலிஷ்',
      tanglish: 'தங்கிலிஷ்',
      mixed: 'கலப்பு மொழி',
    },
  };
  return map[lang][code] || code;
}

export function localizeLanguageOption(code: string, lang: UiLanguage): string {
  const map: Record<UiLanguage, Record<string, string>> = {
    en: {
      auto: 'Automatic language identification',
      en: 'English',
      si: 'Sinhala (සිංහල)',
      ta: 'Tamil (தமிழ்)',
      singlish: 'Singlish (Romanized Sinhala)',
      tanglish: 'Tanglish (Romanized Tamil)',
      mixed: 'Code-mixed message',
    },
    si: {
      auto: 'ස්වයංක්‍රීය භාෂා හඳුනාගැනීම',
      en: 'ඉංග්‍රීසි (English)',
      si: 'සිංහල',
      ta: 'දෙමළ (தமிழ்)',
      singlish: 'සිංග්ලිෂ් (රෝමනයිස් සිංහල)',
      tanglish: 'ටැන්ග්ලිෂ් (රෝමනයිස් දෙමළ)',
      mixed: 'මිශ්‍ර භාෂා පණිවිඩය',
    },
    ta: {
      auto: 'தானியங்கி மொழி கண்டறிதல்',
      en: 'ஆங்கிலம் (English)',
      si: 'சிங்களம் (සිංහල)',
      ta: 'தமிழ்',
      singlish: 'சிங்கிலிஷ் (ஆங்கில எழுத்துச் சிங்களம்)',
      tanglish: 'தங்கிலிஷ் (ஆங்கில எழுத்துத் தமிழ்)',
      mixed: 'கலப்பு மொழிச் செய்தி',
    },
  };
  return map[lang][code] || localizeLanguageName(code, lang);
}

export function localizeChannelOption(channel: string, lang: UiLanguage): string {
  const map: Record<UiLanguage, Record<string, string>> = {
    en: {
      sms: 'SMS text message',
      whatsapp: 'WhatsApp message',
      social: 'Social media post / DM',
      email: 'Email content',
    },
    si: {
      sms: 'SMS කෙටි පණිවිඩය',
      whatsapp: 'WhatsApp පණිවිඩය',
      social: 'සමාජ මාධ්‍ය පණිවිඩය / DM',
      email: 'විද්‍යුත් තැපැල් (Email)',
    },
    ta: {
      sms: 'SMS குறுஞ்செய்தி',
      whatsapp: 'WhatsApp செய்தி',
      social: 'சமூக ஊடகப் பதிவு / DM',
      email: 'மின்னஞ்சல் உள்ளடக்கம்',
    },
  };
  return map[lang][channel] || channel;
}

const CATEGORY_MAP: Record<UiLanguage, Record<string, string>> = {
  en: {
    banking: 'Banking Scam',
    otp: 'OTP Theft Scam',
    prize_lottery: 'Prize & Lottery Scam',
    fake_job: 'Fake Job Recruitment',
    delivery: 'Delivery & Parcel Scam',
    government: 'Government Impersonation',
    online_payment: 'Online Payment Scam',
    investment: 'Investment & Financial Scam',
    legitimate: 'No Scam Category Detected',
  },
  si: {
    banking: 'බැංකු වංචාව',
    otp: 'OTP සොරකම් වංචාව',
    prize_lottery: 'ත්‍යාග හා ලොතරැයි වංචාව',
    fake_job: 'ව්‍යාජ රැකියා වංචාව',
    delivery: 'බෙදාහැරීම් හා පාර්සල් වංචාව',
    government: 'රජයේ ආයතන අනුකරණ වංචාව',
    online_payment: 'මාර්ගගත ගෙවීම් වංචාව',
    investment: 'ආයෝජන හා මූල්‍ය වංචාව',
    legitimate: 'වංචා වර්ගයක් හඳුනා නොගැනිණි',
  },
  ta: {
    banking: 'வங்கி மோசடி',
    otp: 'OTP திருட்டு மோசடி',
    prize_lottery: 'பரிசு & லாட்டரி மோசடி',
    fake_job: 'போலி வேலை ஆட்சேர்ப்பு',
    delivery: 'டெலிவரி & பார்சல் மோசடி',
    government: 'அரசு ஆள்மாறாட்ட மோசடி',
    online_payment: 'ஆன்லைன் கட்டண மோசடி',
    investment: 'முதலீட்டு & நிதி மோசடி',
    legitimate: 'மோசடி வகை எதுவும் கண்டறியப்படவில்லை',
  },
};

const LABEL_TO_SLUG: Record<string, string> = {
  'Banking Scam': 'banking',
  'Banking Scams': 'banking',
  'OTP Theft Scam': 'otp',
  'OTP Scam': 'otp',
  'OTP Scams': 'otp',
  'Prize & Lottery Scam': 'prize_lottery',
  'Prize & Lottery Scams': 'prize_lottery',
  'Fake Job Recruitment': 'fake_job',
  'Delivery & Parcel Scam': 'delivery',
  'Delivery & Parcel Scams': 'delivery',
  'Government Impersonation': 'government',
  'Online Payment Scam': 'online_payment',
  'Online Payment Scams': 'online_payment',
  'Investment & Financial Scam': 'investment',
  'Investment & Financial Scams': 'investment',
  'No Scam Category Detected': 'legitimate',
};

export function localizeCategory(slugOrLabel: string, lang: UiLanguage): string {
  const direct = CATEGORY_MAP[lang][slugOrLabel];
  if (direct) return direct;
  const slug = LABEL_TO_SLUG[slugOrLabel];
  if (slug && CATEGORY_MAP[lang][slug]) return CATEGORY_MAP[lang][slug];
  if (slugOrLabel.startsWith('Brand Impersonation (')) {
    const brand = slugOrLabel.slice('Brand Impersonation ('.length, -1);
    if (lang === 'ta') return `நிறுவன ஆள்மாறாட்டம் (${brand})`;
    if (lang === 'si') return `ආයතන අනුකරණය (${brand})`;
  }
  return slugOrLabel;
}

const RULE_TEXT: Record<UiLanguage, Record<string, { name: string; explanation: string }>> = {
  en: {},
  si: {
    R01: {
      name: 'හදිසි පීඩනය හඳුනාගැනීම',
      explanation: 'සත්‍යාපනය කිරීමට පෙර ඉක්මන් ක්‍රියාමාර්ග ගන්නා ලෙස පීඩනයක් ඇති කරයි.',
    },
    R02: {
      name: 'ත්‍යාග හා ලොතරැයි වංචා',
      explanation: 'ගාස්තු හෝ බැංකු තොරතුරු ලබාගැනීමට අනපේක්ෂිත ත්‍යාග පොරොන්දු දෙයි.',
    },
    R03: {
      name: 'මුදල් ඉල්ලීම්',
      explanation: 'ආපසු ලබාගත නොහැකි පෙරගෙවුම් හෝ මුදල් මාරු කිරීම් ඉල්ලා සිටී.',
    },
    R04: {
      name: 'මුරපද ඉල්ලීම්',
      explanation: 'නිල බැංකු කිසිවිටෙකත් SMS මගින් මුරපද, PIN හෝ CVV ඉල්ලන්නේ නැත.',
    },
    R05: {
      name: 'OTP ඉල්ලීම්',
      explanation: 'බැංකු ගිණුම් හෝ WhatsApp පැහැරගැනීමට OTP කේතය ඉල්ලා සිටී.',
    },
    R06: {
      name: 'සැකසහිත URL රටා',
      explanation: 'තහවුරු නොකළ හෝ කෙටි කළ සබැඳි බොහෝ විට ව්‍යාජ වෙබ් අඩවි වෙත යොමු කරයි.',
    },
    R07: {
      name: 'බැංකු අනුකරණය',
      explanation: 'විශ්වාසය දිනාගැනීමට ශ්‍රී ලංකාවේ බැංකු නාමයන් භාවිතා කරයි.',
    },
    R08: {
      name: 'රජයේ ආයතන අනුකරණය',
      explanation: 'නීතිමය බියක් හෝ සහනාධාර බලාපොරොත්තුවක් ඇති කිරීමට රජයේ ආයතන ලෙස පෙනී සිටී.',
    },
    R09: {
      name: 'ගිණුම් අත්හිටුවීමේ තර්ජන',
      explanation: 'ආරක්ෂක පරීක්ෂාවන් මගහැරීමට බිය ඇති කරමින් ගිණුම වසන බවට තර්ජනය කරයි.',
    },
    R10: {
      name: 'ව්‍යාජ රැකියා දීමනා',
      explanation: 'අධික දෛනික ආදායම් පොරොන්දු දී තැන්පතු මුදල් ඉල්ලන රැකියා වංචා රටාවකි.',
    },
    R11: {
      name: 'බෙදාහැරීම් ගෙවීම් වංචා',
      explanation: 'ව්‍යාජ කුරියර් ගාස්තු මගින් කාඩ්පත් විස්තර සොරාගැනීමට උත්සාහ කරයි.',
    },
    R12: {
      name: 'සැකසහිත ආයෝජන පොරොන්දු',
      explanation: 'කිසිදු නීත්‍යානුකූල ආයෝජනයක් අවදානමකින් තොරව ඉක්මන් දෙගුණ ලාභ සහතික නොකරයි.',
    },
  },
  ta: {
    R01: {
      name: 'அவசர அழுத்தம் கண்டறிதல்',
      explanation: 'செய்தியைச் சரிபார்ப்பதற்கு முன் அவசரமாகச் செயல்பட செயற்கை அழுத்தத்தை உருவாக்குகிறது.',
    },
    R02: {
      name: 'பரிசு & லாட்டரி மோசடிகள்',
      explanation: 'கட்டணம் அல்லது வங்கி விவரங்களைப் பெற எதிர்பாராத பரிசு வாக்குறுதிகளை அளிக்கிறது.',
    },
    R03: {
      name: 'பணக் கோரிக்கைகள்',
      explanation: 'திரும்பப் பெற முடியாத முன்பணம், கட்டணம் அல்லது நேரடிப் பணப் பரிமாற்றத்தைக் கோருகிறது.',
    },
    R04: {
      name: 'கடவுச்சொல் கோரிக்கைகள்',
      explanation: 'அதிகாரப்பூர்வ வங்கிகள் SMS மூலம் கடவுச்சொல், PIN அல்லது CVV ஐ ஒருபோதும் கேட்காது.',
    },
    R05: {
      name: 'OTP கோரிக்கைகள்',
      explanation: 'வங்கி செயலிகள் அல்லது WhatsApp கணக்கைக் கைப்பற்ற OTP குறியீட்டைக் கேட்கிறது.',
    },
    R06: {
      name: 'சந்தேகத்திற்குரிய URL வடிவங்கள்',
      explanation: 'உறுதிப்படுத்தப்படாத அல்லது சுருக்கப்பட்ட இணைப்புகள் போலி உள்நுழைவுப் பக்கங்களுக்கு அழைத்துச் செல்லும்.',
    },
    R07: {
      name: 'வங்கி ஆள்மாறாட்டம்',
      explanation: 'நம்பிக்கையைப் பெற இலங்கையின் பிரபல வங்கிகளின் பெயர்களைப் பயன்படுத்துகிறது.',
    },
    R08: {
      name: 'அரசு ஆள்மாறாட்டம்',
      explanation: 'சட்ட நடவடிக்கை பயம் அல்லது உதவித்தொகை ஆசையை ஏற்படுத்த அரசு அமைப்பு போல் நடிக்கிறது.',
    },
    R09: {
      name: 'கணக்கு முடக்க மிரட்டல்கள்',
      explanation: 'பயத்தை ஏற்படுத்தி சாதாரண பாதுகாப்புச் சரிபார்ப்புகளைத் தவிர்க்க கணக்கை முடக்குவதாக மிரட்டுகிறது.',
    },
    R10: {
      name: 'போலி வேலை வாய்ப்புகள்',
      explanation: 'அதிக தினசரி சம்பளத்தைக் கூறி முன்பணம் கேட்கும் ஆன்லைன் பணி மோசடி வடிவம்.',
    },
    R11: {
      name: 'டெலிவரி கட்டண மோசடிகள்',
      explanation: 'சிறிய மறு-டெலிவரி கட்டணம் என்ற பெயரில் அட்டை விவரங்களைத் திருட முயலுகிறது.',
    },
    R12: {
      name: 'சந்தேக முதலீட்டு வாக்குறுதிகள்',
      explanation: 'எந்தவொரு முறையான முதலீடும் ஆபத்து இன்றி உடனடி இரட்டிப்பு லாபத்தை உறுதியளிக்காது.',
    },
  },
};

export function localizeRule(
  ruleId: string,
  fallbackName: string,
  fallbackExplanation: string,
  lang: UiLanguage,
): { name: string; explanation: string } {
  const entry = RULE_TEXT[lang]?.[ruleId];
  if (entry) return entry;
  return { name: fallbackName, explanation: fallbackExplanation };
}

export function localizeWritingStyle(style: string, lang: UiLanguage): string {
  if (lang === 'en') return style;
  const map: Record<UiLanguage, Record<string, string>> = {
    en: {},
    si: {
      'Empty input': 'හිස් ආදානය',
      'English (Latin script)': 'ඉංග්‍රීසි (ලතින් අක්ෂර)',
      'Native Sinhala script': 'සිංහල අක්ෂර',
      'Native Tamil script': 'දෙමළ අක්ෂර',
      'Romanized Sinhala (Singlish)': 'රෝමනයිස් සිංහල (සිංග්ලිෂ්)',
      'Romanized Tamil (Tanglish)': 'රෝමනයිස් දෙමළ (ටැන්ග්ලිෂ්)',
      'Sinhala + Tamil code-mixed script': 'සිංහල + දෙමළ මිශ්‍ර අක්ෂර',
      'Sinhala + English code-mixed': 'සිංහල + ඉංග්‍රීසි මිශ්‍ර',
      'Tamil + English code-mixed': 'දෙමළ + ඉංග්‍රීසි මිශ්‍ර',
      'Singlish + Tanglish mixed Romanized text': 'සිංග්ලිෂ් + ටැන්ග්ලිෂ් මිශ්‍ර',
      'Singlish + English code-mixed (Romanized)': 'සිංග්ලිෂ් + ඉංග්‍රීසි මිශ්‍ර',
      'Tanglish + English code-mixed (Romanized)': 'ටැන්ග්ලිෂ් + ඉංග්‍රීසි මිශ්‍ර',
    },
    ta: {
      'Empty input': 'காலியான உள்ளீடு',
      'English (Latin script)': 'ஆங்கிலம் (லத்தீன் எழுத்து)',
      'Native Sinhala script': 'சிங்கள எழுத்து',
      'Native Tamil script': 'தமிழ் எழுத்து',
      'Romanized Sinhala (Singlish)': 'ஆங்கில எழுத்துச் சிங்களம் (சிங்கிலிஷ்)',
      'Romanized Tamil (Tanglish)': 'ஆங்கில எழுத்துத் தமிழ் (தங்கிலிஷ்)',
      'Sinhala + Tamil code-mixed script': 'சிங்களம் + தமிழ் கலப்பு எழுத்து',
      'Sinhala + English code-mixed': 'சிங்களம் + ஆங்கிலம் கலப்பு',
      'Tamil + English code-mixed': 'தமிழ் + ஆங்கிலம் கலப்பு',
      'Singlish + Tanglish mixed Romanized text': 'சிங்கிலிஷ் + தங்கிலிஷ் கலப்பு',
      'Singlish + English code-mixed (Romanized)': 'சிங்கிலிஷ் + ஆங்கிலம் கலப்பு',
      'Tanglish + English code-mixed (Romanized)': 'தங்கிலிஷ் + ஆங்கிலம் கலப்பு',
    },
  };
  return map[lang][style] || style;
}

export function localizeEvidenceItem(item: string, lang: UiLanguage): string {
  if (lang === 'en') return item;

  const pctMatch = item.match(/^(Sinhala|Tamil|Latin) script: (\d+)% of alphabetic characters$/);
  if (pctMatch) {
    const [, script, pct] = pctMatch;
    if (lang === 'ta') {
      const s = script === 'Sinhala' ? 'சிங்கள' : script === 'Tamil' ? 'தமிழ்' : 'லத்தீன்';
      return `${s} எழுத்து: மொத்த எழுத்துக்களில் ${pct}%`;
    }
    const s = script === 'Sinhala' ? 'සිංහල' : script === 'Tamil' ? 'දෙමළ' : 'ලතින්';
    return `${s} අක්ෂර: මුළු අක්ෂර වලින් ${pct}%`;
  }

  if (item.startsWith('Singlish markers: ')) {
    const rest = item.slice('Singlish markers: '.length);
    return lang === 'ta' ? `சிங்கிலிஷ் குறியீடுகள்: ${rest}` : `සිංග්ලිෂ් සලකුණු: ${rest}`;
  }
  if (item.startsWith('Tanglish markers: ')) {
    const rest = item.slice('Tanglish markers: '.length);
    return lang === 'ta' ? `தங்கிலிஷ் குறியீடுகள்: ${rest}` : `ටැන්ග්ලිෂ් සලකුණු: ${rest}`;
  }
  if (item === 'Latin characters with standard English vocabulary') {
    return lang === 'ta'
      ? 'சாதாரண ஆங்கிலச் சொற்களுடன் லத்தீன் எழுத்துக்கள்'
      : 'සාමාන්‍ය ඉංග්‍රීසි වචන සහිත ලතින් අක්ෂර';
  }
  return item;
}

export function localizeUrlIndicator(ind: UrlIndicator, lang: UiLanguage): { label: string; detail: string } {
  if (lang === 'en') return { label: ind.label, detail: ind.detail };

  const ta: Record<string, { label: string; detail: string }> = {
    EMPTY: { label: 'URL வழங்கப்படவில்லை', detail: 'ஆய்வு செய்ய ஒரு URL ஐ உள்ளிடவும்.' },
    DANGEROUS_SCHEME: {
      label: 'ஆபத்தான URL திட்டம்',
      detail: 'javascript:, data:, file: போன்ற திட்டங்கள் செய்திகளில் பாதுகாப்பற்றவை.',
    },
    MALFORMED_URL: {
      label: 'தவறான URL வடிவம்',
      detail: 'இதை ஒரு நிலையான HTTP/HTTPS இணைய முகவரியாகப் படிக்க முடியவில்லை.',
    },
    NO_HTTPS: {
      label: 'பாதுகாப்பற்ற HTTP இணைப்பு',
      detail: 'HTTPS க்குப் பதிலாக பாதுகாப்பற்ற HTTP பயன்படுத்தப்பட்டுள்ளது.',
    },
    MISSING_SCHEME: {
      label: 'பாதுகாப்பு முன்னொட்டு இல்லை',
      detail: 'செய்தியில் https:// இல்லாததால் குறியாக்கத்தை உறுதிப்படுத்த முடியவில்லை.',
    },
    IP_HOST: {
      label: 'நேரடி IP முகவரி',
      detail: 'பதிவு செய்யப்பட்ட டொமைன் பெயருக்குப் பதிலாக IP முகவரி பயன்படுத்தப்பட்டுள்ளது.',
    },
    URL_SHORTENER: {
      label: 'சுருக்கப்பட்ட URL சேவை',
      detail: 'இது உண்மையான இணைய முகவரியை மறைக்கும் பொதுவான ஃபிஷிங் தந்திரமாகும்.',
    },
    SUSPICIOUS_TLD: {
      label: 'அதிக அபாய டொமைன் நீட்டிப்பு',
      detail: 'இந்த டொமைன் நீட்டிப்பு குறுகிய கால ஃபிஷிங் மோசடிகளுக்கு அடிக்கடி பயன்படுத்தப்படுகிறது.',
    },
    DEEP_SUBDOMAIN: {
      label: 'சந்தேகமான துணை டொமைன் அமைப்பு',
      detail: 'பல துணை டொமைன்கள் உண்மையான முதன்மை டொமைனை மறைக்கக்கூடும்.',
    },
    LONG_URL: {
      label: 'அசாதாரண நீளமான URL',
      detail: 'நீண்ட URLகள் தவறான டொமைன்களை மறைக்கப் பயன்படுத்தப்படுகின்றன.',
    },
    AT_SYMBOL: {
      label: 'ஏமாற்றும் "@" குறியீடு',
      detail: 'உலாவிகள் "@" க்கு முந்தைய பகுதியைப் புறக்கணிப்பதால் உண்மையான தளம் மறைக்கப்படலாம்.',
    },
    PUNYCODE: {
      label: 'போலி எழுத்து குறியாக்கம் (Punycode)',
      detail: 'xn-- குறியீடு உண்மையான நிறுவனப் பெயரைப் போல் தோற்றமளிக்கப் பயன்படுத்தப்படலாம்.',
    },
    HYPHENATED_DOMAIN: {
      label: 'பல ஹைஃபன்கள் கொண்ட டொமைன்',
      detail: 'அதிகாரப்பூர்வ நிறுவனங்கள் அரிதாகவே பல ஹைஃபன்களைக் கொண்ட டொமைன்களைப் பயன்படுத்துகின்றன.',
    },
    BRAND_IMPERSONATION: {
      label: 'நிறுவன ஆள்மாறாட்ட சாத்தியம்',
      detail: 'அதிகாரப்பூர்வமற்ற டொமைனில் பிரபல நிறுவனப் பெயர் பயன்படுத்தப்பட்டுள்ளது.',
    },
    CREDENTIAL_PATH: {
      label: 'உள்நுழைவு / மோசடி சொற்கள்',
      detail: 'URL பாதையில் OTP, login, verify போன்ற உணர்திறன் சொற்கள் உள்ளன.',
    },
    FAKE_GOV: {
      label: 'போலி அரசு டொமைன் அமைப்பு',
      detail: 'அதிகாரப்பூர்வ .gov.lk க்குப் பதிலாக போலி அரசு முகவரி வடிவம் உள்ளது.',
    },
    NO_STATIC_FLAGS: {
      label: 'பொதுவான நிலையான ஃபிஷிங் அறிகுறிகள் இல்லை',
      detail: 'URL அமைப்பு சாதாரணமாகத் தெரிகிறது; இருப்பினும் புதிய மோசடி தளங்களும் சாதாரணமாக இருக்கலாம்.',
    },
  };

  const si: Record<string, { label: string; detail: string }> = {
    EMPTY: { label: 'URL ලබා දී නැත', detail: 'පරීක්ෂා කිරීමට URL එකක් ඇතුළත් කරන්න.' },
    DANGEROUS_SCHEME: {
      label: 'අනතුරුදායක URL ක්‍රමය',
      detail: 'javascript:, data:, file: වැනි සබැඳි පණිවිඩ තුළ අනාරක්ෂිතයි.',
    },
    MALFORMED_URL: {
      label: 'වැරදි URL ආකෘතිය',
      detail: 'මෙය සම්මත HTTP/HTTPS වෙබ් ලිපිනයක් ලෙස කියවීමට නොහැකි විය.',
    },
    NO_HTTPS: {
      label: 'අනාරක්ෂිත HTTP සම්බන්ධතාව',
      detail: 'HTTPS වෙනුවට අනාරක්ෂිත HTTP භාවිතා කර ඇත.',
    },
    MISSING_SCHEME: {
      label: 'https:// පෙරසිටු නොමැත',
      detail: 'ආරක්ෂිත සංකේතනය තහවුරු කළ නොහැක.',
    },
    IP_HOST: {
      label: 'සෘජු IP ලිපිනය',
      detail: 'ලියාපදිංචි වෙබ් නාමයක් වෙනුවට IP ලිපිනයක් භාවිතා කර ඇත.',
    },
    URL_SHORTENER: {
      label: 'කෙටි කළ URL සේවාව',
      detail: 'මෙය සැබෑ ගමනාන්ත වෙබ් අඩවිය සඟවයි.',
    },
    SUSPICIOUS_TLD: {
      label: 'සැකසහිත වසම් දිගුව',
      detail: 'මෙම වසම් දිගුව වංචනික වෙබ් අඩවි සඳහා බහුලව භාවිතා වේ.',
    },
    DEEP_SUBDOMAIN: {
      label: 'සැකසහිත උප-වසම් ව්‍යුහය',
      detail: 'බොහෝ උප-වසම් සැබෑ මූලික ලිපිනය සැඟවිය හැක.',
    },
    LONG_URL: {
      label: 'අසාමාන්‍ය ලෙස දිගු URL',
      detail: 'දිගු ලිපින බොහෝ විට නොමග යවන වෙබ් නම් සඟවයි.',
    },
    AT_SYMBOL: {
      label: 'රැවටිලිකාර "@" ලකුණ',
      detail: 'බ්‍රව්සරය "@" ට පෙර කොටස නොසලකා හරින බැවින් සැබෑ අඩවිය සැඟවිය හැක.',
    },
    PUNYCODE: {
      label: 'Punycode / සමාන අක්ෂර කේතනය',
      detail: 'නිල ආයතන නාමයන් අනුකරණය කිරීමට xn-- භාවිතා කළ හැක.',
    },
    HYPHENATED_DOMAIN: {
      label: 'හයිෆන් බහුල වෙබ් නාමය',
      detail: 'නිල ආයතන සාමාන්‍යයෙන් බොහෝ හයිෆන් භාවිතා නොකරයි.',
    },
    BRAND_IMPERSONATION: {
      label: 'ආයතන අනුකරණ අවදානම',
      detail: 'නිල නොවන ලිපිනයක ප්‍රසිද්ධ ආයතන නාමයක් භාවිතා කර ඇත.',
    },
    CREDENTIAL_PATH: {
      label: 'සංවේදී ක්‍රියා වචන (login/otp/verify)',
      detail: 'URL මාර්ගයේ මුරපද හෝ OTP වැනි සංවේදී වචන අඩංගු වේ.',
    },
    FAKE_GOV: {
      label: 'ව්‍යාජ රජයේ වෙබ් රටාව',
      detail: 'නිල .gov.lk වෙනුවට ව්‍යාජ රජයේ ලිපින රටාවක් භාවිතා කර ඇත.',
    },
    NO_STATIC_FLAGS: {
      label: 'පොදු ෆිෂින් ලක්ෂණ හමු නොවීය',
      detail: 'URL ව්‍යුහය සාමාන්‍ය බව පෙනේ; නමුත් නව වංචා අඩවිද සාමාන්‍ය ලෙස දිස්විය හැක.',
    },
  };

  const entry = lang === 'ta' ? ta[ind.code] : si[ind.code];
  return entry ?? { label: ind.label, detail: ind.detail };
}

export function localizeExplanation(result: MessageAnalysisResult, lang: UiLanguage): string {
  if (lang === 'en') return result.explanation;

  const langName = localizeLanguageName(result.detectedLanguage, lang);
  const category = localizeCategory(result.scamCategorySlug, lang);

  if (lang === 'ta') {
    if (result.riskCategory === 'High') {
      const names = result.triggeredRules
        .slice(0, 3)
        .map((r) => localizeRule(r.ruleId, r.ruleName, r.explanation, 'ta').name);
      const triggerSummary =
        names.length > 0 ? names.join(', ') : 'அதிக ஆபத்து சொற்றொடர்கள் / இணைப்பு அமைப்பு';
      return `இந்த ${langName} செய்தியில் ${triggerSummary} உள்ளிட்ட பல அதிக ஆபத்து அறிகுறிகள் உள்ளன. இது பயனர்களை உணர்திறன் விவரங்களைப் பகிரவோ பணம் அனுப்பவோ அழுத்தம் கொடுக்கும் இலங்கையின் ${category} முறைகளை ஒத்துள்ளது.`;
    }
    if (result.riskCategory === 'Medium') {
      return `இந்த ${langName} செய்தியில் ${category} தொடர்பான சில சந்தேக அறிகுறிகள் உள்ளன, ஆனால் ஆதாரங்கள் கலவையாக உள்ளன. எச்சரிக்கையாக இருந்து, அதிகாரப்பூர்வ வழியில் அனுப்பியவரை உறுதிப்படுத்தவும்.`;
    }
    return result.benignSignals.length > 0
      ? 'இந்தச் செய்தியில் OTP அல்லது கடவுச்சொல்லைப் பகிர வேண்டாம் என எச்சரிக்கும் பாதுகாப்பு விழிப்புணர்வு மொழி உள்ளது. வலுவான மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை.'
      : `இந்த ${langName} செய்தியில் வலுவான ஃபிஷிங் அல்லது மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை. இருப்பினும் தெரியாத அனுப்புநர் உண்மையானவர் என்பதைத் தானியங்கி ஆய்வு 100% உறுதிப்படுத்த முடியாது.`;
  }

  // Sinhala
  if (result.riskCategory === 'High') {
    const names = result.triggeredRules
      .slice(0, 3)
      .map((r) => localizeRule(r.ruleId, r.ruleName, r.explanation, 'si').name);
    const triggerSummary =
      names.length > 0 ? names.join(', ') : 'ඉහළ අවදානම් වචන හෝ සබැඳි ව්‍යුහය';
    return `මෙම ${langName} පණිවිඩයේ ${triggerSummary} ඇතුළු ඉහළ අවදානම් ලක්ෂණ කිහිපයක් හමු විය. මෙය පුද්ගලික තොරතුරු ලබාගැනීමට හෝ මුදල් යැවීමට බලකරන ශ්‍රී ලාංකික ${category} රටාවන්ට සමාන වේ.`;
  }
  if (result.riskCategory === 'Medium') {
    return `මෙම ${langName} පණිවිඩයේ ${category} සම්බන්ධ සැකසහිත සංඥා කිහිපයක් ඇතත් සාක්ෂි මිශ්‍රය. ප්‍රවේශම් වී නිල මාර්ගයක් හරහා තහවුරු කරගන්න.`;
  }
  return result.benignSignals.length > 0
    ? 'මෙම පණිවිඩයේ OTP හෝ මුරපදය බෙදා නොගන්නා ලෙස අවවාද කරන ආරක්ෂක දැනුවත් කිරීම් ඇතුළත් වේ. ප්‍රබල වංචා ලක්ෂණ හමු නොවීය.'
    : `මෙම ${langName} පණිවිඩයේ ප්‍රබල ෆිෂින් හෝ වංචා රටා හමු නොවීය. එහෙත් ස්වයංක්‍රීය විශ්ලේෂණයකට නොදන්නා යවන්නෙකු නීත්‍යානුකූල බව 100% සහතික කළ නොහැක.`;
}

export function localizeReasons(result: MessageAnalysisResult, lang: UiLanguage): string[] {
  if (lang === 'en') return result.reasons;

  const list: string[] = [];
  for (const mr of result.triggeredRules) {
    const loc = localizeRule(mr.ruleId, mr.ruleName, mr.explanation, lang);
    list.push(`${loc.name} (${mr.ruleId}): ${loc.explanation}`);
  }
  for (const url of result.urlAnalyses) {
    if (url.riskScore >= 30) {
      const firstInd = url.indicators[0]
        ? localizeUrlIndicator(url.indicators[0], lang).label
        : lang === 'ta'
          ? 'சந்தேக இணைப்பு அமைப்பு'
          : 'සැකසහිත සබැඳි ව්‍යුහය';
      list.push(
        lang === 'ta'
          ? `இணைக்கப்பட்ட URL ஆபத்து (${url.normalizedHost}): ${firstInd}.`
          : `අඩංගු URL අවදානම (${url.normalizedHost}): ${firstInd}.`,
      );
    }
  }
  if (result.mlPrediction.probabilityScam >= 0.65 && result.triggeredRules.length === 0) {
    const pct = Math.round(result.mlPrediction.probabilityScam * 100);
    list.push(
      lang === 'ta'
        ? `உரை ஒற்றுமை மாதிரி, தெரிந்த மோசடி உதாரணங்களுடன் புள்ளிவிவர ரீதியாக நெருக்கமான சொற்றொடர்களைக் கண்டறிந்துள்ளது (${pct}% நிகழ்தகவு).`
        : `පෙළ සමානතා ආකෘතිය හඳුනාගත් වංචා උදාහරණවලට සංඛ්‍යානමය වශයෙන් සමාන වාක්‍ය ඛණ්ඩ හඳුනාගෙන ඇත (${pct}% සම්භාවිතාව).`,
    );
  }
  if (result.benignSignals.length > 0) {
    list.push(
      lang === 'ta'
        ? 'OTP அல்லது கடவுச்சொல்லைப் பகிர வேண்டாம் என எச்சரிக்கும் பாதுகாப்பு சொற்கள் கண்டறியப்பட்டதால் தவறான எச்சரிக்கை அபாயம் குறைக்கப்பட்டது.'
        : 'OTP හෝ මුරපද බෙදා නොගන්නා ලෙස අවවාද කරන ආරක්ෂක වචන හඳුනාගැනීම නිසා අවදානම් ලකුණු අඩු කරන ලදී.',
    );
  }
  if (list.length === 0) {
    list.push(
      lang === 'ta'
        ? 'வலுவான அவசர அழுத்தம், கடவுச்சொல் கோரிக்கை, பரிசு ஆசை அல்லது சந்தேக URL வடிவங்கள் எதுவும் கண்டறியப்படவில்லை.'
        : 'ප්‍රබල හදිසි පීඩනයක්, මුරපද ඉල්ලීමක්, ත්‍යාග ආකර්ෂණයක් හෝ සැකසහිත URL රටාවක් හමු නොවීය.',
    );
  }
  return list;
}

export function localizeEngineNote(engineMode: string, lang: UiLanguage): string {
  if (lang === 'ta') {
    return engineMode === 'hybrid_local_tfidf_rules'
      ? 'கலப்பின இயந்திரத்தால் ஆய்வு செய்யப்பட்டது: ஆவணப்படுத்தப்பட்ட விதி இயந்திரம் (R01–R12) + இலங்கை பன்மொழி தரவுத்தொகுப்பில் பயிற்சியளிக்கப்பட்ட TF-IDF Logistic Regression.'
      : 'விதி-அடிப்படையிலான முதற்கட்ட இயந்திரத்தால் (R01–R12) ஆய்வு செய்யப்பட்டது.';
  }
  if (lang === 'si') {
    return engineMode === 'hybrid_local_tfidf_rules'
      ? 'දෙමුහුන් එන්ජිම මගින් විශ්ලේෂණය කරන ලදී: ලේඛනගත නීති එන්ජිම (R01–R12) + ශ්‍රී ලාංකික බහුභාෂා දත්ත මත පුහුණු කළ TF-IDF Logistic Regression.'
      : 'නීති-පාදක මූලික එන්ජිම මගින් (R01–R12) විශ්ලේෂණය කරන ලදී.';
  }
  return engineMode === 'hybrid_local_tfidf_rules'
    ? 'Analyzed by in-process Hybrid Engine: Documented Rule Engine (R01–R12) + TF-IDF Logistic Regression trained on the illustrative Sri Lankan multilingual corpus.'
    : 'Analyzed by Rule-Based Preliminary Engine (R01–R12).';
}

export function localizeDisclaimer(lang: UiLanguage): string {
  if (lang === 'ta') {
    return 'தானியங்கி ஆபத்து மதிப்பீடுகள் 100% உத்தரவாதமான பாதுகாப்பு தீர்ப்புகள் அல்ல. நிதி அல்லது கணக்கு தொடர்பான கோரிக்கைகளை எப்போதும் அதிகாரப்பூர்வ வழிகளில் சரிபார்க்கவும்.';
  }
  if (lang === 'si') {
    return 'ස්වයංක්‍රීය අවදානම් ඇස්තමේන්තු 100% සහතික කළ ආරක්ෂක තීන්දු නොවේ. මූල්‍ය හෝ ගිණුම් ඉල්ලීම් සැමවිටම නිල මාර්ග හරහා තහවුරු කරගන්න.';
  }
  return 'Automated risk estimates are not guaranteed security verdicts. Never rely solely on an automated score—always verify financial or account requests using official channels.';
}

export function localizeThreatIntel(
  intel: ThreatIntelResult,
  lang: UiLanguage,
): { statusLabel: string; message: string; limitations: string[] } {
  if (lang === 'en') {
    const statusLabel =
      intel.status === 'unsafe'
        ? 'Known Unsafe Match'
        : intel.status === 'no_match'
          ? 'No Match Found'
          : 'Service Unavailable';
    return { statusLabel, message: intel.message, limitations: intel.limitations };
  }
  if (lang === 'ta') {
    const statusLabel =
      intel.status === 'unsafe'
        ? 'ஆபத்தான தளம் எனப் பட்டியலிடப்பட்டுள்ளது'
        : intel.status === 'no_match'
          ? 'எந்த அச்சுறுத்தலும் கிடைக்கவில்லை'
          : 'சேவை இப்போது கிடைக்கவில்லை';
    const message =
      intel.status === 'unsafe'
        ? 'Google Safe Browsing இந்த முகவரியை ஃபிஷிங் அல்லது ஆபத்தான தளமாகக் குறிக்கிறது.'
        : intel.status === 'no_match'
          ? 'தற்போது Google Safe Browsing பட்டியலில் இந்த URL இல்லை; இருப்பினும் புதிய தளங்கள் இன்னும் பட்டியலிடப்படாமல் இருக்கலாம்.'
          : 'Google Safe Browsing API விசை இந்தச் சூழலில் கட்டமைக்கப்படவில்லை. நிலையான URL கட்டமைப்பு ஆய்வு மட்டும் வழங்கப்பட்டுள்ளது.';
    return {
      statusLabel,
      message,
      limitations: [
        'மிகப் புதிய ஃபிஷிங் தளங்கள் இன்னும் பட்டியலிடப்படாமல் இருக்கலாம்.',
        'அச்சுறுத்தல் தரவுத்தளத்தில் இல்லாததால் ஒரு தளம் 100% பாதுகாப்பானது என அர்த்தமல்ல.',
      ],
    };
  }
  const statusLabel =
    intel.status === 'unsafe'
      ? 'අනාරක්ෂිත අඩවියක් ලෙස හඳුනාගැනිණි'
      : intel.status === 'no_match'
        ? 'ගැළපෙන තර්ජන වාර්තා නොමැත'
        : 'සේවාව දැනට ලබාගත නොහැක';
  const message =
    intel.status === 'unsafe'
      ? 'Google Safe Browsing මෙම ලිපිනය අනාරක්ෂිත හෝ ෆිෂින් අඩවියක් ලෙස සලකුණු කර ඇත.'
      : intel.status === 'no_match'
        ? 'දැනට Google Safe Browsing ලැයිස්තුවේ නැත; නමුත් අලුතින් සෑදූ අඩවි තවම ලැයිස්තුගත වී නොතිබිය හැක.'
        : 'Google Safe Browsing API යතුර මෙම පද්ධතියේ සකසා නොමැත. ස්ථිතික URL ව්‍යුහ විශ්ලේෂණය පමණක් පෙන්වා ඇත.';
  return {
    statusLabel,
    message,
    limitations: [
      'අලුතින් සෑදූ ෆිෂින් වෙබ් අඩවි තවම ලැයිස්තුගත වී නොතිබිය හැක.',
      'ලැයිස්තුවේ නොමැති වීමෙන් වෙබ් අඩවිය 100% ආරක්ෂිත බව සහතික නොවේ.',
    ],
  };
}

export function localizeSeverity(severity: string, lang: UiLanguage): string {
  const s = severity.toLowerCase();
  if (lang === 'ta') {
    if (s === 'high') return 'அதிகம்';
    if (s === 'medium') return 'நடுத்தரம்';
    return 'குறைவு';
  }
  if (lang === 'si') {
    if (s === 'high') return 'ඉහළ';
    if (s === 'medium') return 'මධ්‍යම';
    return 'අඩු';
  }
  return severity;
}

export function localizeSampleLabel(sampleId: string, fallback: string, lang: UiLanguage): string {
  const map: Record<UiLanguage, Record<string, string>> = {
    en: {},
    si: {
      'singlish-otp': 'සිංග්ලිෂ් OTP වංචාව',
      'sinhala-prize': 'සිංහල ත්‍යාග වංචාව',
      'tamil-bank': 'දෙමළ බැංකු තර්ජනය',
      'tanglish-otp': 'ටැන්ග්ලිෂ් බැංකු ඇඟවීම',
      'mixed-alert': 'මිශ්‍ර භාෂා වංචාව',
      'en-benign': 'ආරක්ෂිත දැනුවත් කිරීම',
    },
    ta: {
      'singlish-otp': 'சிங்கிலிஷ் OTP மோசடி',
      'sinhala-prize': 'சிங்கள பரிசு மோசடி',
      'tamil-bank': 'தமிழ் வங்கி மிரட்டல்',
      'tanglish-otp': 'தங்கிலிஷ் வங்கி எச்சரிக்கை',
      'mixed-alert': 'கலப்பு மொழி மோசடி',
      'en-benign': 'பாதுகாப்பு அறிவிப்பு',
    },
  };
  return map[lang][sampleId] || fallback;
}

export function localizeDataSource(isDemo: boolean, lang: UiLanguage): string {
  if (lang === 'ta') return isDemo ? 'மாதிரி அடிப்படைத் தரவு' : 'நேரடி ஸ்கேன்';
  if (lang === 'si') return isDemo ? 'නිදර්ශන මූලික දත්ත' : 'සජීවී පරීක්ෂාව';
  return isDemo ? 'Demo baseline' : 'Live scan';
}

