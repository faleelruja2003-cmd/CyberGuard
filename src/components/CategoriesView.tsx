import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { ScamCategoryItem } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  CATEGORY_CONTENT,
  localizeCategorySeverityLabel,
  localizeIllustrativeExample,
} from '../lib/i18nContent.ts';

export const CategoriesView: React.FC = () => {
  const { lang, t } = useLanguage();
  const [categories, setCategories] = useState<ScamCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiJson('/api/categories')
      .then(({ res, data: json }) => {
        if (!res.ok) throw new Error(json.error || 'Could not load scam categories.');
        if (active) setCategories(json.categories ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load scam categories.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const localizedError =
    error && lang !== 'en'
      ? lang === 'ta'
        ? 'மோசடி வகைகளை ஏற்ற முடியவில்லை.'
        : 'වංචා වර්ග පූරණය කළ නොහැකි විය.'
      : error;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {t.categories.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.categories.subtitle}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse" />
          ))}
        </div>
      ) : localizedError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {localizedError}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {categories.map((cat) => {
            const loc = lang === 'en' ? null : CATEGORY_CONTENT[lang][cat.slug];
            const name = loc?.name || cat.name;
            const description = loc?.description || cat.description;
            const warningSigns = loc?.warningSigns || cat.warningSigns;
            const preventionAdvice = loc?.preventionAdvice || cat.preventionAdvice;
            return (
              <article key={cat.slug} className="glass-panel rounded-xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-cyan-400">
                      {localizeCategorySeverityLabel(cat.severityLevel, lang)}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-white">{name}</h2>
                  </div>
                  <ShieldAlert className="h-5 w-5 shrink-0 text-slate-500" />
                </div>

                <p className="text-sm leading-relaxed text-slate-300">{description}</p>

                <div className="space-y-1.5 border-t border-slate-800 pt-3">
                  <h3 className="text-xs font-semibold text-slate-200">{t.categories.warningSigns}</h3>
                  <ul className="space-y-1 text-xs text-slate-400">
                    {warningSigns.map((sign, i) => (
                      <li key={i}>• {sign}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-slate-200">{t.categories.examplePatterns}</h3>
                  <div className="space-y-1.5">
                    {cat.examplePatterns.map((ex, i) => (
                      <p
                        key={i}
                        className="rounded-md bg-[#070D19] px-3 py-2 font-mono text-[11px] leading-relaxed text-amber-200/90"
                      >
                        {localizeIllustrativeExample(ex, lang)}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-slate-800 pt-3">
                  <h3 className="text-xs font-semibold text-emerald-300">{t.categories.preventionAdvice}</h3>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {preventionAdvice.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
