import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  Flag,
  FlaskConical,
  Globe,
  LayoutDashboard,
  Link2,
  Menu,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signOutFirebase } from './lib/firebase.ts';
import { apiJson } from './lib/api.ts';
import { useLanguage, type UiLanguage } from './lib/i18n.tsx';
import { Logo } from './components/Logo.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { AuthPage, type AuthMode } from './components/AuthPage.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { MessageScannerView } from './components/MessageScannerView.tsx';
import { UrlScannerView } from './components/UrlScannerView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { CategoriesView } from './components/CategoriesView.tsx';
import { EducationView } from './components/EducationView.tsx';
import { ReportScamView } from './components/ReportScamView.tsx';
import { ResearchView } from './components/ResearchView.tsx';
import { AdminView } from './components/AdminView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import type { AuthUser, ViewId } from './types/app.ts';

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'core' | 'learn' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'core' },
  { id: 'message-scanner', label: 'Message Scanner', icon: MessageSquareWarning, group: 'core' },
  { id: 'url-scanner', label: 'URL Checker', icon: Link2, group: 'core' },
  { id: 'history', label: 'Scan History', icon: Clock, group: 'core' },
  { id: 'categories', label: 'Scam Categories', icon: ShieldAlert, group: 'learn' },
  { id: 'education', label: 'Safety Learning', icon: BookOpen, group: 'learn' },
  { id: 'report', label: 'Report a Scam', icon: Flag, group: 'learn' },
  { id: 'research', label: 'Research & Eval', icon: FlaskConical, group: 'system' },
  { id: 'admin', label: 'Admin Console', icon: ShieldCheck, group: 'system' },
  { id: 'profile', label: 'Profile', icon: UserCircle, group: 'system' },
];

type PageMode = 'landing' | 'auth' | 'app';

function getInitialRoute(): { pageMode: PageMode; authMode: AuthMode } {
  if (typeof window === 'undefined') return { pageMode: 'landing', authMode: 'login' };
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (params.get('autostart') === '1' || hash === 'dashboard' || hash === 'app') {
    return { pageMode: 'app', authMode: 'login' };
  }
  if (hash === 'signup' || hash === 'register') {
    return { pageMode: 'auth', authMode: 'register' };
  }
  if (hash === 'login' || hash === 'signin') {
    return { pageMode: 'auth', authMode: 'login' };
  }
  return { pageMode: 'landing', authMode: 'login' };
}

export default function App() {
  const { lang, setLang, t } = useLanguage();
  const initialRoute = getInitialRoute();
  const [pageMode, setPageMode] = useState<PageMode>(initialRoute.pageMode);
  const [authMode, setAuthMode] = useState<AuthMode>(initialRoute.authMode);
  const [authReturnTo, setAuthReturnTo] = useState<'landing' | 'app'>('landing');
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Tokens live strictly in React memory (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [pendingUrl, setPendingUrl] = useState('');

  // Sync Firebase Auth session when user signs in via Google
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      try {
        const token = await fbUser.getIdToken();
        const { res, data } = await apiJson('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && data.user) {
          setAuthToken(token);
          setCurrentUser(data.user);
        }
      } catch {
        // Ignore silent background sync errors
      }
    });
    return () => unsub();
  }, []);

  // Listen to browser hash back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (hash === 'signup' || hash === 'register') {
        setAuthMode('register');
        setPageMode('auth');
      } else if (hash === 'login' || hash === 'signin') {
        setAuthMode('login');
        setPageMode('auth');
      } else if (hash === 'dashboard' || hash === 'app') {
        setPageMode('app');
      } else if (hash === '') {
        setPageMode('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const syncHash = (nextHash: string) => {
    try {
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash || window.location.pathname + window.location.search);
      }
    } catch {
      // ignore history errors inside restricted iframes
    }
  };

  const handleEnterApp = (targetView: ViewId = 'dashboard') => {
    setActiveView(targetView);
    setPageMode('app');
    setDrawerOpen(false);
    syncHash('#/dashboard');
    window.scrollTo({ top: 0 });
  };

  const handleOpenAuth = (mode: AuthMode = 'login', from: 'landing' | 'app' = pageMode === 'app' ? 'app' : 'landing') => {
    setAuthReturnTo(from);
    setAuthMode(mode);
    setPageMode('auth');
    syncHash(mode === 'register' ? '#/signup' : '#/login');
    window.scrollTo({ top: 0 });
  };

  const handleAuthBack = () => {
    setPageMode(authReturnTo);
    syncHash(authReturnTo === 'app' ? '#/dashboard' : '');
    window.scrollTo({ top: 0 });
  };

  const handleNavigate = (view: ViewId) => {
    setActiveView(view);
    setDrawerOpen(false);
  };

  const handleAuthenticated = (token: string, user: AuthUser) => {
    setAuthToken(token);
    setCurrentUser(user);
    setRefreshSignal((s) => s + 1);
    setPageMode('app');
    syncHash('#/dashboard');
    window.scrollTo({ top: 0 });
  };

  const handleLogout = async () => {
    try {
      if (currentUser?.authProvider === 'firebase') {
        await signOutFirebase();
      }
    } catch {
      // ignore
    }
    setAuthToken(null);
    setCurrentUser(null);
    setActiveView('dashboard');
    setRefreshSignal((s) => s + 1);
  };

  const handleInspectUrlFromMessage = (url: string) => {
    setPendingUrl(url);
    setActiveView('url-scanner');
  };

  const renderNavGroup = (group: 'core' | 'learn' | 'system', heading: string) => (
    <div key={group} className="space-y-1">
      <p className="px-3 pb-1 text-[11px] font-medium text-slate-500">{heading}</p>
      {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigate(item.id)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-sky-500/18 text-sky-200'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <item.icon className={`h-4 w-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
            <span className="truncate">{t.navItems[item.id]}</span>
          </button>
        );
      })}
    </div>
  );

  const activeItemLabel = t.navItems[activeView];

  if (pageMode === 'landing') {
    return (
      <LandingPage
        currentUser={currentUser}
        onEnterApp={handleEnterApp}
        onOpenAuth={(mode) => handleOpenAuth(mode, 'landing')}
      />
    );
  }

  if (pageMode === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        returnLabel={authReturnTo === 'app' ? 'dashboard' : 'home'}
        onBack={handleAuthBack}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="cyber-backdrop min-h-screen flex text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-r border-slate-800/80 bg-[#0B1221]/90 px-4 py-5 sticky top-0 h-screen">
        <div className="px-2 pb-6">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="focus:outline-none"
            aria-label="CyberGuard Home"
          >
            <Logo />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto pr-1" aria-label="Primary navigation">
          {renderNavGroup('core', t.navGroups.core)}
          {renderNavGroup('learn', t.navGroups.learn)}
          {renderNavGroup('system', t.navGroups.system)}
        </nav>

        <div className="mt-4 border-t border-slate-800/80 pt-4 px-2 text-[11px] leading-relaxed text-slate-500">
          {t.sidebarFooter}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-50 flex w-72 flex-col bg-[#0B1221] border-r border-slate-800 px-4 py-5 h-full">
            <div className="flex items-center justify-between px-2 pb-6">
              <Logo />
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-6 overflow-y-auto" aria-label="Mobile navigation">
              {renderNavGroup('core', t.navGroups.core)}
              {renderNavGroup('learn', t.navGroups.learn)}
              {renderNavGroup('system', t.navGroups.system)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Single-row top header bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 border-b border-slate-800/80 bg-[#070D19]/85 px-3 py-3 sm:px-6 sm:py-3.5 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-1.5 sm:p-2 text-slate-300 hover:bg-slate-800 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">CyberGuard</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <span className="font-medium text-white truncate">{activeItemLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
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
                  className={`rounded-md px-1.5 sm:px-2 py-1 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                    lang === item.code
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {currentUser ? (
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700/80 transition-colors whitespace-nowrap"
              >
                <UserCircle className="h-4 w-4 text-cyan-400" />
                <span className="max-w-[90px] sm:max-w-[140px] truncate">{currentUser.displayName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenAuth('login', 'app')}
                className="rounded-lg bg-sky-600 px-2.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
              >
                {t.signIn}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1260px] w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              onNavigate={handleNavigate}
              authToken={authToken}
              refreshSignal={refreshSignal}
            />
          )}
          {activeView === 'message-scanner' && (
            <MessageScannerView
              authToken={authToken}
              onScanSaved={() => setRefreshSignal((s) => s + 1)}
              onCheckUrl={handleInspectUrlFromMessage}
            />
          )}
          {activeView === 'url-scanner' && (
            <UrlScannerView
              initialUrl={pendingUrl}
              authToken={authToken}
              onScanSaved={() => setRefreshSignal((s) => s + 1)}
            />
          )}
          {activeView === 'history' && (
            <HistoryView
              authToken={authToken}
              currentUser={currentUser}
              refreshSignal={refreshSignal}
            />
          )}
          {activeView === 'categories' && <CategoriesView />}
          {activeView === 'education' && <EducationView />}
          {activeView === 'report' && <ReportScamView authToken={authToken} />}
          {activeView === 'research' && <ResearchView />}
          {activeView === 'admin' && (
            <AdminView
              authToken={authToken}
              currentUser={currentUser}
              onOpenAuth={() => handleOpenAuth('login', 'app')}
            />
          )}
          {activeView === 'profile' && (
            <ProfileView
              authToken={authToken}
              currentUser={currentUser}
              onOpenAuth={() => handleOpenAuth('login', 'app')}
              onLogout={handleLogout}
              onProfileUpdated={(name) =>
                setCurrentUser((u) => (u ? { ...u, displayName: name } : null))
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
