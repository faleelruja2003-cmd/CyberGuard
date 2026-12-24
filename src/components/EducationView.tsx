import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { EDU_PHISHING_IMG, EDU_URL_IMG, type EducationModule } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';

export const EducationView: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const [modules, setModules] = useState<EducationModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiJson('/api/education')
      .then(({ res, data: json }) => {
        if (!res.ok) throw new Error(json.error || 'Could not load safety modules.');
        if (active) setModules(json.modules ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load safety modules.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {t.education.title}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t.education.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0F182C] border border-slate-800 p-1 shrink-0 self-start">
          {(
            [
              { code: 'en', label: 'English' },
              { code: 'si', label: 'සිංහල' },
              { code: 'ta', label: 'தமிழ்' },
            ] as const
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                lang === item.code
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Learning Highlights */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-panel overflow-hidden rounded-xl">
          <div className="relative h-48 w-full overflow-hidden bg-[#070D19]">
            <img
              src={EDU_PHISHING_IMG}
              alt="Smartphone phishing message inspection visual"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F182C] via-[#0F182C]/30 to-transparent" />
          </div>
          <div className="p-5">
            <h2 className="text-base font-semibold text-white">
              {lang === 'en'
                ? 'Inspect Before You Tap'
                : lang === 'si'
                  ? 'ක්ලික් කිරීමට පෙර පරීක්ෂා කරන්න'
                  : 'கிளிக் செய்வதற்கு முன் சரிபார்க்கவும்'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {lang === 'en'
                ? 'Scammers rely on panic and curiosity. Take 15 seconds to verify urgent bank, prize, or courier messages independently.'
                : lang === 'si'
                  ? 'වංචාකරුවන් හදිසි බිය මවා ක්‍රියා කරයි. ඕනෑම බැංකු හෝ ත්‍යාග පණිවිඩයක් වෙනම තහවුරු කරගන්න.'
                  : 'மோசடியாளர்கள் அவசர பயத்தை உருவாக்குகின்றனர். எந்தவொரு வங்கி அல்லது பரிசு செய்தியையும் தனியாக உறுதிப்படுத்தவும்.'}
            </p>
          </div>
        </div>

        <div className="glass-panel overflow-hidden rounded-xl">
          <div className="relative h-48 w-full overflow-hidden bg-[#070D19]">
            <img
              src={EDU_URL_IMG}
              alt="Secure browser lock and link inspection illustration"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F182C] via-[#0F182C]/30 to-transparent" />
          </div>
          <div className="p-5">
            <h2 className="text-base font-semibold text-white">
              {lang === 'en'
                ? 'Verify the Real Domain Name'
                : lang === 'si'
                  ? 'සැබෑ වෙබ් ලිපිනය තහවුරු කරගන්න'
                  : 'உண்மையான இணைய முகவரியை உறுதிப்படுத்தவும்'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {lang === 'en'
                ? 'A padlock icon only means traffic is encrypted—it does not guarantee a phishing website is genuine.'
                : lang === 'si'
                  ? 'ඉබි යතුරු ලකුණ තිබූ පමණින් වෙබ් අඩවිය ආරක්ෂිත යැයි නිගමනය කළ නොහැක. සම්පූර්ණ වෙබ් නාමය පරීක්ෂා කරන්න.'
                  : 'பூட்டுச் சின்னம் இருப்பதால் மட்டும் தளம் உண்மையானது என அர்த்தமல்ல. முழு டொமைன் பெயரையும் சரிபார்க்கவும்.'}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-xl border border-slate-800 bg-slate-900/50 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {lang === 'ta'
            ? 'பாதுகாப்பு தொகுதிகளை ஏற்ற முடியவில்லை.'
            : lang === 'si'
              ? 'ආරක්ෂක මොඩියුල පූරණය කළ නොහැකි විය.'
              : error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {modules.map((mod) => {
            const title = lang === 'en' ? mod.titleEn : lang === 'si' ? mod.titleSi : mod.titleTa;
            const summary = lang === 'en' ? mod.summaryEn : lang === 'si' ? mod.summarySi : mod.summaryTa;
            const steps = lang === 'en' ? mod.stepsEn : lang === 'si' ? mod.stepsSi : mod.stepsTa;
            return (
              <article key={mod.slug} className="glass-panel rounded-xl p-6 space-y-3">
                <p className="text-xs text-cyan-400">
                  0{mod.topicOrder}. {t.education.labels[mod.exampleLabel] || mod.exampleLabel}
                </p>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{summary}</p>
                <ul className="space-y-2 border-t border-slate-800 pt-3">
                  {steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
