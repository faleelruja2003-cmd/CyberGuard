import React, { useState } from 'react';
import { X, Mail, Lock, User, KeyRound, ShieldCheck } from 'lucide-react';
import { signInWithGooglePopup } from '../lib/firebase.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import { AUTH_COPY } from '../lib/i18nContent.ts';
import { localizeLanguageOption } from '../lib/i18nResults.ts';
import type { AuthUser } from '../types/app.ts';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthenticated }) => {
  const { lang, setLang } = useLanguage();
  const copy = AUTH_COPY[lang];
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'si' | 'ta'>(lang);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!open) return null;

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
      onClose();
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
        onClose();
      } else if (mode === 'register') {
        const { res, data } = await apiJson('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName, preferredLanguage }),
        });
        if (!res.ok) throw new Error(data.error || 'Registration failed.');
        setLang(preferredLanguage);
        onAuthenticated(data.token, data.user);
        onClose();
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700/60 bg-[#0F182C] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-dialog-title" className="text-xl font-semibold text-white">
              {mode === 'login' && copy.loginTitle}
              {mode === 'register' && copy.registerTitle}
              {mode === 'forgot' && copy.forgotTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {mode === 'login' && copy.loginSub}
              {mode === 'register' && copy.registerSub}
              {mode === 'forgot' && copy.forgotSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-1 rounded-lg bg-[#070D19] p-1">
          {(['login', 'register', 'forgot'] as AuthMode[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
                setInfo(null);
              }}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === tab
                  ? 'bg-sky-500/20 text-sky-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'login' ? copy.tabLogin : tab === 'register' ? copy.tabRegister : copy.tabForgot}
            </button>
          ))}
        </div>

        {mode !== 'forgot' && (
          <div className="mt-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-600/70 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700/80 disabled:opacity-60 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              {copy.googleBtn}
            </button>
            <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
              <div className="h-px flex-1 bg-slate-800" />
              <span>{copy.orEmail}</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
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
                  className="w-full rounded-lg border border-slate-700 bg-[#070D19] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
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
                className="w-full rounded-lg border border-slate-700 bg-[#070D19] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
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
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? copy.pwRegisterPlaceholder : copy.pwLoginPlaceholder}
                  className="w-full rounded-lg border border-slate-700 bg-[#070D19] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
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
                className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              >
                <option value="en">{localizeLanguageOption('en', lang)}</option>
                <option value="si">{localizeLanguageOption('si', lang)}</option>
                <option value="ta">{localizeLanguageOption('ta', lang)}</option>
              </select>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60 transition-colors"
          >
            {mode === 'forgot' && <KeyRound className="h-4 w-4" />}
            {loading
              ? copy.waiting
              : mode === 'login'
                ? copy.submitLogin
                : mode === 'register'
                  ? copy.submitRegister
                  : copy.submitForgot}
          </button>
        </form>
      </div>
    </div>
  );
};
