import { BENIGN_AWARENESS_PATTERNS, DEFAULT_RULES } from './defaultRules.ts';
import type { DetectionRuleConfig, HighlightSpan, MatchedRuleResult } from './types.ts';

export interface RuleEvaluationOutput {
  rawRuleScore: number;
  adjustedRuleScore: number;
  matchedRules: MatchedRuleResult[];
  highlightSpans: HighlightSpan[];
  benignSignals: string[];
  primaryCategorySlug: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findPatternMatchInOriginal(rawText: string, pattern: string): { matched: string; start: number; end: number } | null {
  const lowerRaw = rawText.toLowerCase();
  const lowerPattern = pattern.toLowerCase().trim();
  if (!lowerPattern) return null;

  // For Latin short acronyms (<=4 chars like "otp", "boc", "hnb", "ird", "cvv", "cid", "nsb", "ntb"), enforce word boundaries
  const isPureAsciiWord = /^[a-z0-9]+$/.test(lowerPattern);
  if (isPureAsciiWord && lowerPattern.length <= 4) {
    const re = new RegExp(`\\b${escapeRegex(lowerPattern)}\\b`, 'i');
    const match = re.exec(rawText);
    if (match && match.index !== undefined) {
      return { matched: match[0], start: match.index, end: match.index + match[0].length };
    }
    return null;
  }

  const idx = lowerRaw.indexOf(lowerPattern);
  if (idx !== -1) {
    return { matched: rawText.slice(idx, idx + lowerPattern.length), start: idx, end: idx + lowerPattern.length };
  }
  return null;
}

function overlaps(spans: HighlightSpan[], start: number, end: number): boolean {
  return spans.some((s) => !(end <= s.start || start >= s.end));
}

/**
 * Context-aware rule evaluation:
 * - Evaluates all active rules (R01-R12) across English, Sinhala, Tamil, Singlish, Tanglish.
 * - Never flags a message as high risk from one weak standalone keyword.
 * - Adds synergy bonus when multiple high-risk indicators co-occur (e.g. Urgency + OTP + Bank).
 * - Dampens scores when explicit security-awareness phrasing appears (e.g. "never share your OTP").
 */
export function evaluateRules(
  rawText: string,
  rules: DetectionRuleConfig[] = DEFAULT_RULES,
  hasSuspiciousUrl = false,
): RuleEvaluationOutput {
  const lower = rawText.toLowerCase();
  const matchedRules: MatchedRuleResult[] = [];
  const highlightSpans: HighlightSpan[] = [];

  for (const rule of rules) {
    if (!rule.isActive) continue;

    const matchedPhrases: string[] = [];
    let matchedLanguageKey = 'en';

    for (const [langKey, patterns] of Object.entries(rule.patterns)) {
      if (!Array.isArray(patterns)) continue;
      for (const pattern of patterns) {
        const hit = findPatternMatchInOriginal(rawText, pattern);
        if (hit) {
          const phraseLower = hit.matched.toLowerCase();
          if (!matchedPhrases.some((p) => p.toLowerCase() === phraseLower)) {
            matchedPhrases.push(hit.matched);
            matchedLanguageKey = langKey;
          }
          if (!overlaps(highlightSpans, hit.start, hit.end) && highlightSpans.length < 18) {
            highlightSpans.push({
              start: hit.start,
              end: hit.end,
              text: hit.matched,
              ruleId: rule.ruleId,
              reason: rule.name,
            });
          }
        }
      }
    }

    // R06 can also be reinforced directly by static URL inspection
    if (rule.ruleId === 'R06' && hasSuspiciousUrl && matchedPhrases.length === 0) {
      matchedPhrases.push('Unverified / suspicious URL structure');
      matchedLanguageKey = 'url';
    }

    if (matchedPhrases.length > 0) {
      // Scale slightly if multiple distinct indicators matched for the same rule (capped at 1.25x)
      const multiplicityFactor = Math.min(1.25, 1 + (matchedPhrases.length - 1) * 0.12);
      const effectiveContribution = Math.round(rule.riskWeight * multiplicityFactor);
      matchedRules.push({
        ruleId: rule.ruleId,
        ruleName: rule.name,
        categorySlug: rule.categorySlug,
        weight: rule.riskWeight,
        effectiveContribution,
        matchedPhrases: matchedPhrases.slice(0, 5),
        matchedLanguageKey,
        explanation: rule.explanation,
      });
    }
  }

  // Check benign / protective awareness context
  const benignSignals: string[] = [];
  for (const phrase of BENIGN_AWARENESS_PATTERNS) {
    if (lower.includes(phrase.toLowerCase())) {
      benignSignals.push(phrase);
    }
  }

  const rawRuleScore = matchedRules.reduce((sum, r) => sum + r.effectiveContribution, 0);
  const ruleIds = new Set(matchedRules.map((r) => r.ruleId));

  let synergyBonus = 0;
  // Classic multi-indicator scam combinations
  if (ruleIds.has('R05') && (ruleIds.has('R01') || ruleIds.has('R07') || ruleIds.has('R09'))) synergyBonus += 18;
  if (ruleIds.has('R04') && (ruleIds.has('R06') || ruleIds.has('R07') || ruleIds.has('R09'))) synergyBonus += 16;
  if (ruleIds.has('R02') && (ruleIds.has('R03') || ruleIds.has('R06'))) synergyBonus += 14;
  if (ruleIds.has('R11') && (ruleIds.has('R03') || ruleIds.has('R06'))) synergyBonus += 14;
  if (ruleIds.has('R08') && (ruleIds.has('R03') || ruleIds.has('R06') || ruleIds.has('R09'))) synergyBonus += 14;
  if (ruleIds.has('R10') && (ruleIds.has('R03') || ruleIds.has('R01'))) synergyBonus += 12;
  if (ruleIds.has('R12') && ruleIds.has('R01')) synergyBonus += 10;

  let adjusted = rawRuleScore + synergyBonus;

  // Guard against flagging on a single weak keyword alone (e.g. mentioning "bank" or "urgent" in normal context)
  if (matchedRules.length === 1 && !hasSuspiciousUrl) {
    const singleRule = matchedRules[0];
    // Standalone OTP/password demand can still be Medium, never automatic High without supporting context
    adjusted = Math.min(adjusted, singleRule.ruleId === 'R05' || singleRule.ruleId === 'R04' ? 42 : 30);
  }

  // Apply dampening if the message is clearly a protective warning ("never share your OTP")
  if (benignSignals.length > 0 && !hasSuspiciousUrl && !ruleIds.has('R02') && !ruleIds.has('R10') && !ruleIds.has('R12')) {
    adjusted = Math.max(0, Math.round(adjusted * 0.25));
  } else if (benignSignals.length > 0 && !hasSuspiciousUrl) {
    adjusted = Math.max(0, adjusted - 22);
  }

  adjusted = Math.max(0, Math.min(100, Math.round(adjusted)));

  // Sort highlight spans in reading order
  highlightSpans.sort((a, b) => a.start - b.start);

  // Pick dominant scam category weighted by effective contribution
  let primaryCategorySlug = 'legitimate';
  if (matchedRules.length > 0 && adjusted >= 28) {
    const categoryTotals = new Map<string, number>();
    for (const mr of matchedRules) {
      // Let specific attack vectors (OTP, prize, delivery, fake job, investment, gov) take precedence over generic banking context
      const isSpecificVector =
        mr.ruleId === 'R05' ||
        mr.ruleId === 'R02' ||
        mr.ruleId === 'R10' ||
        mr.ruleId === 'R11' ||
        mr.ruleId === 'R12' ||
        mr.ruleId === 'R08';
      const boost = mr.ruleId === 'R05' ? 30 : isSpecificVector ? 24 : 0;
      categoryTotals.set(
        mr.categorySlug,
        (categoryTotals.get(mr.categorySlug) ?? 0) + mr.effectiveContribution + boost,
      );
    }
    let bestScore = -1;
    for (const [slug, score] of categoryTotals.entries()) {
      if (score > bestScore) {
        bestScore = score;
        primaryCategorySlug = slug;
      }
    }
  }

  return {
    rawRuleScore,
    adjustedRuleScore: adjusted,
    matchedRules,
    highlightSpans,
    benignSignals,
    primaryCategorySlug,
  };
}
