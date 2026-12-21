import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flag,
  Link2,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  HERO_SHIELD_IMG,
  type DashboardSummary,
  type ViewId,
} from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  localizeCategory,
  localizeDataSource,
  localizeLanguageName,
  localizeRiskBadge,
} from '../lib/i18nResults.ts';

interface DashboardViewProps {
  onNavigate: (view: ViewId) => void;
  authToken: string | null;
  refreshSignal: number;
}

const LANG_COLORS = ['#3B82F6', '#06B6D4', '#818CF8', '#38BDF8', '#A78BFA', '#2DD4BF'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  authToken,
  refreshSignal,
}) => {
  const { lang, t } = useLanguage();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const { res, data: json } = await apiJson<DashboardSummary & { error?: string }>(
          '/api/dashboard/summary',
          {
            headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
          },
        );
        if (!res.ok) throw new Error(json.error || 'Could not load dashboard summary.');
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load data.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [authToken, refreshSignal]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-52 rounded-xl border border-slate-800/80 bg-slate-900/50 animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl border border-slate-800/80 bg-slate-900/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
        {error || 'Dashboard data is currently unavailable.'}
      </div>
    );
  }

  const languageChartData = data.languageDistribution.map((item) => ({
    name: localizeLanguageName(item.code, lang),
    value: item.value,
  }));

  return (
    <div className="space-y-6">
      {/* Hero Overview Banner */}
      <section className="glass-panel relative overflow-hidden rounded-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="p-6 lg:col-span-7 lg:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-cyan-400">
                {t.dashboard.eyebrow}
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {t.dashboard.heroTitle}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                {t.dashboard.heroBody}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('message-scanner')}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
              >
                <MessageSquareWarning className="h-4 w-4" />
                {t.dashboard.scanMessageCta}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('url-scanner')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600/70 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-700/70 transition-colors whitespace-nowrap"
              >
                <Link2 className="h-4 w-4 text-cyan-400" />
                {t.dashboard.checkUrlCta}
              </button>
            </div>
          </div>

          <div className="relative hidden lg:block lg:col-span-5 min-h-[230px] overflow-hidden bg-[#070D19]">
            <img
              src={HERO_SHIELD_IMG}
              alt="Geometric dark glass cybersecurity shield illustration"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-90"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F182C] via-[#0F182C]/35 to-transparent" />
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpiTotal}</span>
            <MessageSquareWarning className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-white tabular-nums">
            {data.kpis.totalMessages}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {lang === 'ta'
              ? `${data.kpis.realCount} நேரடி ஸ்கேன்கள் · ${data.kpis.demoCount} மாதிரி தரவு`
              : lang === 'si'
                ? `${data.kpis.realCount} සජීවී පරීක්ෂණ · ${data.kpis.demoCount} නිදර්ශන දත්ත`
                : `${data.kpis.realCount} live scans · ${data.kpis.demoCount} demo baseline`}
          </p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpiScams}</span>
            <ShieldAlert className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-amber-300 tabular-nums">
            {data.kpis.potentialScams}
          </p>
          <p className="mt-1 text-xs text-slate-400">{t.dashboard.kpiScamsSub}</p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpiSafe}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-emerald-300 tabular-nums">
            {data.kpis.safeMessages}
          </p>
          <p className="mt-1 text-xs text-slate-400">{t.dashboard.kpiSafeSub}</p>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpiHigh}</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold text-rose-300 tabular-nums">
            {data.kpis.highRiskAlerts}
          </p>
          <p className="mt-1 text-xs text-slate-400">{t.dashboard.kpiHighSub}</p>
        </div>
      </section>

      {/* Quick Actions Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { id: 'message-scanner' as ViewId, label: t.dashboard.quickScan, icon: MessageSquareWarning },
          { id: 'url-scanner' as ViewId, label: t.dashboard.quickUrl, icon: Link2 },
          { id: 'history' as ViewId, label: t.dashboard.quickHistory, icon: Clock },
          { id: 'report' as ViewId, label: t.dashboard.quickReport, icon: Flag },
          { id: 'education' as ViewId, label: t.dashboard.quickLearn, icon: BookOpen },
        ].map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onNavigate(action.id)}
            className="glass-panel flex items-center justify-between gap-2 rounded-lg px-4 py-3 text-left text-sm font-medium text-slate-200 hover:border-sky-500/40 hover:bg-slate-800/70 transition-colors"
          >
            <span className="flex items-center gap-2 truncate">
              <action.icon className="h-4 w-4 shrink-0 text-cyan-400" />
              <span className="truncate">{action.label}</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          </button>
        ))}
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">{t.dashboard.weeklyTitle}</h2>
              <p className="text-xs text-slate-400">
                {lang === 'ta'
                  ? `தெளிவாகக் குறிக்கப்பட்ட ${data.kpis.demoCount} மாதிரி அடிப்படை ஸ்கேன்கள் மற்றும் ${data.kpis.realCount} நேரடி ஸ்கேன்கள் அடங்கும்`
                  : lang === 'si'
                    ? `පැහැදිලිව සලකුණු කළ නිදර්ශන පරීක්ෂණ ${data.kpis.demoCount}ක් සහ සජීවී පරීක්ෂණ ${data.kpis.realCount}ක් ඇතුළත් වේ`
                    : `Includes ${data.kpis.demoCount} clearly labelled illustrative baseline scans and ${data.kpis.realCount} live scans`}
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyStats} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="medGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lowGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F182C',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '8px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="high" name={localizeRiskBadge('High', lang)} stroke="#F43F5E" fill="url(#highGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="medium" name={localizeRiskBadge('Medium', lang)} stroke="#F59E0B" fill="url(#medGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="low" name={localizeRiskBadge('Low', lang)} stroke="#10B981" fill="url(#lowGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">{t.dashboard.langDistTitle}</h2>
            <p className="text-xs text-slate-400">{t.dashboard.langDistSub}</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={languageChartData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={78} tick={{ fill: '#CBD5E1', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F182C',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '8px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name={lang === 'ta' ? 'ஸ்கேன்கள்' : lang === 'si' ? 'පරීක්ෂණ' : 'Scans'} radius={[0, 4, 4, 0]}>
                  {languageChartData.map((_, i) => (
                    <Cell key={i} fill={LANG_COLORS[i % LANG_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Scam Categories + Recent History */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">{t.dashboard.categoryTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              {t.dashboard.viewGuide}
            </button>
          </div>
          {data.categoryDistribution.length === 0 ? (
            <p className="text-sm text-slate-400">
              {lang === 'ta'
                ? 'இதுவரை கொடியிடப்பட்ட வகைகள் இல்லை.'
                : lang === 'si'
                  ? 'තවම සලකුණු කළ වර්ග නොමැත.'
                  : 'No flagged categories yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {data.categoryDistribution.map((cat) => {
                const maxVal = Math.max(...data.categoryDistribution.map((c) => c.value), 1);
                const pct = Math.round((cat.value / maxVal) * 100);
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-200 truncate">
                        {localizeCategory(cat.name, lang)}
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">{cat.value}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-xl p-5 lg:col-span-7 overflow-hidden">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">{t.dashboard.recentTitle}</h2>
              <p className="text-xs text-slate-400">{t.dashboard.recentSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
            >
              {t.dashboard.allHistory}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="pb-2.5 pr-3 font-medium">{t.dashboard.colPreview}</th>
                  <th className="pb-2.5 pr-3 font-medium whitespace-nowrap">{t.dashboard.colLanguage}</th>
                  <th className="pb-2.5 pr-3 font-medium whitespace-nowrap">{t.dashboard.colRisk}</th>
                  <th className="pb-2.5 text-right font-medium whitespace-nowrap">{t.dashboard.colScore}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.recentScans.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/35 transition-colors">
                    <td className="py-3 pr-3 max-w-[260px]">
                      <p className="truncate text-slate-200">{row.messagePreview}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {localizeCategory(row.scamCategory, lang)} ·{' '}
                        {localizeDataSource(row.isDemo, lang)}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-300 whitespace-nowrap">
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
                    <td className="py-3 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
                      {row.riskScore}/100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
