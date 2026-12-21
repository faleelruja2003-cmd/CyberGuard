import type { RiskCategory, UrlAnalysisResult, UrlIndicator } from './types.ts';

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly',
  'shorturl.at', 'ow.ly', 'goo.gl', 'tiny.cc', 'buff.ly', 'rebrand.ly',
]);

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'tk', 'ml', 'ga', 'cf', 'gq', 'zip', 'mov',
  'support', 'live', 'vip', 'shop', 'buzz', 'icu', 'cam', 'work', 'rest',
]);

const SRI_LANKAN_BRANDS: Array<{ name: string; keywords: string[]; officialDomains: string[] }> = [
  { name: 'Bank of Ceylon (BOC)', keywords: ['boc', 'bankofceylon'], officialDomains: ['boc.lk', 'online.boc.lk'] },
  { name: 'Commercial Bank', keywords: ['combank', 'commercialbank'], officialDomains: ['combank.lk', 'combankdigital.com'] },
  { name: 'Sampath Bank', keywords: ['sampath', 'vishwa'], officialDomains: ['sampath.lk', 'sampathvishwa.com'] },
  { name: 'Hatton National Bank (HNB)', keywords: ['hnb', 'hattonnational'], officialDomains: ['hnb.net', 'hnb.lk'] },
  { name: "People's Bank", keywords: ['peoplesbank', 'peopleswave'], officialDomains: ['peoplesbank.lk'] },
  { name: 'NSB', keywords: ['nsbbank', 'nsb-'], officialDomains: ['nsb.lk'] },
  { name: 'Dialog / eZ Cash', keywords: ['dialog', 'ezcash'], officialDomains: ['dialog.lk', 'ezcash.lk'] },
  { name: 'Sri Lanka Post', keywords: ['slpost', 'srilankapost'], officialDomains: ['slpost.gov.lk'] },
  { name: 'Aswesuma / Welfare', keywords: ['aswesuma', 'samurdhi'], officialDomains: ['gov.lk'] },
  { name: 'WhatsApp', keywords: ['whatsapp'], officialDomains: ['whatsapp.com', 'wa.me'] },
];

function isIpAddress(host: string): boolean {
  const ipv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
  if (ipv4.test(host)) {
    return host.split('.').every((octet) => {
      const n = Number(octet);
      return n >= 0 && n <= 255;
    });
  }
  return host.startsWith('[') && host.endsWith(']') && host.includes(':');
}

function normalizeCandidateUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

/**
 * Pure static URL phishing analyzer.
 * IMPORTANT: Never fetches, resolves, or visits user-supplied URLs.
 */
export function analyzeUrlStatic(rawUrl: string): UrlAnalysisResult {
  const checkedAt = new Date().toISOString();
  const originalUrl = rawUrl.trim();
  const indicators: UrlIndicator[] = [];

  if (!originalUrl) {
    return {
      originalUrl,
      normalizedHost: '',
      isValidFormat: false,
      usesHttps: false,
      urlLength: 0,
      subdomainDepth: 0,
      hasIpHost: false,
      isShortener: false,
      hasSuspiciousTld: false,
      hasUnusualChars: false,
      impersonatedBrand: null,
      riskScore: 0,
      riskCategory: 'Low',
      indicators: [{ code: 'EMPTY', label: 'No URL provided', severity: 'Low', detail: 'Enter a URL to inspect.', scoreImpact: 0 }],
      checkedAt,
    };
  }

  // Block dangerous script/data schemes immediately
  if (/^(?:javascript|data|vbscript|file):/i.test(originalUrl)) {
    return {
      originalUrl,
      normalizedHost: 'blocked-scheme',
      isValidFormat: false,
      usesHttps: false,
      urlLength: originalUrl.length,
      subdomainDepth: 0,
      hasIpHost: false,
      isShortener: false,
      hasSuspiciousTld: false,
      hasUnusualChars: true,
      impersonatedBrand: null,
      riskScore: 95,
      riskCategory: 'High',
      indicators: [
        {
          code: 'DANGEROUS_SCHEME',
          label: 'Potentially executable URL scheme',
          severity: 'High',
          detail: 'Schemes such as javascript:, data:, or file: are unsafe in messages.',
          scoreImpact: 95,
        },
      ],
      checkedAt,
    };
  }

  let parsed: URL;
  const explicitlyHttp = /^http:\/\//i.test(originalUrl);
  const explicitlyHttps = /^https:\/\//i.test(originalUrl);

  try {
    parsed = new URL(normalizeCandidateUrl(originalUrl));
  } catch {
    return {
      originalUrl,
      normalizedHost: '',
      isValidFormat: false,
      usesHttps: false,
      urlLength: originalUrl.length,
      subdomainDepth: 0,
      hasIpHost: false,
      isShortener: false,
      hasSuspiciousTld: false,
      hasUnusualChars: true,
      impersonatedBrand: null,
      riskScore: 45,
      riskCategory: 'Medium',
      indicators: [
        {
          code: 'MALFORMED_URL',
          label: 'Malformed URL format',
          severity: 'Medium',
          detail: 'The text could not be parsed cleanly as a standard HTTP/HTTPS web address.',
          scoreImpact: 45,
        },
      ],
      checkedAt,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const fullLower = originalUrl.toLowerCase();
  const usesHttps = explicitlyHttps || (!explicitlyHttp && parsed.protocol === 'https:');
  const urlLength = originalUrl.length;
  const parts = host.split('.').filter(Boolean);
  const tld = parts.length > 1 ? parts[parts.length - 1] : '';
  const subdomainDepth = isIpAddress(host) ? 0 : Math.max(0, parts.length - 2);
  const hasIpHost = isIpAddress(host);
  const isShortener = URL_SHORTENERS.has(host) || URL_SHORTENERS.has(host.replace(/^www\./, ''));
  const hasSuspiciousTld = SUSPICIOUS_TLDS.has(tld);
  const hasUnusualChars =
    originalUrl.includes('@') ||
    host.includes('xn--') ||
    /%[0-9a-f]{2}/i.test(host) ||
    (host.match(/-/g)?.length ?? 0) >= 3;

  let score = 0;

  if (!usesHttps && explicitlyHttp) {
    score += 18;
    indicators.push({
      code: 'NO_HTTPS',
      label: 'Insecure HTTP connection',
      severity: 'Medium',
      detail: 'Uses unencrypted HTTP instead of HTTPS. Legitimate banks and portals enforce HTTPS.',
      scoreImpact: 18,
    });
  } else if (!explicitlyHttp && !explicitlyHttps) {
    score += 8;
    indicators.push({
      code: 'MISSING_SCHEME',
      label: 'Missing protocol scheme',
      severity: 'Low',
      detail: 'No https:// prefix was shown in the message, making encryption unverified.',
      scoreImpact: 8,
    });
  }

  if (hasIpHost) {
    score += 36;
    indicators.push({
      code: 'IP_HOST',
      label: 'Direct IP-address host',
      severity: 'High',
      detail: `Uses a raw IP address (${host}) instead of a registered domain name.`,
      scoreImpact: 36,
    });
  }

  if (isShortener) {
    score += 22;
    indicators.push({
      code: 'URL_SHORTENER',
      label: 'URL shortening service',
      severity: 'Medium',
      detail: `${host} masks the real destination website, a common tactic in SMS phishing.`,
      scoreImpact: 22,
    });
  }

  if (hasSuspiciousTld) {
    score += 24;
    indicators.push({
      code: 'SUSPICIOUS_TLD',
      label: `High-abuse top-level domain (.${tld})`,
      severity: 'High',
      detail: `The .${tld} domain extension is frequently registered for short-lived phishing campaigns.`,
      scoreImpact: 24,
    });
  }

  if (subdomainDepth >= 2) {
    const impact = subdomainDepth >= 3 ? 22 : 14;
    score += impact;
    indicators.push({
      code: 'DEEP_SUBDOMAIN',
      label: 'Suspicious subdomain nesting',
      severity: subdomainDepth >= 3 ? 'High' : 'Medium',
      detail: `Contains ${subdomainDepth} subdomain levels (${host}), which can obscure the actual root domain.`,
      scoreImpact: impact,
    });
  }

  if (urlLength >= 75) {
    const impact = urlLength >= 110 ? 18 : 10;
    score += impact;
    indicators.push({
      code: 'LONG_URL',
      label: 'Unusually long URL',
      severity: urlLength >= 110 ? 'Medium' : 'Low',
      detail: `Length is ${urlLength} characters. Long URLs often hide misleading domains or tracking tokens.`,
      scoreImpact: impact,
    });
  }

  if (originalUrl.includes('@')) {
    score += 32;
    indicators.push({
      code: 'AT_SYMBOL',
      label: 'Deceptive "@" authority separator',
      severity: 'High',
      detail: 'Browsers ignore text before "@" in URLs, allowing attackers to disguise the real host.',
      scoreImpact: 32,
    });
  }

  if (host.includes('xn--')) {
    score += 28;
    indicators.push({
      code: 'PUNYCODE',
      label: 'Punycode / lookalike character encoding',
      severity: 'High',
      detail: 'Encoded domain (xn--) may imitate a legitimate brand using lookalike Unicode letters.',
      scoreImpact: 28,
    });
  }

  if ((host.match(/-/g)?.length ?? 0) >= 2 && !hasIpHost) {
    score += 12;
    indicators.push({
      code: 'HYPHENATED_DOMAIN',
      label: 'Multiple hyphens in domain name',
      severity: 'Low',
      detail: 'Legitimate institutions rarely use heavily hyphenated domains like bank-verify-portal.',
      scoreImpact: 12,
    });
  }

  // Check brand impersonation against official Sri Lankan domains
  let impersonatedBrand: string | null = null;
  for (const brand of SRI_LANKAN_BRANDS) {
    const isOfficial = brand.officialDomains.some(
      (official) => host === official || host.endsWith(`.${official}`),
    );
    if (isOfficial) continue;
    const matchesKeyword = brand.keywords.some((kw) => host.includes(kw) || parsed.pathname.toLowerCase().includes(kw));
    if (matchesKeyword) {
      impersonatedBrand = brand.name;
      score += 32;
      indicators.push({
        code: 'BRAND_IMPERSONATION',
        label: `Possible ${brand.name} impersonation`,
        severity: 'High',
        detail: `References "${brand.name}" on an unofficial host (${host}). Verify directly via official domains.`,
        scoreImpact: 32,
      });
      break;
    }
  }

  // Sensitive lure words in path/query
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const lureWords = ['otp', 'verify', 'login', 'signin', 'password', 'kyc', 'unlock', 'claim', 'prize', 'refund'];
  const matchedLures = lureWords.filter((w) => pathAndQuery.includes(w));
  if (matchedLures.length > 0 && score >= 10) {
    score += 14;
    indicators.push({
      code: 'CREDENTIAL_PATH',
      label: 'Credential or lure keywords in URL path',
      severity: 'Medium',
      detail: `Path or query contains sensitive action terms: ${matchedLures.slice(0, 4).join(', ')}.`,
      scoreImpact: 14,
    });
  }

  // Extra caution for non-.lk / non-official paths claiming .gov.lk style trust
  if (fullLower.includes('gov-lk') || fullLower.includes('gov.lk.')) {
    score += 28;
    indicators.push({
      code: 'FAKE_GOV',
      label: 'Deceptive government domain pattern',
      severity: 'High',
      detail: 'Uses "gov-lk" or fake subdomain placement instead of an official .gov.lk domain.',
      scoreImpact: 28,
    });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const riskCategory: RiskCategory = score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low';

  if (indicators.length === 0) {
    indicators.push({
      code: 'NO_STATIC_FLAGS',
      label: 'No common static phishing patterns detected',
      severity: 'Low',
      detail: 'The URL structure looks standard, but newly registered phishing domains can still appear normal.',
      scoreImpact: 0,
    });
  }

  return {
    originalUrl,
    normalizedHost: host,
    isValidFormat: true,
    usesHttps,
    urlLength,
    subdomainDepth,
    hasIpHost,
    isShortener,
    hasSuspiciousTld,
    hasUnusualChars,
    impersonatedBrand,
    riskScore: score,
    riskCategory,
    indicators,
    checkedAt,
  };
}
