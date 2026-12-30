import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Flag,
  FlaskConical,
  Globe,
  Link2,
  Menu,
  MessageSquareWarning,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Logo } from './Logo.tsx';
import { useLanguage, type UiLanguage } from '../lib/i18n.tsx';
import { LANDING_COPY } from '../lib/i18nContent.ts';
import { getAssetImage } from '../lib/images.ts';
import { HERO_SHIELD_IMG, type AuthUser, type ViewId } from '../types/app.ts';

interface LandingPageProps {
  currentUser: AuthUser | null;
  onEnterApp: (targetView?: ViewId) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const FALLBACK_HERO_IMG =
  getAssetImage('cyberguard_hero_shield_1797665355674.jpg') ?? HERO_SHIELD_IMG;

const HERO_SLIDES = [
  {
    src: getAssetImage('landing_cyber_network_1798530021923.jpg') ?? FALLBACK_HERO_IMG,
    alt: 'Global digital network cybersecurity visualization',
  },
  {
    src: getAssetImage('landing_shield_vault_1798530023065.jpg') ?? FALLBACK_HERO_IMG,
    alt: 'Layered smoked-glass digital shield over navy architectural grid',
  },
  {
    src: getAssetImage('landing_threat_radar_1798530023005.jpg') ?? FALLBACK_HERO_IMG,
    alt: 'Concentric cyan radar arcs across frosted glass defense horizon',
  },
  {
    src: FALLBACK_HERO_IMG,
    alt: 'CyberGuard illuminated shield emblem in midnight navy',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onEnterApp,
  onOpenAuth,
}) => {
  const { lang, setLang } = useLanguage();
  const copy = LANDING_COPY[lang];
  const [activeSlide, setActiveSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Automatic smooth crossfade cycling every 6.5s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderLanguageSwitcher = (displayClass = 'inline-flex') => (
    <div
      className={`${displayClass} items-center gap-0.5 rounded-lg border border-slate-700/80 bg-[#0F182C]/90 p-0.5`}
      role="group"
      aria-label="Interface language"
    >
      <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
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
  );

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 flex flex-col">
      {/* Sticky Single-Row 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#070D19]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="focus:outline-none shrink-0"
            aria-label="CyberGuard Home"
          >
            <Logo />
          </button>

          {/* Zone 2: Primary single-line navigation links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300"
            aria-label="Landing navigation"
          >
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="whitespace-nowrap hover:text-cyan-300 transition-colors"
            >
              {copy.nav.capabilities}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('languages')}
              className="whitespace-nowrap hover:text-cyan-300 transition-colors"
            >
              {copy.nav.languages}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="whitespace-nowrap hover:text-cyan-300 transition-colors"
            >
              {copy.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('research')}
              className="whitespace-nowrap hover:text-cyan-300 transition-colors"
            >
              {copy.nav.research}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + Sign In + Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            {renderLanguageSwitcher('hidden sm:inline-flex')}

            {currentUser ? (
              <button
                type="button"
                onClick={() => onEnterApp('dashboard')}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
              >
                {copy.nav.openDashboard}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="hidden sm:inline-flex text-sm font-medium text-slate-200 hover:text-cyan-300 transition-colors whitespace-nowrap"
                >
                  {copy.nav.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterApp('dashboard')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap"
                >
                  {copy.nav.openDashboard}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Sheet */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800/80 bg-[#0B1221] px-5 py-4 lg:hidden space-y-3">
            <div className="pb-2 border-b border-slate-800 sm:hidden">
              {renderLanguageSwitcher()}
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="block w-full text-left py-1.5 text-sm font-medium text-slate-200 hover:text-cyan-300"
            >
              {copy.nav.capabilities}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('languages')}
              className="block w-full text-left py-1.5 text-sm font-medium text-slate-200 hover:text-cyan-300"
            >
              {copy.nav.languages}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-left py-1.5 text-sm font-medium text-slate-200 hover:text-cyan-300"
            >
              {copy.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnterApp('research');
              }}
              className="block w-full text-left py-1.5 text-sm font-medium text-slate-200 hover:text-cyan-300"
            >
              {copy.nav.research}
            </button>
            {!currentUser && (
              <div className="pt-2 border-t border-slate-800 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800/60 py-2 text-sm font-medium text-white hover:bg-slate-700/80"
                >
                  {copy.nav.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('register');
                  }}
                  className="flex-1 rounded-lg bg-sky-600 py-2 text-sm font-semibold text-white hover:bg-sky-500"
                >
                  {copy.hero.tertiaryCta}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Full-Screen Cinematic Hero Section */}
      <section className="relative min-h-[calc(100vh-65px)] flex items-center overflow-hidden bg-[#070D19]">
        {/* Background CSS fallback + auto-cycling Ken Burns slideshow */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(6,182,212,0.18),transparent_55%),linear-gradient(135deg,#070d19_0%,#0b1428_60%,#070d19_100%)]"
          aria-hidden="true"
        />
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <div
              key={`${slide.alt}-${idx}`}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={!isActive}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className={`h-full w-full object-cover object-center ${
                  isActive ? 'cg-ken-burns' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Deep Navy Scrim for High Readability */}
        <div className="cg-hero-scrim absolute inset-0" aria-hidden="true" />

        {/* Subtle Architectural Grid Hairlines */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.35) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />

        {/* Hero Foreground */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 max-w-2xl">
              {/* Plain Inline Meta (Zero-Pill Rule) */}
              <p className="cg-fade-up mb-6 text-xs sm:text-sm font-medium tracking-wide text-cyan-300">
                {copy.hero.meta}
              </p>

              <h1
                className={`cg-fade-up cg-delay-1 font-[family-name:var(--font-display)] font-bold tracking-tight text-white ${
                  lang === 'en' ? 'leading-[1.12]' : 'leading-[1.26]'
                }`}
                style={{
                  fontSize:
                    lang === 'en'
                      ? 'clamp(2.15rem, 4.4vw, 3.85rem)'
                      : 'clamp(1.75rem, 3.1vw, 2.75rem)',
                }}
              >
                {copy.hero.title}
              </h1>

              <p className="cg-fade-up cg-delay-2 mt-6 text-base sm:text-lg leading-relaxed text-slate-300 max-w-xl">
                {copy.hero.subtitle}
              </p>

              {/* CTA Row */}
              <div className="cg-fade-up cg-delay-3 mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onEnterApp('dashboard')}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-900/40 hover:bg-sky-500 transition-colors"
                >
                  {copy.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterApp('message-scanner')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600/80 bg-[#0F182C]/75 px-5 py-3 text-sm font-medium text-slate-100 backdrop-blur-sm hover:border-cyan-400/60 hover:text-white transition-colors"
                >
                  <MessageSquareWarning className="h-4 w-4 text-cyan-400" />
                  {copy.hero.secondaryCta}
                </button>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="inline-flex items-center gap-1 py-2 text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    {copy.hero.tertiaryCta}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Quiet Inline Language Coverage Line */}
              <p className="cg-fade-up cg-delay-4 mt-10 pt-6 border-t border-slate-800/80 text-xs sm:text-sm text-slate-400 tracking-wide">
                {copy.hero.languageLine}
              </p>
            </div>

            {/* Right Animated Digital Shield & Orbital Network SVG */}
            <div className="hidden lg:flex lg:col-span-5 justify-center items-center" aria-hidden="true">
              <div className="relative h-[390px] w-[390px] flex items-center justify-center">
                {/* Soft ambient radial wash */}
                <div className="absolute inset-8 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.18)_0%,rgba(59,130,246,0.08)_42%,transparent_72%)]" />

                <svg
                  viewBox="0 0 360 360"
                  fill="none"
                  className="w-full h-full relative z-10 overflow-visible"
                >
                  <defs>
                    <linearGradient id="cgHeroShieldFill" x1="120" y1="88" x2="240" y2="274" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.08" />
                    </linearGradient>
                    <linearGradient id="cgHeroShieldStroke" x1="115" y1="85" x2="245" y2="275" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.95" />
                    </linearGradient>
                    <linearGradient id="cgRingGrad" x1="20" y1="20" x2="340" y2="340" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.6" />
                      <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.55" />
                    </linearGradient>
                  </defs>

                  {/* Outer rotating network orbit */}
                  <g className="cg-orbit-slow">
                    <circle
                      cx="180"
                      cy="180"
                      r="164"
                      stroke="url(#cgRingGrad)"
                      strokeWidth="1"
                      strokeDasharray="6 10"
                    />
                    <circle cx="180" cy="16" r="4" fill="#22D3EE" />
                    <circle cx="332" cy="240" r="3.2" fill="#60A5FA" />
                    <circle cx="48" cy="276" r="2.8" fill="#22D3EE" fillOpacity="0.8" />
                  </g>

                  {/* Middle counter-rotating dashed arc */}
                  <g className="cg-orbit-reverse">
                    <circle
                      cx="180"
                      cy="180"
                      r="128"
                      stroke="#38BDF8"
                      strokeOpacity="0.28"
                      strokeWidth="1.2"
                      strokeDasharray="44 20 8 20"
                    />
                    <circle cx="180" cy="52" r="3" fill="#60A5FA" />
                    <circle cx="291" cy="244" r="3" fill="#22D3EE" />
                    <circle cx="69" cy="244" r="2.5" fill="#38BDF8" />
                  </g>

                  {/* Subtle breathing halo ring */}
                  <circle
                    cx="180"
                    cy="180"
                    r="98"
                    stroke="#22D3EE"
                    strokeWidth="0.9"
                    strokeOpacity="0.4"
                    className="cg-ring-breathe"
                  />

                  {/* Connecting subtle geometric lattice lines */}
                  <path
                    d="M66 130L116 142M294 130L244 142M74 234L126 218M286 234L234 218"
                    stroke="#38BDF8"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                  />

                  {/* Central floating smoked-glass CyberGuard shield */}
                  <g className="cg-shield-float">
                    <path
                      d="M180 86L108 116V170.5C108 219 138.8 261.2 180 274C221.2 261.2 252 219 252 170.5V116L180 86Z"
                      fill="#0B1426"
                      fillOpacity="0.62"
                      stroke="url(#cgHeroShieldStroke)"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M180 100L120 125V169.5C120 210 145.6 245.5 180 257C214.4 245.5 240 210 240 169.5V125L180 100Z"
                      fill="url(#cgHeroShieldFill)"
                      stroke="#22D3EE"
                      strokeOpacity="0.34"
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M150 180L171 201L213 157"
                      stroke="#22D3EE"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* Subtle Slideshow Scene Switcher */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/60 pt-5">
            <p className="text-xs text-slate-400">
              <span className="font-[family-name:var(--font-mono)] text-cyan-400 tabular-nums mr-2">
                0{activeSlide + 1} / 0{HERO_SLIDES.length}
              </span>
              {copy.hero.slides[activeSlide]}
            </p>
            <div className="flex items-center gap-2" role="tablist" aria-label={copy.hero.slideLabel}>
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === activeSlide;
                return (
                  <button
                    key={`${slide.alt}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${copy.hero.slideLabel} ${idx + 1}: ${copy.hero.slides[idx]}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active ? 'w-10 bg-cyan-400' : 'w-4 bg-slate-600/80 hover:bg-slate-400'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Asymmetric Bento Grid */}
      <section id="capabilities" className="border-t border-slate-800/70 py-20 sm:py-24 px-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-3">
              {copy.capabilities.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {copy.capabilities.title}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-400">
              {copy.capabilities.subtitle}
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Feature Card 1 (wide) */}
            <button
              type="button"
              onClick={() => onEnterApp('message-scanner')}
              className="group glass-panel rounded-xl p-7 text-left lg:col-span-2 flex flex-col justify-between hover:border-cyan-500/45 transition-colors"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-500/15 text-cyan-400 mb-6">
                  <MessageSquareWarning className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  {copy.capabilities.cards.message.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-400 max-w-xl">
                  {copy.capabilities.cards.message.body}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{copy.capabilities.cards.message.meta}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                  {copy.capabilities.cards.message.cta}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>

            {/* Feature Card 2 */}
            <button
              type="button"
              onClick={() => onEnterApp('url-scanner')}
              className="group glass-panel rounded-xl p-7 text-left flex flex-col justify-between hover:border-cyan-500/45 transition-colors"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/15 text-sky-400 mb-6">
                  <Link2 className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  {copy.capabilities.cards.url.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {copy.capabilities.cards.url.body}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{copy.capabilities.cards.url.meta}</span>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                  {copy.capabilities.cards.url.cta}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>

            {/* Feature Card 3 */}
            <button
              type="button"
              onClick={() => onEnterApp('report')}
              className="group glass-panel rounded-xl p-7 text-left flex flex-col justify-between hover:border-cyan-500/45 transition-colors"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 mb-6">
                  <Flag className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  {copy.capabilities.cards.report.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {copy.capabilities.cards.report.body}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{copy.capabilities.cards.report.meta}</span>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                  {copy.capabilities.cards.report.cta}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>

            {/* Feature Card 4 (wide) */}
            <button
              type="button"
              onClick={() => onEnterApp('education')}
              className="group glass-panel rounded-xl p-7 text-left lg:col-span-2 flex flex-col justify-between hover:border-cyan-500/45 transition-colors"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-500/15 text-blue-400 mb-6">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  {copy.capabilities.cards.learn.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-400 max-w-xl">
                  {copy.capabilities.cards.learn.body}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{copy.capabilities.cards.learn.meta}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                  {copy.capabilities.cards.learn.cta}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Six Target Languages Section */}
      <section
        id="languages"
        className="border-t border-slate-800/70 bg-[#0B1221]/55 py-20 sm:py-24 px-5 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-3">
              {copy.languagesSection.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {copy.languagesSection.title}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-400">
              {copy.languagesSection.subtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {copy.languagesSection.items.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-800/80 bg-[#0F182C]/70 p-6 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-base font-semibold text-white">{item.name}</h3>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-cyan-400">
                    {item.native}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works & Research Integrity Section */}
      <section id="how-it-works" className="border-t border-slate-800/70 py-20 sm:py-24 px-5 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-3">
              {copy.workflow.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {copy.workflow.title}
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {copy.workflow.steps.map((s) => (
              <div key={s.step} className="border-t border-slate-800 pt-6">
                <span className="font-[family-name:var(--font-mono)] text-2xl font-semibold text-cyan-400 tabular-nums">
                  {s.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">{s.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 glass-panel rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-cyan-400">
                <FlaskConical className="h-5 w-5" />
              </div>
              <p className="text-sm leading-relaxed text-slate-300">{copy.workflow.proofNote}</p>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('research')}
              className="inline-flex items-center gap-2 self-start md:self-center rounded-lg border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-white hover:border-cyan-400/60 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {copy.workflow.researchLink}
              <ArrowRight className="h-4 w-4 text-cyan-400" />
            </button>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="border-t border-slate-800/70 py-20 px-5 sm:px-8 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgba(6,182,212,0.14),transparent_65%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-cyan-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
            {copy.cta.title}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-400">
            {copy.cta.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition-colors"
            >
              {copy.cta.primary}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600/80 bg-[#0F182C]/80 px-6 py-3 text-sm font-medium text-slate-100 hover:border-cyan-400/60 hover:text-white transition-colors"
            >
              {copy.cta.secondary}
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070D19] px-5 py-10 sm:px-8 mt-auto">
        <div className="mx-auto max-w-7xl flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo />
            <p className="mt-2.5 text-xs text-slate-500 max-w-sm">{copy.footer.tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-400">
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="hover:text-cyan-300 transition-colors"
            >
              {copy.footer.links.dashboard}
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('message-scanner')}
              className="hover:text-cyan-300 transition-colors"
            >
              {copy.footer.links.scanner}
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('url-scanner')}
              className="hover:text-cyan-300 transition-colors"
            >
              {copy.footer.links.urlChecker}
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('research')}
              className="hover:text-cyan-300 transition-colors"
            >
              {copy.footer.links.research}
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hover:text-cyan-300 transition-colors"
              >
                {copy.footer.links.signIn}
              </button>
            )}
          </div>
        </div>
        <div className="mx-auto max-w-7xl mt-8 pt-6 border-t border-slate-800/60 text-xs text-slate-500">
          {copy.footer.rights}
        </div>
      </footer>
    </div>
  );
};
