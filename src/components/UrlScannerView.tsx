import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Globe,
  Info,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type { ThreatIntelResult, UrlAnalysisResult } from '../engine/types.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  localizeRiskUpper,
  localizeSeverity,
  localizeThreatIntel,
  localizeUrlIndicator,
} from '../lib/i18nResults.ts';

interface UrlScannerViewProps {
  initialUrl?: string;
  authToken: string | null;
  onScanSaved: () => void;
}

const SAMPLE_URLS = [
  'http://boc-online-verify.xyz/login?otp=123',
  'http://192.168.10.2/verify-card',
  'https://bit.ly/3xFakeParcelSL',
  'https://www.boc.lk/personal-banking',
];

export const UrlScannerView: React.FC<UrlScannerViewProps> = ({
  initialUrl = '',
  authToken,
  onScanSaved,
}) => {
  const { lang, t } = useLanguage();
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<UrlAnalysisResult | null>(null);
  const [threatIntel, setThreatIntel] = useState<ThreatIntelResult | null>(null);

  useEffect(() => {
    if (initialUrl) {
      setUrlInput(initialUrl);
    }
  }, [initialUrl]);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setError(
        lang === 'ta'
          ? 'ஆய்வு செய்ய ஒரு URL ஐ உள்ளிடவும்.'
          : lang === 'si'
            ? 'පරීක්ෂා කිරීමට URL ලිපිනයක් ඇතුළත් කරන්න.'
            : 'Please enter a URL to inspect.',
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { res, data: json } = await apiJson('/api/analyze/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ url: urlInput.trim(), saveToHistory: true }),
      });
      if (!res.ok) throw new Error(json.error || 'Could not inspect URL.');
      setAnalysis(json.analysis);
      setThreatIntel(json.threatIntel);
      onScanSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check URL right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {t.urlScanner.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.urlScanner.subtitle}
        </p>
      </div>

      <form onSubmit={handleCheck} className="glass-panel rounded-xl p-6 space-y-4">
        <div>
          <label htmlFor="url-input" className="block text-xs font-medium text-slate-300 mb-1.5">
            {t.urlScanner.inputLabel}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="url-input"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. http://boc-online-verify.xyz/login"
              className="flex-1 rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {loading ? t.urlScanner.checkingBtn : t.urlScanner.checkBtn}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">{t.urlScanner.samplesLabel}</span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setUrlInput(sample)}
              className="rounded border border-slate-700/80 bg-[#070D19]/80 px-2 py-1 font-mono text-[11px] text-slate-300 hover:border-sky-500/50 hover:text-white transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            {error}
          </div>
        )}
      </form>

      {analysis && threatIntel && (
        <div className="space-y-5" aria-live="polite">
          <div
            className={`glass-panel rounded-xl p-6 ${
              analysis.riskCategory === 'High'
                ? 'border-rose-500/45'
                : analysis.riskCategory === 'Medium'
                  ? 'border-amber-500/45'
                  : 'border-emerald-500/45'
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  {analysis.riskCategory === 'High' ? (
                    <ShieldAlert className="h-5 w-5 text-rose-400" />
                  ) : analysis.riskCategory === 'Medium' ? (
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  )}
                  <h2
                    className={`text-xl font-bold ${
                      analysis.riskCategory === 'High'
                        ? 'text-rose-300'
                        : analysis.riskCategory === 'Medium'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {localizeRiskUpper(analysis.riskCategory, lang)}
                    {lang === 'ta' ? ' URL' : lang === 'si' ? ' URL' : ' URL'}
                  </h2>
                </div>
                <p className="font-mono text-xs text-slate-300 break-all">
                  {lang === 'ta' ? 'ஹோஸ்ட்' : lang === 'si' ? 'සේවාදායකය' : 'Host'}:{' '}
                  {analysis.normalizedHost || (lang === 'ta' ? 'படிக்க முடியவில்லை' : lang === 'si' ? 'විග්‍රහ කළ නොහැක' : 'Unparsed')} ·{' '}
                  {lang === 'ta' ? 'சரிபார்க்கப்பட்டது' : lang === 'si' ? 'පරීක්ෂා කළේ' : 'Checked'}{' '}
                  {new Date(analysis.checkedAt).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070D19] px-5 py-3 text-center">
                <p className="text-xs text-slate-400">
                  {lang === 'ta'
                    ? 'நிலையான ஆபத்து மதிப்பெண்'
                    : lang === 'si'
                      ? 'ස්ථිතික අවදානම් ලකුණු'
                      : 'Static Risk Score'}
                </p>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  {analysis.riskScore}/100
                </p>
              </div>
            </div>

            {/* Key structural attributes */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-[#070D19] border border-slate-800 p-3">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  {analysis.usesHttps ? <Lock className="h-3.5 w-3.5 text-emerald-400" /> : <Unlock className="h-3.5 w-3.5 text-amber-400" />}
                  {lang === 'ta' ? 'நெறிமுறை' : lang === 'si' ? 'ප්‍රොටෝකෝලය' : 'Protocol'}
                </p>
                <p className="mt-1 font-mono text-sm text-white">
                  {analysis.usesHttps
                    ? 'HTTPS'
                    : lang === 'ta'
                      ? 'HTTP / இல்லை'
                      : lang === 'si'
                        ? 'HTTP / නොමැත'
                        : 'HTTP / Missing'}
                </p>
              </div>
              <div className="rounded-lg bg-[#070D19] border border-slate-800 p-3">
                <p className="text-xs text-slate-400">
                  {lang === 'ta' ? 'URL நீளம்' : lang === 'si' ? 'URL දිග' : 'URL Length'}
                </p>
                <p className="mt-1 font-mono text-sm text-white tabular-nums">
                  {analysis.urlLength}{' '}
                  {lang === 'ta' ? 'எழுத்துகள்' : lang === 'si' ? 'අක්ෂර' : 'chars'}
                </p>
              </div>
              <div className="rounded-lg bg-[#070D19] border border-slate-800 p-3">
                <p className="text-xs text-slate-400">
                  {lang === 'ta'
                    ? 'துணை டொமைன் ஆழம்'
                    : lang === 'si'
                      ? 'උප-වසම් ගැඹුර'
                      : 'Subdomain Depth'}
                </p>
                <p className="mt-1 font-mono text-sm text-white tabular-nums">{analysis.subdomainDepth}</p>
              </div>
              <div className="rounded-lg bg-[#070D19] border border-slate-800 p-3">
                <p className="text-xs text-slate-400">
                  {lang === 'ta' ? 'URL சுருக்கி' : lang === 'si' ? 'URL කෙටිකරනය' : 'URL Shortener'}
                </p>
                <p className="mt-1 font-mono text-sm text-white">
                  {analysis.isShortener
                    ? lang === 'ta'
                      ? 'ஆம்'
                      : lang === 'si'
                        ? 'ඔව්'
                        : 'Yes'
                    : lang === 'ta'
                      ? 'இல்லை'
                      : lang === 'si'
                        ? 'නැත'
                        : 'No'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Structural Indicators */}
            <div className="glass-panel rounded-xl p-5 lg:col-span-7 space-y-3">
              <h3 className="text-base font-semibold text-white">{t.urlScanner.indicatorsTitle}</h3>
              <div className="divide-y divide-slate-800/70">
                {analysis.indicators.map((ind, idx) => {
                  const locInd = localizeUrlIndicator(ind, lang);
                  return (
                    <div key={idx} className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-white">
                          {locInd.label}
                          <span className="ml-2 text-xs font-normal text-slate-400">
                            · {localizeSeverity(ind.severity, lang)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">{locInd.detail}</p>
                      </div>
                      <span className="font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                        +{ind.scoreImpact}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* External Threat Intelligence Response */}
            {(() => {
              const locIntel = localizeThreatIntel(threatIntel, lang);
              return (
                <div className="glass-panel rounded-xl p-5 lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <Globe className="h-4 w-4 text-cyan-400" />
                      {t.urlScanner.threatIntelTitle}
                    </h3>
                    <span className="text-xs font-mono text-slate-400">{threatIntel.provider}</span>
                  </div>

                  <div
                    className={`rounded-lg border p-3.5 text-sm ${
                      threatIntel.status === 'unsafe'
                        ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                        : threatIntel.status === 'no_match'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    <p className="font-semibold">
                      {lang === 'ta' ? 'நிலை:' : lang === 'si' ? 'තත්ත්වය:' : 'Status:'}{' '}
                      {locIntel.statusLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">{locIntel.message}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-medium text-slate-300 mb-2 flex items-center gap-1.5">
                      <Info className="h-3.5 w-3.5 text-cyan-400" />
                      {lang === 'ta'
                        ? 'ஆவணப்படுத்தப்பட்ட வரம்புகள்'
                        : lang === 'si'
                          ? 'ලේඛනගත සීමාවන්'
                          : 'Documented Limitations'}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-400">
                      {locIntel.limitations.map((lim, i) => (
                        <li key={i}>• {lim}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
