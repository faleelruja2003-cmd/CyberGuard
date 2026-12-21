import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Link2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { HighlightSpan, MessageAnalysisResult } from '../engine/types.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  localizeCategory,
  localizeChannelOption,
  localizeDisclaimer,
  localizeEngineNote,
  localizeEvidenceItem,
  localizeExplanation,
  localizeLanguageName,
  localizeLanguageOption,
  localizeReasons,
  localizeRiskUpper,
  localizeRule,
  localizeSampleLabel,
  localizeUrlIndicator,
  localizeWritingStyle,
} from '../lib/i18nResults.ts';
import { ILLUSTRATIVE_SAMPLES, LANGUAGE_LABELS } from '../types/app.ts';

interface MessageScannerViewProps {
  authToken: string | null;
  onScanSaved: () => void;
  onCheckUrl: (url: string) => void;
}

function renderHighlightedText(text: string, spans: HighlightSpan[]): React.ReactNode {
  if (spans.length === 0) return text;
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  sorted.forEach((span, idx) => {
    if (span.start < cursor || span.end > text.length) return;
    if (span.start > cursor) {
      nodes.push(<span key={`t-${idx}`}>{text.slice(cursor, span.start)}</span>);
    }
    nodes.push(
      <mark
        key={`m-${idx}`}
        title={`${span.ruleId}: ${span.reason}`}
        className="rounded bg-amber-400/25 px-1 py-0.5 text-amber-200 underline decoration-amber-400/70 underline-offset-2"
      >
        {text.slice(span.start, span.end)}
      </mark>,
    );
    cursor = span.end;
  });

  if (cursor < text.length) {
    nodes.push(<span key="tail">{text.slice(cursor)}</span>);
  }
  return nodes;
}

export const MessageScannerView: React.FC<MessageScannerViewProps> = ({
  authToken,
  onScanSaved,
  onCheckUrl,
}) => {
  const { lang: uiLang, setLang: setUiLang, t } = useLanguage();
  const [message, setMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [sourceChannel, setSourceChannel] = useState<'sms' | 'whatsapp' | 'social' | 'email'>('sms');
  const [saveToHistory, setSaveToHistory] = useState(true);
  const [adviceLang, setAdviceLang] = useState<'en' | 'si' | 'ta'>(uiLang);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MessageAnalysisResult | null>(null);
  const [analyzedOriginal, setAnalyzedOriginal] = useState('');

  useEffect(() => {
    setAdviceLang(uiLang);
  }, [uiLang]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError(
        uiLang === 'ta'
          ? 'குறைந்தது 3 எழுத்துகள் கொண்ட செய்தியை ஒட்டவும்.'
          : uiLang === 'si'
            ? 'අවම වශයෙන් අක්ෂර 3ක පණිවිඩයක් ඇතුළත් කරන්න.'
            : 'Please paste a message of at least 3 characters.',
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { res, data: json } = await apiJson('/api/analyze/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          message,
          selectedLanguage,
          sourceChannel,
          saveToHistory,
        }),
      });
      if (!res.ok) throw new Error(json.error || 'Analysis failed.');
      setResult(json.result);
      setAnalyzedOriginal(message);
      setAdviceLang(uiLang);
      if (saveToHistory) onScanSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze message.');
    } finally {
      setLoading(false);
    }
  };

  const applySample = (sample: (typeof ILLUSTRATIVE_SAMPLES)[number]) => {
    setMessage(sample.text);
    setSourceChannel(sample.channel);
    setSelectedLanguage('auto');
    setError(null);
  };

  const resetForm = () => {
    setMessage('');
    setResult(null);
    setError(null);
    setAnalyzedOriginal('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {t.scanner.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.scanner.subtitle}
        </p>
      </div>

      {/* Input Panel */}
      <form onSubmit={handleAnalyze} className="glass-panel rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="scan-channel" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.scanner.channelLabel}
            </label>
            <select
              id="scan-channel"
              value={sourceChannel}
              onChange={(e) => setSourceChannel(e.target.value as 'sms' | 'whatsapp' | 'social' | 'email')}
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="sms">{localizeChannelOption('sms', uiLang)}</option>
              <option value="whatsapp">{localizeChannelOption('whatsapp', uiLang)}</option>
              <option value="social">{localizeChannelOption('social', uiLang)}</option>
              <option value="email">{localizeChannelOption('email', uiLang)}</option>
            </select>
          </div>

          <div>
            <label htmlFor="scan-language" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.scanner.modeLabel}
            </label>
            <select
              id="scan-language"
              value={selectedLanguage}
              onChange={(e) => {
                setSelectedLanguage(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            >
              <option value="auto">{localizeLanguageOption('auto', uiLang)}</option>
              <option value="en">{localizeLanguageOption('en', uiLang)}</option>
              <option value="si">{localizeLanguageOption('si', uiLang)}</option>
              <option value="ta">{localizeLanguageOption('ta', uiLang)}</option>
              <option value="singlish">{localizeLanguageOption('singlish', uiLang)}</option>
              <option value="tanglish">{localizeLanguageOption('tanglish', uiLang)}</option>
              <option value="mixed">{localizeLanguageOption('mixed', uiLang)}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="scan-message-input" className="block text-xs font-medium text-slate-300 mb-1.5">
            {t.scanner.inputLabel}
          </label>
          <textarea
            id="scan-message-input"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.scanner.inputPlaceholder}
            className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-3 text-sm leading-relaxed text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>{t.scanner.privacyHint}</span>
            <span className="font-mono tabular-nums">{message.length} / 5000</span>
          </div>
        </div>

        {/* Illustrative test samples */}
        <div>
          <p className="text-xs font-medium text-slate-400 mb-2">
            {t.scanner.samplesLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {ILLUSTRATIVE_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => applySample(sample)}
                className="rounded-md border border-slate-700/80 bg-[#070D19]/80 px-2.5 py-1.5 text-xs text-slate-300 hover:border-sky-500/50 hover:text-white transition-colors whitespace-nowrap"
              >
                {localizeSampleLabel(sample.id, sample.label, uiLang)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={saveToHistory}
              onChange={(e) => setSaveToHistory(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-[#070D19] text-sky-500 focus:ring-sky-500"
            />
            {t.scanner.saveCheckbox}
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {t.scanner.clearBtn}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {loading ? t.scanner.analyzingBtn : t.scanner.analyzeBtn}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            {error}
          </div>
        )}
      </form>

      {/* Explainable AI Results */}
      {result && (
        <section className="space-y-5" aria-live="polite">
          {/* Primary Verdict Header */}
          <div
            className={`glass-panel rounded-xl p-6 ${
              result.riskCategory === 'High'
                ? 'border-rose-500/45'
                : result.riskCategory === 'Medium'
                  ? 'border-amber-500/45'
                  : 'border-emerald-500/45'
            }`}
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  {result.riskCategory === 'High' ? (
                    <ShieldAlert className="h-6 w-6 text-rose-400" />
                  ) : result.riskCategory === 'Medium' ? (
                    <AlertTriangle className="h-6 w-6 text-amber-400" />
                  ) : (
                    <ShieldCheck className="h-6 w-6 text-emerald-400" />
                  )}
                  <h2
                    className={`text-2xl font-bold ${
                      result.riskCategory === 'High'
                        ? 'text-rose-300'
                        : result.riskCategory === 'Medium'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {localizeRiskUpper(result.riskCategory, uiLang)}
                  </h2>
                </div>

                <p className="text-sm text-slate-300">
                  {localizeCategory(result.scamCategoryLabel || result.scamCategorySlug, uiLang)} ·{' '}
                  {result.languageDetails.writingStyle.includes(
                    LANGUAGE_LABELS[result.detectedLanguage] || '',
                  )
                    ? localizeWritingStyle(result.languageDetails.writingStyle, uiLang)
                    : `${localizeLanguageName(result.detectedLanguage, uiLang)} · ${localizeWritingStyle(result.languageDetails.writingStyle, uiLang)}`}
                </p>

                <p className="pt-1 text-sm leading-relaxed text-slate-100">
                  {localizeExplanation(result, uiLang)}
                </p>
              </div>

              {/* Separate Risk Score & Model Confidence */}
              <div className="grid grid-cols-2 gap-4 shrink-0 sm:min-w-[260px]">
                <div className="rounded-lg bg-[#070D19]/80 border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">{t.scanner.riskScoreLabel}</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                    {result.riskScore}
                    <span className="text-sm font-normal text-slate-500">/100</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {uiLang === 'ta'
                      ? `விதிகள்: ${result.ruleScore} · ML: ${Math.round(result.mlPrediction.probabilityScam * 100)}%`
                      : uiLang === 'si'
                        ? `නීති: ${result.ruleScore} · ML: ${Math.round(result.mlPrediction.probabilityScam * 100)}%`
                        : `Rules: ${result.ruleScore} · ML: ${Math.round(result.mlPrediction.probabilityScam * 100)}%`}
                  </p>
                </div>

                <div className="rounded-lg bg-[#070D19]/80 border border-slate-800 p-4">
                  <p className="text-xs text-slate-400">{t.scanner.confidenceLabel}</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                    {result.modelConfidence}
                    <span className="text-sm font-normal text-slate-500">%</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {uiLang === 'ta'
                      ? 'ஆதாரப் பொருத்தம்'
                      : uiLang === 'si'
                        ? 'සාක්ෂි ගැළපීම'
                        : 'Evidence agreement'}
                  </p>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-5 h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  result.riskCategory === 'High'
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                    : result.riskCategory === 'Medium'
                      ? 'bg-gradient-to-r from-sky-500 to-amber-400'
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.max(4, result.riskScore)}%` }}
              />
            </div>

            <p className="mt-4 text-xs text-slate-400">
              {localizeEngineNote(result.engineMode, uiLang)}
            </p>
          </div>

          {/* Highlighted Evidence & Language Breakdown */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="glass-panel rounded-xl p-5 lg:col-span-7 space-y-4">
              <h3 className="text-base font-semibold text-white">{t.scanner.highlightedTitle}</h3>
              <div className="rounded-lg border border-slate-800 bg-[#070D19] p-4 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap break-words">
                {renderHighlightedText(analyzedOriginal, result.highlightSpans)}
              </div>

              {result.suspiciousPhrases.length > 0 && (
                <div>
                  <p className="text-xs text-slate-400 mb-1.5">
                    {uiLang === 'ta'
                      ? 'பொருந்திய முக்கிய சொற்கள் & சொற்றொடர்கள்:'
                      : uiLang === 'si'
                        ? 'හඳුනාගත් මූලපද සහ වාක්‍ය ඛණ්ඩ:'
                        : 'Matched keywords & phrases:'}
                  </p>
                  <p className="text-xs font-mono text-amber-200">
                    {result.suspiciousPhrases.join('  ·  ')}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-white mb-2">{t.scanner.whyTitle}</h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  {localizeReasons(result, uiLang).map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Multilingual Recommendation & Language Analysis */}
            <div className="glass-panel rounded-xl p-5 lg:col-span-5 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-semibold text-white">{t.scanner.adviceTitle}</h3>
                  <div className="flex items-center gap-1 rounded-md bg-[#070D19] p-0.5">
                    {(['en', 'si', 'ta'] as const).map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        onClick={() => {
                          setAdviceLang(lng);
                          setUiLang(lng);
                        }}
                        className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                          adviceLang === lng
                            ? 'bg-sky-500/25 text-sky-200'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {lng === 'en' ? 'EN' : lng === 'si' ? 'සිං' : 'தமி'}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="rounded-lg border border-slate-800 bg-[#070D19] p-4 text-sm leading-relaxed text-slate-200">
                  {result.localizedAdvice[adviceLang]}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2.5">
                <h4 className="text-sm font-medium text-white">
                  {uiLang === 'ta'
                    ? 'எழுத்து & மொழி ஆதாரம்'
                    : uiLang === 'si'
                      ? 'අක්ෂර සහ භාෂා සාක්ෂි'
                      : 'Script & Language Evidence'}
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[#070D19] p-2.5 border border-slate-800">
                    <p className="font-mono text-sm font-semibold text-white tabular-nums">
                      {result.languageDetails.scriptShares.latin}%
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {uiLang === 'ta' ? 'லத்தீன்' : uiLang === 'si' ? 'ලතින්' : 'Latin'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#070D19] p-2.5 border border-slate-800">
                    <p className="font-mono text-sm font-semibold text-white tabular-nums">
                      {result.languageDetails.scriptShares.sinhala}%
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {uiLang === 'ta' ? 'சிங்களம்' : uiLang === 'si' ? 'සිංහල' : 'Sinhala'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#070D19] p-2.5 border border-slate-800">
                    <p className="font-mono text-sm font-semibold text-white tabular-nums">
                      {result.languageDetails.scriptShares.tamil}%
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {uiLang === 'ta' ? 'தமிழ்' : uiLang === 'si' ? 'දෙමළ' : 'Tamil'}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  {result.languageDetails.evidence
                    .map((ev) => localizeEvidenceItem(ev, uiLang))
                    .join(' · ')}
                </p>
              </div>

              {result.mlPrediction.topFeatures.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <h4 className="text-sm font-medium text-white mb-2">
                    {uiLang === 'ta'
                      ? 'முக்கிய ML மாதிரி சொல் சமிக்ஞைகள்'
                      : uiLang === 'si'
                        ? 'ප්‍රධාන ML ආකෘති වචන සංඥා'
                        : 'Top ML Model Token Signals'}
                  </h4>
                  <div className="space-y-1.5">
                    {result.mlPrediction.topFeatures.map((feat) => (
                      <div key={feat.token} className="flex items-center justify-between text-xs">
                        <span className="font-mono text-slate-300">{feat.token}</span>
                        <span
                          className={`font-mono tabular-nums ${
                            feat.weight >= 0 ? 'text-rose-300' : 'text-emerald-300'
                          }`}
                        >
                          {feat.weight >= 0 ? '+' : ''}
                          {feat.weight}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Triggered Rules Table + Embedded URLs */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="glass-panel rounded-xl p-5 lg:col-span-7 overflow-hidden">
              <h3 className="text-base font-semibold text-white mb-3">
                {t.scanner.rulesTitle} ({result.triggeredRules.length})
              </h3>
              {result.triggeredRules.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {uiLang === 'ta'
                      ? 'சூழல் வரம்புக்கு மேல் எந்த மோசடி விதியும் செயல்படவில்லை.'
                      : uiLang === 'si'
                        ? 'සීමාවට ඉහළින් කිසිදු වංචා නීතියක් ක්‍රියාත්මක නොවීය.'
                        : 'No documented scam rules triggered above context threshold.'}
                  </span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-400">
                        <th className="pb-2 pr-3 font-medium">
                          {uiLang === 'ta' ? 'விதி' : uiLang === 'si' ? 'නීතිය' : 'Rule'}
                        </th>
                        <th className="pb-2 pr-3 font-medium">
                          {uiLang === 'ta'
                            ? 'பொருந்திய ஆதாரம்'
                            : uiLang === 'si'
                              ? 'හඳුනාගත් සාක්ෂි'
                              : 'Matched Evidence'}
                        </th>
                        <th className="pb-2 text-right font-medium whitespace-nowrap">
                          {uiLang === 'ta'
                            ? 'பங்களிப்பு'
                            : uiLang === 'si'
                              ? 'දායකත්වය'
                              : 'Contribution'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {result.triggeredRules.map((rule) => {
                        const locRule = localizeRule(
                          rule.ruleId,
                          rule.ruleName,
                          rule.explanation,
                          uiLang,
                        );
                        return (
                          <tr key={rule.ruleId}>
                            <td className="py-2.5 pr-3 align-top">
                              <p className="font-medium text-white">
                                <span className="font-mono text-xs text-cyan-400 mr-1.5">
                                  {rule.ruleId}
                                </span>
                                {locRule.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">{locRule.explanation}</p>
                            </td>
                            <td className="py-2.5 pr-3 align-top text-xs font-mono text-amber-200">
                              {rule.matchedPhrases.join(', ')}
                            </td>
                            <td className="py-2.5 text-right align-top font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                              +{rule.effectiveContribution}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="glass-panel rounded-xl p-5 lg:col-span-5">
              <h3 className="text-base font-semibold text-white mb-3">
                {t.scanner.urlsTitle} ({result.urlAnalyses.length})
              </h3>
              {result.urlAnalyses.length === 0 ? (
                <p className="text-sm text-slate-400">
                  {uiLang === 'ta'
                    ? 'இந்தச் செய்தியில் எந்த URL முகவரிகளும் கண்டறியப்படவில்லை.'
                    : uiLang === 'si'
                      ? 'මෙම පණිවිඩයේ URL ලිපින කිසිවක් හඳුනා නොගැනිණි.'
                      : 'No URLs were detected inside this message.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {result.urlAnalyses.map((u, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-800 bg-[#070D19] p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-mono text-xs text-sky-300 break-all">{u.originalUrl}</p>
                        <span
                          className={`text-xs font-mono font-semibold shrink-0 tabular-nums ${
                            u.riskCategory === 'High'
                              ? 'text-rose-400'
                              : u.riskCategory === 'Medium'
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                          }`}
                        >
                          {u.riskScore}/100
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {u.indicators
                          .map((ind) => localizeUrlIndicator(ind, uiLang).label)
                          .join(' · ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => onCheckUrl(u.originalUrl)}
                        className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-cyan-400 hover:text-cyan-300"
                      >
                        <Link2 className="h-3.5 w-3.5 shrink-0" />
                        {uiLang === 'ta'
                          ? 'முழு URL & அச்சுறுத்தல் நுண்ணறிவுச் சரிபார்ப்பை இயக்கவும்'
                          : uiLang === 'si'
                            ? 'සම්පූර්ණ URL සහ තර්ජන බුද්ධි පරීක්ෂාව ක්‍රියාත්මක කරන්න'
                            : 'Run full URL & threat-intelligence check'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <p className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs text-slate-400">
            <strong className="text-slate-200">
              {uiLang === 'ta'
                ? 'பொறுப்புத் துறப்பு:'
                : uiLang === 'si'
                  ? 'වියාචනය:'
                  : 'Disclaimer:'}
            </strong>{' '}
            {localizeDisclaimer(uiLang)}
          </p>
        </section>
      )}
    </div>
  );
};
