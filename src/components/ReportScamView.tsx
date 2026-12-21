import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flag, Shield } from 'lucide-react';
import { LANGUAGE_LABELS, type ScamReportRow } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface ReportScamViewProps {
  authToken: string | null;
}

const CATEGORY_OPTIONS = [
  { slug: 'banking', label: 'Banking Scam' },
  { slug: 'otp', label: 'OTP Scam' },
  { slug: 'prize_lottery', label: 'Prize & Lottery Scam' },
  { slug: 'fake_job', label: 'Fake Job Recruitment' },
  { slug: 'delivery', label: 'Delivery & Parcel Scam' },
  { slug: 'government', label: 'Government Impersonation' },
  { slug: 'online_payment', label: 'Online Payment Scam' },
  { slug: 'investment', label: 'Investment & Financial Scam' },
];

export const ReportScamView: React.FC<ReportScamViewProps> = ({ authToken }) => {
  const { t } = useLanguage();
  const [message, setMessage] = useState('');
  const [scamCategorySlug, setScamCategorySlug] = useState('otp');
  const [language, setLanguage] = useState('singlish');
  const [description, setDescription] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reports, setReports] = useState<ScamReportRow[]>([]);

  const loadReports = async () => {
    try {
      const { res, data: json } = await apiJson('/api/reports', {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      if (res.ok) setReports(json.reports ?? []);
    } catch {
      // Non-blocking: feed remains empty if endpoint is unavailable
    }
  };

  useEffect(() => {
    loadReports();
  }, [authToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!consentConfirmed) {
      setError('Please confirm consent to anonymize and submit this report.');
      return;
    }
    setSubmitting(true);
    try {
      const { res, data: json } = await apiJson('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          message,
          scamCategorySlug,
          language,
          description,
          consentConfirmed: true,
        }),
      });
      if (!res.ok) throw new Error(json.error || 'Could not submit report.');
      setSuccess(json.message);
      setMessage('');
      setDescription('');
      setConsentConfirmed(false);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{t.report.title}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.report.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Flag className="h-4 w-4 text-cyan-400" />
            {t.report.formTitle}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="report-category" className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.report.categoryLabel}
              </label>
              <select
                id="report-category"
                value={scamCategorySlug}
                onChange={(e) => setScamCategorySlug(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="report-language" className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.report.languageLabel}
              </label>
              <select
                id="report-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                {(['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'] as const).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="report-message" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.report.messageLabel}
            </label>
            <textarea
              id="report-message"
              required
              minLength={8}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste the suspicious message here. Avoid including your own real OTPs or passwords."
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="report-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.report.contextLabel}
            </label>
            <input
              id="report-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Received on WhatsApp from an unknown overseas number"
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-[#070D19] text-sky-500 focus:ring-sky-500"
            />
            <span>
              I confirm this submission may be anonymized (redacting phone numbers, emails, NICs,
              and numeric codes) and reviewed by CyberGuard administrators for multilingual scam research.
            </span>
          </label>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60 transition-colors"
          >
            {submitting ? t.report.submittingBtn : t.report.submitBtn}
          </button>
        </form>

        <div className="glass-panel rounded-xl p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-white">{t.report.governanceTitle}</h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Community submissions are <strong className="text-slate-200">never</strong> automatically
            treated as confirmed scams or added to model training sets. Only administrator-verified,
            anonymized entries appear below.
          </p>

          <div className="divide-y divide-slate-800/70">
            {reports.length === 0 ? (
              <p className="py-4 text-xs text-slate-400">
                No verified public reports published yet. Sign in as an administrator to review pending submissions.
              </p>
            ) : (
              reports.slice(0, 6).map((r) => (
                <div key={r.id} className="py-3 space-y-1">
                  <p className="text-xs text-slate-200 leading-relaxed">{r.anonymizedMessage}</p>
                  <p className="text-[11px] text-slate-500">
                    {LANGUAGE_LABELS[r.language] || r.language} · {r.scamCategorySlug} ·{' '}
                    <span
                      className={
                        r.status === 'verified'
                          ? 'text-emerald-400'
                          : r.status === 'rejected'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                      }
                    >
                      {r.status}
                    </span>
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
