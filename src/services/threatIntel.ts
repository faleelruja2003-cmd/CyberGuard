import type { ThreatIntelResult } from '../engine/types.ts';

const LIMITATIONS: string[] = [
  'Newly created phishing domains may not yet appear in external threat databases.',
  'An unknown or no-match result does not guarantee that a URL is safe.',
  'External reputation services may have incomplete regional coverage in Sri Lanka.',
  'Threat intelligence does not verify the truthfulness of message text or sender identity.',
];

/**
 * Separate Threat Intelligence service layer using Google Safe Browsing Lookup API v4.
 * Never fabricates reputation matches; distinguishes clearly between unsafe, no_match, and unavailable.
 */
export async function checkGoogleSafeBrowsing(targetUrl: string): Promise<ThreatIntelResult> {
  const checkedAt = new Date().toISOString();
  const apiKey = process.env['GOOGLE_SAFE_BROWSING_API_KEY']?.trim();

  // Basic scheme validation before making any API call
  let normalizedUrl = targetUrl.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `http://${normalizedUrl}`;
  }
  try {
    const parsed = new URL(normalizedUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        provider: 'Google Safe Browsing v4',
        status: 'unavailable',
        threatTypes: [],
        message: 'Only HTTP/HTTPS URLs are eligible for Safe Browsing reputation lookups.',
        checkedAt,
        limitations: LIMITATIONS,
      };
    }
  } catch {
    return {
      provider: 'Google Safe Browsing v4',
      status: 'unavailable',
      threatTypes: [],
      message: 'Malformed URL could not be submitted to threat intelligence.',
      checkedAt,
      limitations: LIMITATIONS,
    };
  }

  if (!apiKey) {
    return {
      provider: 'Google Safe Browsing v4',
      status: 'unavailable',
      threatTypes: [],
      message:
        'External threat-intelligence lookup is unavailable because GOOGLE_SAFE_BROWSING_API_KEY is not configured on the server. Static structural URL analysis was completed locally.',
      checkedAt,
      limitations: LIMITATIONS,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        client: {
          clientId: 'cyberguard-lk-research',
          clientVersion: '1.0.0',
        },
        threatInfo: {
          threatTypes: [
            'MALWARE',
            'SOCIAL_ENGINEERING',
            'UNWANTED_SOFTWARE',
            'POTENTIALLY_HARMFUL_APPLICATION',
          ],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url: normalizedUrl }],
        },
      }),
    });

    if (!response.ok) {
      return {
        provider: 'Google Safe Browsing v4',
        status: 'unavailable',
        threatTypes: [],
        message: `Safe Browsing API returned HTTP ${response.status}. Rely on static URL indicators and manual verification.`,
        checkedAt,
        limitations: LIMITATIONS,
      };
    }

    const data = (await response.json()) as {
      matches?: Array<{ threatType?: string }>;
    };
    const matches = data.matches ?? [];
    if (matches.length > 0) {
      const threatTypes = Array.from(
        new Set(matches.map((m) => m.threatType || 'UNKNOWN_THREAT')),
      );
      return {
        provider: 'Google Safe Browsing v4',
        status: 'unsafe',
        threatTypes,
        message: `Known unsafe URL matched by Google Safe Browsing: ${threatTypes.join(', ')}. Do not open this link.`,
        checkedAt,
        limitations: LIMITATIONS,
      };
    }

    return {
      provider: 'Google Safe Browsing v4',
      status: 'no_match',
      threatTypes: [],
      message:
        'No match found in Google Safe Browsing lists. This does NOT guarantee the URL is safe—newly registered phishing sites may still be unlisted.',
      checkedAt,
      limitations: LIMITATIONS,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      provider: 'Google Safe Browsing v4',
      status: 'unavailable',
      threatTypes: [],
      message: isAbort
        ? 'Google Safe Browsing lookup timed out after 5 seconds. Static analysis remains available.'
        : 'Unable to reach Google Safe Browsing service right now.',
      checkedAt,
      limitations: LIMITATIONS,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function getThreatIntelConfigStatus(): { configured: boolean; provider: string } {
  return {
    configured: Boolean(process.env['GOOGLE_SAFE_BROWSING_API_KEY']?.trim()),
    provider: 'Google Safe Browsing v4',
  };
}
