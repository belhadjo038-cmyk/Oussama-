import type { ReactNode } from 'react';
import {
  AudioLines,
  Home,
  Mic,
  BookOpen,
  BookMarked,
  ShieldCheck,
  Sun,
  Moon,
  Flame,
  Zap,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { I18N, type LanguageCode, type RouteId } from '../data/content';

interface NavItem {
  id: RouteId;
  shortKey: string;
  fullKey: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', shortKey: 'nav_home', fullKey: 'nav_home_full', icon: Home },
  { id: 'shadowing', shortKey: 'nav_shadow', fullKey: 'nav_shadow_full', icon: Mic },
  { id: 'vocabulary', shortKey: 'nav_vocab', fullKey: 'nav_vocab_full', icon: BookOpen },
  { id: 'stories', shortKey: 'nav_stories', fullKey: 'nav_stories_full', icon: BookMarked },
  { id: 'admin', shortKey: 'nav_admin', fullKey: 'nav_admin_full', icon: ShieldCheck },
];

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
  { code: 'fr', label: 'FR' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { route, navigate, lang, setLang, dark, toggleTheme, streakDays, xp, cefrLevel } = useApp();
  const t = I18N[lang];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-200">
      {/* Desktop Left Navigation Rail (Faithful to Stitch Admin Console Rail) */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 md:sticky md:top-0 md:h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-e border-light-outline-variant dark:border-dark-outline-variant p-5 flex-col justify-between gap-6">
        <div className="flex flex-col gap-7">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-3 text-start group"
          >
            <div className="w-10 h-10 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
              <AudioLines className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline font-bold text-[15px] tracking-tight leading-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                {t.brand}
              </span>
              <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {t.tagline}
              </span>
            </div>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-[14px] font-semibold transition-colors duration-150 text-start whitespace-nowrap ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="truncate">{t[item.fullKey]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Rail: Compact Learner Snapshot + Language & Theme Controls */}
        <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center justify-between text-[13px] font-semibold tabular-nums px-1">
            <span className="inline-flex items-center gap-1 text-light-secondary dark:text-dark-secondary">
              <Flame className="w-4 h-4 fill-current" aria-hidden="true" />
              {streakDays}d
            </span>
            <span className="inline-flex items-center gap-1 text-accent-gold">
              <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
              {xp} XP
            </span>
            <span className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary">
              <Award className="w-4 h-4" aria-hidden="true" />
              {cefrLevel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex flex-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-0.5"
              role="group"
              aria-label="Interface language"
            >
              {LANGUAGES.map((l) => {
                const active = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`flex-1 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              {dark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Sticky App Bar (Faithful to Stitch Mobile Header) */}
      <header className="md:hidden sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 text-start min-w-0"
        >
          <div className="w-9 h-9 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <AudioLines className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline font-bold text-[14px] leading-tight text-light-on-surface dark:text-dark-on-surface truncate">
              {t.brand}
            </span>
            <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {t.tagline}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="inline-flex rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-0.5"
            role="group"
            aria-label="Interface language"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-2 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  lang === l.code
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          >
            {dark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (Exact 5-item Stitch Tab Bar) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-1.5 grid grid-cols-5 gap-1 z-30"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1 rounded-[10px] min-h-[44px] transition-colors ${
                active
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
              <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                {t[item.shortKey]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
