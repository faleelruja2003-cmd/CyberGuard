import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, FlaskConical, Server } from 'lucide-react';
import { LANGUAGE_LABELS, type EvaluationRow } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface ResearchResponse {
  modelVersions: Array<{
    id: number;
    versionTag: string;
    architecture: string;
    description: string;
    isIllustrative: boolean;
    trainedAt: string;
  }>;
  evaluations: EvaluationRow[];
  datasets: Array<{
    id: number;
    name: string;
    sourceType: string;
    sampleCount: number;
    description: string;
  }>;
  splitSummary: {
    train: number;
    test: number;
    scam: number;
    legitimate: number;
  };
  corpusStatsByLanguage: Array<{
    language: string;
    train: number;
    test: number;
    total: number;
  }>;
}

const APPROACH_LABELS: Record<string, string> = {
  rule_based: 'Rule-Based (R01–R12)',
  ml_tfidf_logreg: 'ML (TF-IDF + LogReg)',
  hybrid: 'Hybrid (Rules + ML)',
};

export const ResearchView: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<ResearchResponse | null>(null);
  const [slice, setSlice] = useState('all');
  const [tab, setTab] = useState<'evaluation' | 'architecture'>('evaluation');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiJson<ResearchResponse & { error?: string }>('/api/research/evaluations')
      .then(({ res, data: json }) => {
        if (!res.ok) throw new Error(json.error || 'Could not load evaluation metrics.');
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load evaluation metrics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sliceRows = useMemo(() => {
    if (!data) return [];
    return data.evaluations.filter((e) => e.languageSlice === slice);
  }, [data, slice]);

  const hybridRow = sliceRows.find((r) => r.approach === 'hybrid');

  const chartData = useMemo(() => {
    if (!data) return [];
    return ['all', 'en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'].map((code) => {
      const subset = data.evaluations.filter((e) => e.languageSlice === code);
      const getF1 = (app: string) => subset.find((s) => s.approach === app)?.f1Score ?? 0;
      return {
        name: code === 'all' ? 'All Held-Out' : LANGUAGE_LABELS[code] || code,
        Rules: getF1('rule_based'),
        ML: getF1('ml_tfidf_logreg'),
        Hybrid: getF1('hybrid'),
      };
    });
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {t.research.title}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t.research.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0F182C] p-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setTab('evaluation')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === 'evaluation' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            {t.research.tabEval}
          </button>
          <button
            type="button"
            onClick={() => setTab('architecture')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === 'architecture' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Server className="h-3.5 w-3.5" />
            {t.research.tabArch}
          </button>
        </div>
      </div>

      {tab === 'evaluation' ? (
        loading ? (
          <div className="h-64 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse" />
        ) : error || !data ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
            {error || 'Evaluation metrics are currently unavailable.'}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Transparency notice */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-200">
                  Measured on Illustrative Research Corpus (Zero Data Leakage)
                </p>
                <p className="mt-1">
                  All numbers below are genuinely computed by running our Rule Engine and in-process
                  TF-IDF + Logistic Regression model on the held-out <span className="font-mono">{data.splitSummary.test}-message test split</span>{' '}
                  (trained strictly on the separate <span className="font-mono">{data.splitSummary.train}-message train split</span>).
                  Because individual language slices are small, accuracy varies across languages—expand
                  with larger labelled Sri Lankan datasets before citing production-level accuracy.
                </p>
              </div>
            </div>

            {/* Slice Filter */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0F182C] p-1.5">
              {['all', 'en', 'si', 'ta', 'singlish', 'tanglish', 'mixed'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSlice(code)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    slice === code
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {code === 'all' ? t.research.allLanguages : LANGUAGE_LABELS[code]}
                </button>
              ))}
            </div>

            {/* Comparison Metrics Table */}
            <div className="glass-panel rounded-xl p-5 overflow-hidden">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-white">
                  Approach Comparison — {slice === 'all' ? 'All Languages' : LANGUAGE_LABELS[slice]}
                </h2>
                {sliceRows[0] && (
                  <span className="text-xs font-mono text-slate-400">
                    n = {sliceRows[0].sampleCount} held-out test samples
                    {sliceRows[0].sampleCount < 15 ? ' · Low sample size' : ''}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">Approach</th>
                      <th className="py-2.5 pr-3 text-right font-medium">Accuracy</th>
                      <th className="py-2.5 pr-3 text-right font-medium">Precision</th>
                      <th className="py-2.5 pr-3 text-right font-medium">Recall</th>
                      <th className="py-2.5 pr-3 text-right font-medium">F1-Score</th>
                      <th className="py-2.5 pr-3 text-right font-medium">FPR</th>
                      <th className="py-2.5 text-right font-medium">FNR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {sliceRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-800/35">
                        <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">
                          {APPROACH_LABELS[row.approach] || row.approach}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-200 tabular-nums">
                          {row.accuracy}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-200 tabular-nums">
                          {row.precisionScore}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-200 tabular-nums">
                          {row.recallScore}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono font-semibold text-cyan-300 tabular-nums">
                          {row.f1Score}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-400 tabular-nums">
                          {row.falsePositiveRate}%
                        </td>
                        <td className="py-3 text-right font-mono text-slate-400 tabular-nums">
                          {row.falseNegativeRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Chart + Confusion Matrix */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="glass-panel rounded-xl p-5 lg:col-span-8">
                <h2 className="text-base font-semibold text-white mb-4">
                  F1-Score by Language Slice
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid stroke="rgba(148,163,184,0.1)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#CBD5E1', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F182C',
                          border: '1px solid rgba(148,163,184,0.2)',
                          borderRadius: '8px',
                          color: '#F1F5F9',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
                      <Bar dataKey="Rules" fill="#64748B" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="ML" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Hybrid" fill="#06B6D4" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel rounded-xl p-5 lg:col-span-4 space-y-4">
                <h2 className="text-base font-semibold text-white">
                  Hybrid Confusion Matrix
                </h2>
                {hybridRow && (
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-4">
                      <p className="text-xs text-emerald-300">True Positive</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                        {hybridRow.truePositives}
                      </p>
                      <p className="text-[11px] text-slate-400">Scam caught</p>
                    </div>
                    <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-4">
                      <p className="text-xs text-rose-300">False Positive</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                        {hybridRow.falsePositives}
                      </p>
                      <p className="text-[11px] text-slate-400">Safe flagged</p>
                    </div>
                    <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-4">
                      <p className="text-xs text-amber-300">False Negative</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                        {hybridRow.falseNegatives}
                      </p>
                      <p className="text-[11px] text-slate-400">Scam missed</p>
                    </div>
                    <div className="rounded-lg border border-sky-500/35 bg-sky-500/10 p-4">
                      <p className="text-xs text-sky-300">True Negative</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                        {hybridRow.trueNegatives}
                      </p>
                      <p className="text-[11px] text-slate-400">Safe cleared</p>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-800 pt-3">
                  <p className="text-xs font-medium text-slate-300 mb-2">Corpus Split by Language</p>
                  <div className="space-y-1 text-xs font-mono text-slate-400">
                    {data.corpusStatsByLanguage.map((s) => (
                      <div key={s.language} className="flex justify-between">
                        <span className="font-sans text-slate-300">{LANGUAGE_LABELS[s.language]}</span>
                        <span className="tabular-nums">
                          {s.train} train / {s.test} test
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="glass-panel rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">Runtime Architecture</h2>
            <p className="text-sm leading-relaxed text-slate-300">
              This interactive web app runs full-stack on React, TypeScript, Tailwind CSS, Express,
              and PostgreSQL (Supabase / Cloud SQL with Drizzle ORM), executing real in-process hybrid
              detection (R01–R12 context-aware rules + TF-IDF Logistic Regression).
            </p>
            <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
              <li>• 14 relational PostgreSQL tables with foreign keys, indexes, and timestamps.</li>
              <li>• Modular <span className="font-mono text-cyan-300">ScamClassifier</span> interface ready to plug in a Python FastAPI service via <span className="font-mono">PYTHON_ML_API_URL</span>.</li>
              <li>• Server-side Google Safe Browsing v4 proxy layer with strict timeout and honest unavailable states.</li>
              <li>• Dual auth supporting Google Sign-In (Firebase Admin verification) and scrypt-hashed email/password accounts.</li>
            </ul>
          </div>

          <div className="glass-panel rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-white">Companion Python FastAPI Package</h2>
            <p className="text-sm leading-relaxed text-slate-300">
              A ready-to-deploy companion backend lives in <span className="font-mono text-cyan-300">python_backend/</span>{' '}
              for external research hosting on Render or Railway with scikit-learn (TF-IDF + Logistic Regression / Linear SVM) and optional Hugging Face XLM-RoBERTa support.
            </p>
            <div className="rounded-lg bg-[#070D19] p-3.5 font-mono text-xs text-slate-300 space-y-1">
              <p>python_backend/main.py — FastAPI REST endpoints</p>
              <p>python_backend/ml_pipeline.py — sklearn TF-IDF + LogReg &amp; SVM</p>
              <p>python_backend/safe_browsing.py — Safe Browsing v4 client</p>
              <p>python_backend/schema.sql — Portable PostgreSQL DDL</p>
              <p>python_backend/DEPLOYMENT.md — Vercel + Render setup guide</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
