import React, { useEffect, useState } from 'react';
import { Download, Lock, RefreshCw, ShieldAlert } from 'lucide-react';
import type { AuthUser, DetectionRuleRow, ScamReportRow } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import { localizeCategory, localizeLanguageName, localizeRule } from '../lib/i18nResults.ts';
import { ADMIN_COPY, localizeReportStatus } from '../lib/i18nContent.ts';

interface AdminViewProps {
  authToken: string | null;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
}

interface AdminOverviewData {
  users: Array<{
    id: number;
    email: string;
    role: string;
    authProvider: string;
    isActive: boolean;
    createdAt: string;
  }>;
  reports: ScamReportRow[];
  rules: DetectionRuleRow[];
  datasets: Array<{ id: number; name: string; sourceType: string; sampleCount: number }>;
  datasetSamples: Array<{
    id: number;
    textContent: string;
    label: string;
    language: string;
    split: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    summary: string;
    createdAt: string;
  }>;
  threatIntelLogs: Array<{
    id: number;
    normalizedHost: string;
    status: string;
    staticRiskScore: number;
    checkedAt: string;
  }>;
}

type AdminTab = 'rules' | 'reports' | 'users' | 'datasets' | 'logs';

export const AdminView: React.FC<AdminViewProps> = ({ authToken, currentUser, onOpenAuth }) => {
  const { lang } = useLanguage();
  const copy = ADMIN_COPY[lang];
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<AdminTab>('rules');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add dataset sample form
  const [sampleText, setSampleText] = useState('');
  const [sampleLabel, setSampleLabel] = useState<'scam' | 'legitimate'>('scam');
  const [sampleLang, setSampleLang] = useState('singlish');
  const [sampleSplit, setSampleSplit] = useState<'train' | 'test'>('train');

  const isAdmin = currentUser?.role === 'admin' && Boolean(authToken);

  const loadAdmin = async () => {
    if (!isAdmin || !authToken) return;
    setLoading(true);
    setError(null);
    try {
      const { res, data: json } = await apiJson<AdminOverviewData & { error?: string }>(
        '/api/admin/overview',
        {
          headers: { Authorization: `Bearer ${authToken}` },
        },
      );
      if (!res.ok) throw new Error(json.error || copy.accessDenied);
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? (lang === 'en' ? err.message : copy.loadError) : copy.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmin();
  }, [authToken, currentUser?.role]);

  if (!currentUser) {
    return (
      <div className="glass-panel rounded-xl p-10 text-center max-w-lg mx-auto space-y-4">
        <Lock className="mx-auto h-9 w-9 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">{copy.signInRequiredTitle}</h1>
        <p className="text-sm text-slate-400">{copy.signInRequiredBody}</p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors"
        >
          {copy.signInBtn}
        </button>
      </div>
    );
  }

  if (currentUser.role !== 'admin') {
    return (
      <div className="glass-panel rounded-xl p-10 text-center max-w-lg mx-auto space-y-3">
        <ShieldAlert className="mx-auto h-9 w-9 text-amber-400" />
        <h1 className="text-xl font-bold text-white">{copy.restrictedTitle}</h1>
        <p className="text-sm text-slate-400">{copy.restrictedBody(currentUser.email)}</p>
      </div>
    );
  }

  const updateRule = async (rule: DetectionRuleRow, patch: Partial<DetectionRuleRow>) => {
    if (!authToken) return;
    setNotice(null);
    setError(null);
    try {
      const { res, data: json } = await apiJson(`/api/admin/rules/${rule.ruleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        setError(lang === 'en' ? json.error || copy.genericError : copy.genericError);
        return;
      }
      setNotice(copy.updatedRule(rule.ruleId));
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error && lang === 'en' ? err.message : copy.genericError);
    }
  };

  const reviewReport = async (id: number, status: 'verified' | 'rejected' | 'unverified') => {
    if (!authToken) return;
    setNotice(null);
    setError(null);
    try {
      const { res, data: json } = await apiJson(`/api/admin/reports/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setError(lang === 'en' ? json.error || copy.genericError : copy.genericError);
        return;
      }
      setNotice(copy.updatedReport(id, localizeReportStatus(status, lang)));
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error && lang === 'en' ? err.message : copy.genericError);
    }
  };

  const exportVerifiedReports = async () => {
    if (!authToken) return;
    setError(null);
    try {
      const { res, data: json } = await apiJson('/api/admin/reports/export', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        setError(lang === 'en' ? json.error || copy.genericError : copy.genericError);
        return;
      }
      const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cyberguard-verified-reports.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error && lang === 'en' ? err.message : copy.genericError);
    }
  };

  const toggleUserRole = async (userId: number, currentRole: string) => {
    if (!authToken) return;
    setError(null);
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const { res, data: json } = await apiJson(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!res.ok) {
        setError(lang === 'en' ? json.error || copy.genericError : copy.genericError);
        return;
      }
      setNotice(copy.updatedUserRole(userId, nextRole === 'admin' ? copy.roleAdmin : copy.roleUser));
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error && lang === 'en' ? err.message : copy.genericError);
    }
  };

  const addDatasetSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !data?.datasets[0]) return;
    setError(null);
    try {
      const { res, data: json } = await apiJson(`/api/admin/datasets/${data.datasets[0].id}/samples`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          textContent: sampleText,
          label: sampleLabel,
          scamCategorySlug: sampleLabel === 'scam' ? 'banking' : 'legitimate',
          language: sampleLang,
          split: sampleSplit,
        }),
      });
      if (!res.ok) {
        setError(lang === 'en' ? json.error || copy.genericError : copy.genericError);
        return;
      }
      setSampleText('');
      setNotice(copy.addedSample);
      await loadAdmin();
    } catch (err) {
      setError(err instanceof Error && lang === 'en' ? err.message : copy.genericError);
    }
  };

  const rerunEvaluation = async () => {
    if (!authToken) return;
    setError(null);
    setNotice(copy.rerunStart);
    try {
      const { res, data: json } = await apiJson('/api/admin/research/rerun', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        setNotice(null);
        setError(lang === 'en' ? json.error || copy.rerunError : copy.rerunError);
        return;
      }
      setNotice(copy.rerunDone);
      await loadAdmin();
    } catch (err) {
      setNotice(null);
      setError(err instanceof Error && lang === 'en' ? err.message : copy.rerunError);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{copy.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={rerunEvaluation}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-700 transition-colors whitespace-nowrap self-start"
        >
          <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
          {copy.rerunBtn}
        </button>
      </div>

      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-[#0F182C] p-1">
        {(
          [
            { id: 'rules', label: copy.tabs.rules },
            { id: 'reports', label: copy.tabs.reports },
            { id: 'users', label: copy.tabs.users },
            { id: 'datasets', label: copy.tabs.datasets },
            { id: 'logs', label: copy.tabs.logs },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === item.id ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <p className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs text-cyan-200">
          {notice}
        </p>
      )}
      {error && (
        <p className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}

      {loading || !data ? (
        <div className="h-56 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse" />
      ) : (
        <>
          {tab === 'rules' && (
            <div className="glass-panel rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-3 pl-5 pr-3 font-medium">{copy.colRule}</th>
                      <th className="py-3 pr-3 font-medium">{copy.colLanguages}</th>
                      <th className="py-3 pr-3 text-right font-medium">{copy.colWeight}</th>
                      <th className="py-3 pr-5 text-right font-medium">{copy.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.rules.map((r) => {
                      const loc = localizeRule(r.ruleId, r.name, r.description, lang);
                      return (
                        <tr key={r.ruleId} className="hover:bg-slate-800/30">
                          <td className="py-3 pl-5 pr-3 max-w-md">
                            <p className="font-medium text-white">
                              <span className="font-mono text-xs text-cyan-400 mr-2">{r.ruleId}</span>
                              {loc.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">{loc.explanation}</p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-slate-300">
                            {r.supportedLanguages.map((code) => localizeLanguageName(code, lang)).join(', ')}
                          </td>
                          <td className="py-3 pr-3 text-right whitespace-nowrap">
                            <input
                              type="number"
                              aria-label={`${copy.colWeight} ${r.ruleId}`}
                              min={1}
                              max={60}
                              defaultValue={r.riskWeight}
                              onBlur={(e) => {
                                const next = Number(e.target.value);
                                if (next !== r.riskWeight && next >= 1 && next <= 60) {
                                  updateRule(r, { riskWeight: next });
                                }
                              }}
                              className="w-16 rounded border border-slate-700 bg-[#070D19] px-2 py-1 text-right font-mono text-xs text-white"
                            />
                          </td>
                          <td className="py-3 pr-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => updateRule(r, { isActive: !r.isActive })}
                              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                                r.isActive
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {r.isActive ? copy.active : copy.disabled}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={exportVerifiedReports}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-400" />
                  {copy.exportBtn}
                </button>
              </div>
              <div className="glass-panel rounded-xl divide-y divide-slate-800/70">
                {data.reports.map((rep) => (
                  <div key={rep.id} className="p-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1 max-w-2xl">
                      <p className="text-sm text-white">{rep.anonymizedMessage}</p>
                      <p className="text-xs text-slate-400">
                        {copy.reportLabel(rep.id)} · {localizeLanguageName(rep.language, lang)} ·{' '}
                        {localizeCategory(rep.scamCategorySlug, lang)} ·{' '}
                        <span
                          className={
                            rep.status === 'verified'
                              ? 'text-emerald-400'
                              : rep.status === 'rejected'
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }
                        >
                          {localizeReportStatus(rep.status, lang)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => reviewReport(rep.id, 'verified')}
                        className="rounded-md bg-emerald-600/25 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-600/40"
                      >
                        {copy.verifyBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewReport(rep.id, 'rejected')}
                        className="rounded-md bg-rose-600/25 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-600/40"
                      >
                        {copy.rejectBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="glass-panel rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-3 pl-5 pr-3 font-medium">{copy.colEmail}</th>
                      <th className="py-3 pr-3 font-medium">{copy.colProvider}</th>
                      <th className="py-3 pr-3 font-medium">{copy.colRole}</th>
                      <th className="py-3 pr-5 text-right font-medium">{copy.colAction}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pl-5 pr-3 text-white">{u.email}</td>
                        <td className="py-3 pr-3 text-xs text-slate-400">{u.authProvider}</td>
                        <td className="py-3 pr-3 text-xs font-mono text-cyan-300">
                          {u.role === 'admin' ? copy.roleAdmin : copy.roleUser}
                        </td>
                        <td className="py-3 pr-5 text-right">
                          <button
                            type="button"
                            onClick={() => toggleUserRole(u.id, u.role)}
                            className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                          >
                            {u.role === 'admin' ? copy.switchToUser : copy.switchToAdmin}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'datasets' && (
            <div className="space-y-5">
              <form onSubmit={addDatasetSample} className="glass-panel rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">
                  {copy.addSampleTitle(data.datasets[0]?.name || '')}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={sampleLabel}
                    onChange={(e) => setSampleLabel(e.target.value as 'scam' | 'legitimate')}
                    className="rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white"
                  >
                    <option value="scam">{copy.labelScam}</option>
                    <option value="legitimate">{copy.labelLegit}</option>
                  </select>
                  <select
                    value={sampleLang}
                    onChange={(e) => setSampleLang(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white"
                  >
                    {(['en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'] as const).map((l) => (
                      <option key={l} value={l}>
                        {localizeLanguageName(l, lang)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={sampleSplit}
                    onChange={(e) => setSampleSplit(e.target.value as 'train' | 'test')}
                    className="rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white"
                  >
                    <option value="train">{copy.splitTrain}</option>
                    <option value="test">{copy.splitTest}</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={sampleText}
                    onChange={(e) => setSampleText(e.target.value)}
                    placeholder={copy.samplePlaceholder}
                    className="flex-1 rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
                  >
                    {copy.addSampleBtn}
                  </button>
                </div>
              </form>

              <div className="glass-panel rounded-xl divide-y divide-slate-800/70 max-h-96 overflow-y-auto">
                {data.datasetSamples.map((s) => (
                  <div key={s.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                    <p className="text-slate-200 truncate">{s.textContent}</p>
                    <span className="font-mono text-slate-400 shrink-0">
                      {s.label === 'scam' ? copy.labelScam : copy.labelLegit} ·{' '}
                      {localizeLanguageName(s.language, lang)} ·{' '}
                      {s.split === 'train' ? copy.splitTrain : copy.splitTest}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'logs' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="glass-panel rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">{copy.auditLogsTitle}</h2>
                <div className="divide-y divide-slate-800/70 max-h-80 overflow-y-auto">
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="py-2.5 text-xs">
                      <p className="text-slate-200">{log.summary}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {log.action} · {log.actorRole} · {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">{copy.threatLogsTitle}</h2>
                <div className="divide-y divide-slate-800/70 max-h-80 overflow-y-auto">
                  {data.threatIntelLogs.map((item) => (
                    <div key={item.id} className="py-2.5 text-xs flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-slate-200">{item.normalizedHost}</p>
                        <p className="text-[11px] text-slate-500">{new Date(item.checkedAt).toLocaleString()}</p>
                      </div>
                      <span className="font-mono text-[11px] text-cyan-300">
                        {item.status} · {item.staticRiskScore}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
