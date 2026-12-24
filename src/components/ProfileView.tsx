import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, UserCircle } from 'lucide-react';
import type { AuthUser, UserProfile } from '../types/app.ts';
import { apiJson } from '../lib/api.ts';
import { useLanguage } from '../lib/i18n.tsx';
import { localizeLanguageOption } from '../lib/i18nResults.ts';

interface ProfileViewProps {
  authToken: string | null;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onProfileUpdated: (name: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  authToken,
  currentUser,
  onOpenAuth,
  onLogout,
  onProfileUpdated,
}) => {
  const { lang, setLang, t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile>({
    displayName: currentUser?.displayName || '',
    preferredLanguage: lang,
    district: '',
    saveHistoryConsent: true,
    anonymizeStoredMessages: true,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authToken) return;
    let active = true;
    apiJson('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` } })
      .then(({ res, data: json }) => {
        if (!active || !res.ok || !json.profile) return;
        const nextLang = (json.profile.preferredLanguage || 'en') as 'en' | 'si' | 'ta';
        setProfile({
          displayName: json.profile.displayName || currentUser?.displayName || '',
          preferredLanguage: nextLang,
          district: json.profile.district || '',
          saveHistoryConsent: Boolean(json.profile.saveHistoryConsent),
          anonymizeStoredMessages: Boolean(json.profile.anonymizeStoredMessages),
        });
        setLang(nextLang);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load profile.');
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  if (!currentUser) {
    return (
      <div className="glass-panel rounded-xl p-10 text-center max-w-md mx-auto space-y-4">
        <UserCircle className="mx-auto h-10 w-10 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">{t.profile.signInTitle}</h1>
        <p className="text-sm text-slate-400">
          {t.profile.signInBody}
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
        >
          {t.profile.signInBtn}
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const { res, data: json } = await apiJson('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        setError(json.error || 'Could not save profile preferences.');
        return;
      }
      setMessage(t.profile.savedMsg);
      setLang(profile.preferredLanguage);
      onProfileUpdated(profile.displayName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">{t.profile.title}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {currentUser.email} ·{' '}
            {currentUser.role === 'admin'
              ? lang === 'ta'
                ? 'நிர்வாகி'
                : lang === 'si'
                  ? 'පරිපාලක'
                  : 'Administrator'
              : lang === 'ta'
                ? 'சாதாரண பயனர்'
                : lang === 'si'
                  ? 'සාමාන්‍ය පරිශීලක'
                  : 'Normal User'}{' '}
            ·{' '}
            {currentUser.authProvider === 'firebase'
              ? lang === 'ta'
                ? 'Google உள்நுழைவு'
                : lang === 'si'
                  ? 'Google පිවිසුම'
                  : 'Google Sign-In'
              : lang === 'ta'
                ? 'மின்னஞ்சல் கணக்கு'
                : lang === 'si'
                  ? 'විද්‍යුත් තැපැල් ගිණුම'
                  : 'Email Account'}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          <LogOut className="h-4 w-4" />
          {t.signOut}
        </button>
      </div>

      <form onSubmit={handleSave} className="glass-panel rounded-xl p-6 space-y-4">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium text-slate-300 mb-1.5">
            {t.profile.displayName}
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={profile.displayName}
            onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-lang" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.profile.preferredLanguage}
            </label>
            <select
              id="prof-lang"
              value={profile.preferredLanguage}
              onChange={(e) => {
                const next = e.target.value as 'en' | 'si' | 'ta';
                setProfile({ ...profile, preferredLanguage: next });
                setLang(next);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3 py-2 text-sm text-white"
            >
              <option value="en">{localizeLanguageOption('en', lang)}</option>
              <option value="si">{localizeLanguageOption('si', lang)}</option>
              <option value="ta">{localizeLanguageOption('ta', lang)}</option>
            </select>
          </div>
          <div>
            <label htmlFor="prof-district" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.profile.district}
            </label>
            <input
              id="prof-district"
              type="text"
              value={profile.district || ''}
              onChange={(e) => setProfile({ ...profile, district: e.target.value })}
              placeholder={
                lang === 'ta'
                  ? 'எ.கா. கொழும்பு, கண்டி, யாழ்ப்பாணம்'
                  : lang === 'si'
                    ? 'උදා: කොළඹ, මහනුවර, යාපනය'
                    : 'e.g. Colombo, Kandy, Jaffna'
              }
              className="w-full rounded-lg border border-slate-700 bg-[#070D19] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-800 pt-4 text-xs text-slate-300">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.saveHistoryConsent}
              onChange={(e) => setProfile({ ...profile, saveHistoryConsent: e.target.checked })}
              className="h-4 w-4 rounded border-slate-600 bg-[#070D19]"
            />
            {t.profile.saveConsent}
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.anonymizeStoredMessages}
              onChange={(e) => setProfile({ ...profile, anonymizeStoredMessages: e.target.checked })}
              className="h-4 w-4 rounded border-slate-600 bg-[#070D19]"
            />
            {t.profile.anonymizeConsent}
          </label>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}
        {message && (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
        >
          {saving ? t.profile.savingBtn : t.profile.saveBtn}
        </button>
      </form>
    </div>
  );
};
