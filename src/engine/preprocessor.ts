export interface PreprocessedText {
  original: string;
  normalized: string;
  extractedUrls: string[];
  tokens: string[];
  charNgrams: string[];
}

const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/gi;
const BARE_DOMAIN_REGEX = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:xyz|top|click|tk|ml|ga|cf|zip|mov|support|online|info|shop|site|link|club|live|vip|lk|com|net|org)(?:\/[^\s<>"]*)?\b/gi;

export function extractUrlsFromText(text: string): string[] {
  const found = new Set<string>();
  const matches = text.match(URL_REGEX) ?? [];
  for (const m of matches) {
    found.add(m.replace(/[.,;!?)]+$/, ''));
  }
  const bareMatches = text.match(BARE_DOMAIN_REGEX) ?? [];
  for (const m of bareMatches) {
    const cleaned = m.replace(/[.,;!?)]+$/, '');
    // Avoid duplicating substrings already matched with http/www
    if (!Array.from(found).some((existing) => existing.includes(cleaned))) {
      // Skip common innocent email domains when preceded by @
      const idx = text.indexOf(cleaned);
      if (idx > 0 && text[idx - 1] === '@') continue;
      found.add(cleaned);
    }
  }
  return Array.from(found).slice(0, 10);
}

/**
 * Normalizes obfuscated Latin tokens while preserving native Sinhala & Tamil Unicode scripts.
 */
export function normalizeText(raw: string): string {
  // Normalize Unicode NFC and keep Sinhala/Tamil joiners sane
  let text = raw.normalize('NFC').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim();

  // Extract URLs placeholder before punctuation stripping
  text = text.replace(URL_REGEX, ' _url_ ');

  // Normalize common currency and phone patterns
  text = text.replace(/(?:rs\.?|lkr|රු\.?|ரூ\.?)\s*\d[\d,.]*(?:\s*(?:k|m|lakhs?|million|ලක්ෂ|லட்சம்))?/gi, ' _amount_ ');
  text = text.replace(/(?:\+?94|0)[\s-]?7\d[\s-]?\d{3}[\s-]?\d{4}/g, ' _phone_ ');

  // Undo common leetspeak obfuscations inside Latin words
  const obfuscationMap: Array<[RegExp, string]> = [
    [/\b0tp\b/gi, 'otp'],
    [/\b0\.t\.p\b/gi, 'otp'],
    [/\bo\.t\.p\b/gi, 'otp'],
    [/\bp@ssw0rd\b|\bpassw0rd\b|\bpw\b/gi, 'password'],
    [/\bb@nk\b/gi, 'bank'],
    [/\bv3rify\b|\bver1fy\b/gi, 'verify'],
    [/\b1ogin\b|\bl0gin\b/gi, 'login'],
    [/\bfr33\b/gi, 'free'],
    [/\bpr1ze\b/gi, 'prize'],
  ];
  for (const [re, replacement] of obfuscationMap) {
    text = text.replace(re, replacement);
  }

  // Collapse elongated Latin characters ("urgennnnt" -> "urgent")
  text = text.replace(/([a-zA-Z])\1{2,}/g, '$1$1');

  // Lowercase Latin letters (Sinhala & Tamil scripts remain untouched)
  text = text.toLowerCase();

  // Strip standalone noise punctuation while keeping Sinhala (0D80-0DFF), Tamil (0B80-0BFF), Latin, digits, underscores
  text = text.replace(/[^\u0d80-\u0dff\u0b80-\u0bff\u200da-z0-9_\s]/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

export function tokenizeForMl(normalized: string): string[] {
  const words = normalized
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

  // Add word bigrams for phrase context (e.g., "share otp", "account suspended")
  const features: string[] = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    features.push(`${words[i]}_${words[i + 1]}`);
  }
  return features;
}

export function extractCharNgrams(normalized: string, minN = 3, maxN = 4): string[] {
  const compact = normalized.replace(/\s+/g, ' ').slice(0, 260);
  const ngrams: string[] = [];
  const tokens = compact.split(' ').filter((t) => t.length >= 3 && !t.startsWith('_'));
  for (const tok of tokens.slice(0, 35)) {
    const padded = `<${tok}>`;
    for (let n = minN; n <= maxN; n++) {
      if (padded.length < n) continue;
      for (let i = 0; i <= padded.length - n; i++) {
        ngrams.push(`c:${padded.slice(i, i + n)}`);
      }
    }
  }
  return ngrams;
}

export function preprocessMessage(raw: string): PreprocessedText {
  const extractedUrls = extractUrlsFromText(raw);
  const normalized = normalizeText(raw);
  const tokens = tokenizeForMl(normalized);
  const charNgrams = extractCharNgrams(normalized);
  return {
    original: raw,
    normalized,
    extractedUrls,
    tokens,
    charNgrams,
  };
}

/**
 * Redacts potential sensitive personal info (OTPs, 10-16 digit card/account numbers, emails, phone numbers)
 * before saving previews to scan_history or scam_reports.
 */
export function anonymizeMessage(raw: string): string {
  let redacted = raw.trim();
  // Redact email addresses
  redacted = redacted.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
  // Redact card / bank account numbers (10-19 digits with optional spaces/dashes)
  redacted = redacted.replace(/\b(?:\d[ -]*?){10,19}\b/g, '[ACCOUNT_OR_CARD]');
  // Redact Sri Lankan phone numbers
  redacted = redacted.replace(/(?:\+?94|0)[\s-]?7\d[\s-]?\d{3}[\s-]?\d{4}/g, '[PHONE]');
  // Redact Sri Lankan NIC numbers
  redacted = redacted.replace(/\b(?:\d{9}[vVxX]|\d{12})\b/g, '[NIC]');
  // Redact standalone 4-8 digit OTP-like numbers when near otp/pin/code keywords
  redacted = redacted.replace(
    /\b(otp|pin|code|password|රහස්‍ය|குறியீடு)\s*[:=-]?\s*(\d{4,8})\b/gi,
    '$1 [REDACTED]',
  );
  // Also redact standalone 6-digit sequences
  redacted = redacted.replace(/\b\d{6}\b/g, '[CODE]');
  return redacted.slice(0, 600);
}
