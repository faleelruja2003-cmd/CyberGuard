import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Trash2 } from 'lucide-react';
import { type AuthUser, type ScanRecord } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  localizeCategory,
  localizeDataSource,
  localizeLanguageName,
  localizeRiskBadge,
} from '../lib/i18nResults.ts';

interface HistoryViewProps {
  authToken: string | null;
  currentUser: AuthUser | null;
  refreshSignal: number;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  authToken,
  currentUser,
  refreshSignal,
}) => {
  const { lang, t } = useLanguage();
  const [rows, setRows] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [langFilter, setLangFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const { res, data: json } = await apiJson('/api/history', {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      if (res.ok) {
        setRows(json.history ?? []);
      } else {
        setFeedback(
          lang === 'ta'
            ? 'ஸ்கேன் வரலாற்றை ஏற்ற முடியவில்லை.'
            : lang === 'si'
              ? 'පරීක්ෂණ ඉතිහාසය පූරණය කළ නොහැකි විය.'
              : json.error || 'Could not load scan history.',
        );
      }
    } catch (err) {
      setFeedback(
        lang === 'ta'
          ? 'ஸ்கேன் வரலாற்றை ஏற்ற முடியவில்லை.'
          : lang === 'si'
            ? 'පරීක්ෂණ ඉතිහාසය පූරණය කළ නොහැකි විය.'
            : err instanceof Error
              ? err.message
              : 'Unable to load scan history.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [authToken, refreshSignal]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (riskFilter !== 'all' && r.riskCategory !== riskFilter) return false;
      if (langFilter !== 'all' && r.detectedLanguage !== langFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          r.messagePreview.toLowerCase().includes(q) ||
          r.scamCategory.toLowerCase().includes(q) ||
          r.triggeredRules.join(' ').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, riskFilter, langFilter, search]);

  const handleDelete = async (id: number) => {
    if (!authToken) return;
    setFeedback(null);
    try {
      const { res, data: json } = await apiJson(`/api/history/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        setFeedback(
          lang === 'ta'
            ? 'ஸ்கேன் பதிவை நீக்க முடியவில்லை.'
            : lang === 'si'
              ? 'පරීක්ෂණ වාර්තාව මකා දැමීමට නොහැකි විය.'
              : json.error || 'Could not delete scan record.',
        );
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== id));
      setFeedback(
        lang === 'ta'
          ? 'ஸ்கேன் பதிவு நீக்கப்பட்டது.'
          : lang === 'si'
            ? 'පරීක්ෂණ වාර්තාව මකා දමන ලදී.'
            : 'Scan record deleted.',
      );
    } catch (err) {
      setFeedback(
        lang === 'ta'
          ? 'ஸ்கேன் பதிவை நீக்க முடியவில்லை.'
          : lang === 'si'
            ? 'පරීක්ෂණ වාර්තාව මකා දැමීමට නොහැකි විය.'
            : err instanceof Error
              ? err.message
              : 'Could not delete scan record.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{t.history.title}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.history.subtitle}
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-xl p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            aria-label="Search scan history"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full rounded-lg border border-slate-700 bg-[#070D19] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by risk level"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as 'all' | 'High' | 'Medium' | 'Low')}
            className="rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
          >
            <option value="all">{t.history.allRisks}</option>
            <option value="High">{localizeRiskBadge('High', lang)}</option>
            <option value="Medium">{localizeRiskBadge('Medium', lang)}</option>
            <option value="Low">{localizeRiskBadge('Low', lang)}</option>
          </select>
          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
          >
            <option value="all">{t.history.allLangs}</option>
            {(['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'] as const).map((code) => (
              <option key={code} value={code}>
                {localizeLanguageName(code, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback && (
        <p className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-xs text-sky-200">
          {feedback}
        </p>
      )}

      <div className="glass-panel rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">{t.history.loading}</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            {t.history.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-3 pl-5 pr-3 font-medium">{t.dashboard.colPreview}</th>
                  <th className="py-3 pr-3 font-medium whitespace-nowrap">
                    {lang === 'ta'
                      ? 'வழி / மொழி'
                      : lang === 'si'
                        ? 'මාධ්‍යය / භාෂාව'
                        : 'Channel / Lang'}
                  </th>
                  <th className="py-3 pr-3 font-medium whitespace-nowrap">{t.dashboard.colRisk}</th>
                  <th className="py-3 pr-3 text-right font-medium whitespace-nowrap">
                    {lang === 'ta'
                      ? 'மதிப்பெண் / நம்பிக்கை'
                      : lang === 'si'
                        ? 'ලකුණු / විශ්වාසය'
                        : 'Score / Conf'}
                  </th>
                  <th className="py-3 pr-5 text-right font-medium whitespace-nowrap">
                    {lang === 'ta' ? 'விவரங்கள்' : lang === 'si' ? 'විස්තර' : 'Details'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((row) => {
                  const isOpen = expandedId === row.id;
                  const canDelete =
                    currentUser && (currentUser.role === 'admin' || row.userId === currentUser.id);
                  return (
                    <React.Fragment key={row.id}>
                      <tr className="hover:bg-slate-800/35 transition-colors">
                        <td className="py-3 pl-5 pr-3 max-w-sm">
                          <p className="truncate text-slate-100">{row.messagePreview}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {localizeCategory(row.scamCategory, lang)} ·{' '}
                            {new Date(row.createdAt).toLocaleDateString()} ·{' '}
                            {localizeDataSource(row.isDemo, lang)}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-300 whitespace-nowrap">
                          {row.sourceChannel.toUpperCase()} ·{' '}
                          {localizeLanguageName(row.detectedLanguage, lang)}
                        </td>
                        <td
                          className={`py-3 pr-3 text-xs font-medium whitespace-nowrap ${
                            row.riskCategory === 'High'
                              ? 'text-rose-400'
                              : row.riskCategory === 'Medium'
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                          }`}
                        >
                          {localizeRiskBadge(row.riskCategory, lang)}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                          {row.riskScore}/100 · {row.modelConfidence}%
                        </td>
                        <td className="py-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isOpen ? null : row.id)}
                              aria-label={`${isOpen ? 'Collapse' : 'Expand'} scan ${row.id}`}
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              {isOpen ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDelete(row.id)}
                                aria-label={`Delete scan ${row.id}`}
                                className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-[#070D19]/75">
                          <td colSpan={5} className="px-5 py-4 text-xs leading-relaxed text-slate-300 space-y-2">
                            <p>
                              <strong className="text-white">
                                {lang === 'ta'
                                  ? 'விளக்கம்:'
                                  : lang === 'si'
                                    ? 'විස්තරය:'
                                    : 'Explanation:'}
                              </strong>{' '}
                              {row.explanation}
                            </p>
                            <p>
                              <strong className="text-white">
                                {lang === 'ta'
                                  ? 'பரிந்துரை:'
                                  : lang === 'si'
                                    ? 'නිර්දේශය:'
                                    : 'Recommendation:'}
                              </strong>{' '}
                              {row.recommendation}
                            </p>
                            {row.triggeredRules.length > 0 && (
                              <p>
                                <strong className="text-white">
                                  {lang === 'ta'
                                    ? 'செயல்பட்ட விதிகள்:'
                                    : lang === 'si'
                                      ? 'ක්‍රියාත්මක වූ නීති:'
                                      : 'Triggered Rules:'}
                                </strong>{' '}
                                <span className="font-mono text-cyan-300">
                                  {row.triggeredRules.join(', ')}
                                </span>
                              </p>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
