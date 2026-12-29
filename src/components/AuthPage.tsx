import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { signInWithGooglePopup } from '../lib/firebase.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage, type UiLanguage } from '../lib/i18n.tsx';
import { AUTH_COPY, AUTH_PANEL_COPY } from '../lib/i18nContent.ts';
import { localizeLanguageOption } from '../lib/i18nResults.ts';
import { Logo } from './Logo.tsx';
import { getAssetImage } from '../lib/images.ts';
import type { AuthUser } from '../types/app.ts';

const authPortalImg =
  getAssetImage('auth_security_portal_1798530023811.jpg') ??
  getAssetImage('cyberguard_hero_shield_1797665355674.jpg');

export type AuthMode = 'login' | 'register' | 'forgot';

interface AuthPageProps {
  initialMode?: AuthMode;
  returnLabel: 'home' | 'dashboard';
  onBack: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
}

const POINT_ICONS = [Layers, Lock, ShieldCheck];

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  returnLabel,
  onBack,
  onAuthenticated,
}) => {
  const { lang, setLang } = useLanguage();
  const copy = AUTH_COPY[lang];
  const panel = AUTH_PANEL_COPY[lang];

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'si' | 'ta'>(lang);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setInfo(null);
  }, [initialMode]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setInfo(null);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const cred = await signInWithGooglePopup();
      const idToken = await cred.user.getIdToken();
      const { res, data } = await apiJson('/api/auth/me', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) throw new Error(data.error || 'Could not verify Google sign-in.');
      onAuthenticated(idToken, data.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === 'ta'
            ? 'Google உள்நுழைவு ரத்து செய்யப்பட்டது அல்லது தோல்வியடைந்தது.'
            : lang === 'si'
              ? 'Google පිවිසුම අවලංගු කරන ලදී හෝ අසාර්ථක විය.'
              : 'Google Sign-In was cancelled or failed.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const { res, data } = await apiJson('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) throw new Error(data.error || 'Sign-in failed.');
        onAuthenticated(data.token, data.user);
      } else if (mode === 'register') {
        const { res, data } = await apiJson('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName, preferredLanguage }),
        });
        if (!res.ok) throw new Error(data.error || 'Registration failed.');
        setLang(preferredLanguage);
        onAuthenticated(data.token, data.user);
      } else {
        const { res, data } = await apiJson('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error(data.error || 'Password reset request failed.');
        setInfo(data.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 grid lg:grid-cols-12">
      {/* Left Cybersecurity Visual Illustration Panel */}
      <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden border-r border-slate-800/80 p-10 xl:p-14 bg-[#070D19]">
        {/* CSS Fallback Gradient */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(6,182,212,0.18),transparent_60%),linear-gradient(160deg,#070d19_0%,#0c1730_55%,#070d19_100%)]"
          aria-hidden="true"
        />
        {authPortalImg && (
          <img
            src={authPortalImg}
            alt="Layered dark glass cryptographic vault with cyan circuit veins"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-85 cg-ken-burns"
          />
        )}
        {/* Navy gradient scrim */}
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,25,0.82)_0%,rgba(7,13,25,0.34)_40%,rgba(7,13,25,0.92)_100%)]"
          aria-hidden="true"
        />

        {/* Subtle rotating ring accent */}
        <svg
          viewBox="0 0 360 360"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 h-[420px] w-[420px] opacity-30"
        >
          <circle
            cx="180"
            cy="180"
            r="160"
            stroke="#22D3EE"
            strokeWidth="0.9"
            strokeDasharray="8 14"
            className="cg-orbit-slow"
          />
          <circle
            cx="180"
            cy="180"
            r="122"
            stroke="#3B82F6"
            strokeWidth="0.9"
            strokeDasharray="36 22"
            className="cg-orbit-reverse"
          />
        </svg>

        {/* Top Brand Logo */}
        <div className="relative z-10">
          <button
            type="button"
            onClick={onBack}
            className="focus:outline-none"
            aria-label="CyberGuard Home"
          >
            <Logo />
          </button>
        </div>

        {/* Bottom Editorial Security Highlights */}
        <div className="relative z-10 max-w-lg">
          <h2 className="text-3xl font-bold tracking-tight text-white leading-snug">
            {panel.panelHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{panel.panelBody}</p>

          <div className="mt-8 space-y-5">
            {panel.panelPoints.map((pt, idx) => {
              const Icon = POINT_ICONS[idx] || ShieldCheck;
              return (
                <div key={pt.title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/25 bg-[#0B1426]/80 text-cyan-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{pt.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{pt.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-8 pt-6 border-t border-slate-700/60 text-xs text-slate-400">
            {panel.footerNote}
          </p>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <div className="cyber-backdrop lg:col-span-6 flex flex-col justify-between min-h-screen px-5 py-6 sm:px-10 lg:px-14">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{returnLabel === 'dashboard' ? panel.backToDashboard : panel.backToHome}</span>
          </button>

          <div
            className="inline-flex items-center gap-0.5 rounded-lg border border-slate-700/80 bg-[#0F182C] p-0.5"
            role="group"
            aria-label="Interface language"
          >
            <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-slate-400 hidden sm:inline" aria-hidden="true" />
            {(
              [
                { code: 'en', label: 'EN', title: 'English' },
                { code: 'si', label: 'සිං', title: 'සිංහල' },
                { code: 'ta', label: 'தமி', title: 'தமிழ்' },
              ] as Array<{ code: UiLanguage; label: string; title: string }>
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                title={item.title}
                aria-label={item.title}
                aria-pressed={lang === item.code}
                onClick={() => setLang(item.code)}
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  lang === item.code
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Centered Modern Form Card */}
        <div className="my-10 mx-auto w-full max-w-md cg-fade-up">
          <div className="mb-6 lg:hidden flex justify-center">
            <Logo />
          </div>

          <div className="relative glass-panel rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40 overflow-hidden">
            {/* Subtle top cyan-blue highlight hairline */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
              aria-hidden="true"
            />

            <div key={mode} className="cg-fade-up">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {mode === 'login' && copy.loginTitle}
                {mode === 'register' && copy.registerTitle}
                {mode === 'forgot' && copy.forgotTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">
                {mode === 'login' && copy.loginSub}
                {mode === 'register' && copy.registerSub}
                {mode === 'forgot' && copy.forgotSub}
              </p>
            </div>

            {/* Segmented Auth Mode Tabs */}
            <div className="mt-6 flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070D19] p-1">
              {(['login', 'register', 'forgot'] as AuthMode[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    mode === tab
                      ? 'bg-sky-600/25 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'login' ? copy.tabLogin : tab === 'register' ? copy.tabRegister : copy.tabForgot}
                </button>
              ))}
            </div>

            {mode !== 'forgot' && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-600/70 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-white hover:border-cyan-400/50 hover:bg-slate-700/80 disabled:opacity-60 transition-colors"
                >
                  <svg
                    className="h-[18px] w-[18px] shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                    />
                  </svg>
                  {copy.googleBtn}
                </button>
                <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
                  <div className="h-px flex-1 bg-slate-800" />
                  <span>{copy.orEmail}</span>
                  <div className="h-px flex-1 bg-slate-800" />
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    {copy.fullName}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      className="cg-input-glow w-full rounded-lg border border-slate-700 bg-[#070D19] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {copy.email}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="cg-input-glow w-full rounded-lg border border-slate-700 bg-[#070D19] py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                    {copy.password}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={mode === 'register' ? 8 : 1}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? copy.pwRegisterPlaceholder : copy.pwLoginPlaceholder}
                      className="cg-input-glow w-full rounded-lg border border-slate-700 bg-[#070D19] py-2.5 pl-9 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? panel.hidePassword : panel.showPassword}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-lang" className="block text-xs font-medium text-slate-300 mb-1.5">
                    {copy.prefLang}
                  </label>
                  <select
                    id="auth-lang"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'si' | 'ta')}
                    className="cg-input-glow w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2.5 text-sm text-white focus:outline-none transition-all"
                  >
                    <option value="en">{localizeLanguageOption('en', lang)}</option>
                    <option value="si">{localizeLanguageOption('si', lang)}</option>
                    <option value="ta">{localizeLanguageOption('ta', lang)}</option>
                  </select>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  {error}
                </div>
              )}
              {info && (
                <div
                  role="status"
                  className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-cyan-200"
                >
                  {info}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-900/30 hover:bg-sky-500 disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : mode === 'forgot' ? (
                  <KeyRound className="h-4 w-4" />
                ) : null}
                {loading
                  ? copy.waiting
                  : mode === 'login'
                    ? copy.submitLogin
                    : mode === 'register'
                      ? copy.submitRegister
                      : copy.submitForgot}
              </button>
            </form>

            {/* Bottom contextual mode toggle */}
            {mode !== 'forgot' && (
              <p className="mt-6 text-center text-xs text-slate-400">
                {mode === 'login' ? panel.switchToRegister : panel.switchToLogin}{' '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {mode === 'login' ? panel.switchToRegisterLink : panel.switchToLoginLink}
                </button>
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 lg:hidden">{panel.footerNote}</p>
        <div className="hidden lg:block h-4" />
      </div>
    </div>
  );
};
