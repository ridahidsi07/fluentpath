import React, { useState } from 'react';
import {
  AudioLines,
  Compass,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type { NavTab } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onLaunchPlacement: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ size?: number; strokeWidth?: number; className?: string }>;
}> = [
  { id: 'dashboard', label: 'Learning Path', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'ipa', label: 'IPA Sound Studio', shortLabel: 'IPA Studio', icon: AudioLines },
  { id: 'mistakes', label: 'Mistake Bank', shortLabel: 'Mistakes', icon: RotateCcw },
  { id: 'sandbox', label: 'Sandbox Practice', shortLabel: 'Sandbox', icon: FlaskConical },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onLaunchPlacement,
  children,
}) => {
  const {
    state,
    toggleTheme,
    setAccent,
    toggleDemoUnlockAll,
    resetAllProgress,
  } = useLearning();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const mistakeCount = state.mistakes.length;

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-dvh flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[var(--brand)] focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Desktop Left Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh p-4">
        <div className="bento-card flex flex-col h-full p-4 justify-between">
          <div className="space-y-6">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 px-2 py-1 text-left cursor-pointer group"
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="32" height="32" rx="10" fill="var(--pill-active-bg)" />
                <path
                  d="M8.5 10.5H15.2V13.2H11.5V15.1H14.5V17.7H11.5V21.5H8.5V10.5Z"
                  fill="var(--pill-active-fg)"
                />
                <path
                  d="M17.2 10.5H21.2C23.1 10.5 24.3 11.7 24.3 13.8C24.3 15.9 23.1 17.2 21.2 17.2H20.1V21.5H17.2V10.5ZM20.1 13V14.7H20.9C21.4 14.7 21.7 14.4 21.7 13.85C21.7 13.3 21.4 13 20.9 13H20.1Z"
                  fill="#6366F1"
                />
              </svg>
              <div>
                <span className="block text-base font-bold tracking-tight text-[var(--text-primary)] leading-none">
                  FluentPath
                </span>
                <span className="block text-[11px] font-medium text-[var(--text-muted)] mt-1">
                  A1 to B2+ Studio
                </span>
              </div>
            </button>

            {/* Primary Navigation */}
            <nav aria-label="Main navigation" className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full h-11 px-3.5 rounded-2xl flex items-center justify-between gap-2 text-sm font-medium text-left whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon size={17} strokeWidth={1.75} className="shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'mistakes' && mistakeCount > 0 && (
                      <span
                        className={`font-mono-data text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          active
                            ? 'bg-[var(--error)] text-white'
                            : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
                        }`}
                        aria-label={`${mistakeCount} mistakes waiting for review`}
                      >
                        {mistakeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Placement Trigger */}
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <button
                type="button"
                onClick={onLaunchPlacement}
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Compass size={15} strokeWidth={1.75} className="shrink-0" />
                <span>Placement Test (8 Qs)</span>
              </button>
            </div>
          </div>

          {/* Subtle Footer Controls — Instructor / Demo Mode Toggle */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
            <div className="rounded-2xl bg-[var(--bg-well)] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Unlock
                    size={14}
                    strokeWidth={1.75}
                    className={
                      state.demoUnlockAll
                        ? 'text-[var(--brand)]'
                        : 'text-[var(--text-muted)]'
                    }
                  />
                  <span className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
                    Instructor / Demo Mode
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.demoUnlockAll}
                  aria-label="Instructor or Demo Mode: Unlock All Levels"
                  onClick={toggleDemoUnlockAll}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    state.demoUnlockAll ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      state.demoUnlockAll ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                {state.demoUnlockAll
                  ? 'All 12 CEFR units (A1–B2) are unlocked for testing.'
                  : 'Unlock all levels immediately for evaluation.'}
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full h-9 px-3 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--error)] hover:bg-[var(--error-soft)] flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 size={14} strokeWidth={1.75} />
                <span>Reset local progress</span>
              </button>
            ) : (
              <div className="rounded-xl bg-[var(--error-soft)] p-2.5 space-y-2">
                <p className="text-[11px] font-medium text-[var(--error-fg)]">
                  Clear XP, streaks & mistakes?
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      resetAllProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 h-8 rounded-lg bg-[var(--error)] text-white text-xs font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Fluid Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Floating Pill Bar (echoing Cognify reference header) */}
        <header className="sticky top-0 z-30 px-3 sm:px-6 py-3 bg-[var(--bg-canvas)]/95 backdrop-blur-md">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2 sm:gap-3">
            {/* Mobile Brand & Drawer Button */}
            <div className="flex items-center gap-2 lg:hidden min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
                style={{ boxShadow: 'var(--card-shadow)' }}
              >
                <Menu size={18} strokeWidth={1.75} />
              </button>
              <span className="font-bold text-sm sm:text-base tracking-tight text-[var(--text-primary)] truncate">
                FluentPath
              </span>
            </div>

            {/* Center Floating Pill Nav (Tablet & Desktop) */}
            <nav
              aria-label="Quick view switcher"
              className="hidden md:flex items-center gap-1 bg-[var(--bg-surface)] p-1.5 rounded-full shrink-0"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`h-9 px-3.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.shortLabel}</span>
                    {item.id === 'mistakes' && mistakeCount > 0 && (
                      <span
                        className={`font-mono-data text-[11px] font-semibold px-1.5 py-0.2 rounded-full ${
                          active
                            ? 'bg-[var(--error)] text-white'
                            : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
                        }`}
                      >
                        {mistakeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Utility Pills: US/UK Voice, Dark/Light Toggle, Active CEFR Badge */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto lg:ml-0">
              {state.demoUnlockAll && (
                <span className="hidden xl:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--brand-soft)] text-[var(--brand-fg)] text-xs font-semibold whitespace-nowrap">
                  <ShieldCheck size={14} strokeWidth={2} />
                  Demo Mode
                </span>
              )}

              {/* Accent Switcher */}
              <div
                className="inline-flex items-center p-0.5 sm:p-1 rounded-full bg-[var(--bg-surface)]"
                style={{ boxShadow: 'var(--card-shadow)' }}
                role="group"
                aria-label="Speech voice accent"
              >
                <button
                  type="button"
                  onClick={() => setAccent('en-US')}
                  className={`h-7 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors ${
                    state.accent === 'en-US'
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  US
                </button>
                <button
                  type="button"
                  onClick={() => setAccent('en-GB')}
                  className={`h-7 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors ${
                    state.accent === 'en-GB'
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  UK
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-well)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
                style={{ boxShadow: 'var(--card-shadow)' }}
              >
                {state.theme === 'dark' ? (
                  <Sun size={16} strokeWidth={1.75} />
                ) : (
                  <Moon size={16} strokeWidth={1.75} />
                )}
              </button>

              {/* Current CEFR Stage Badge */}
              <div
                className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bg-[var(--brand)] text-white inline-flex items-center gap-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0"
                title={`Current CEFR Level: ${state.currentLevel}`}
              >
                <span className="hidden sm:inline">CEFR</span>
                <span className="font-mono-data">{state.currentLevel}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main
          id="main-content"
          className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 pt-4 pb-24 lg:pb-12 min-w-0"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (≤4 items) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] px-2 py-2 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 min-w-[68px] h-12 rounded-xl text-[11px] font-medium cursor-pointer ${
                active ? 'text-[var(--brand)] font-semibold' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.75} />
              <span>{item.shortLabel}</span>
              {item.id === 'mistakes' && mistakeCount > 0 && (
                <span className="absolute top-1 right-2.5 font-mono-data text-[10px] font-bold px-1.5 rounded-full bg-[var(--error)] text-white">
                  {mistakeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Mobile Slide-Over Drawer for Settings & Demo Mode */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-surface)] h-full p-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-[var(--text-primary)]">FluentPath</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full bg-[var(--bg-well)] flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full h-11 px-3.5 rounded-xl flex items-center justify-between text-sm font-medium ${
                        active
                          ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={17} />
                        {item.label}
                      </span>
                      {item.id === 'mistakes' && mistakeCount > 0 && (
                        <span className="font-mono-data text-xs px-2 py-0.5 rounded-full bg-[var(--error)] text-white">
                          {mistakeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLaunchPlacement();
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-well)] text-sm font-medium text-[var(--text-primary)] flex items-center gap-2"
              >
                <Compass size={16} />
                2-Minute Placement Test
              </button>
            </div>

            <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
              <div className="rounded-xl bg-[var(--bg-well)] p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Instructor / Demo Mode
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Unlock all A1–B2 units</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.demoUnlockAll}
                  onClick={toggleDemoUnlockAll}
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors ${
                    state.demoUnlockAll ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      state.demoUnlockAll ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setMobileMenuOpen(false);
                }}
                className="w-full h-10 rounded-xl text-xs font-medium text-[var(--error)] bg-[var(--error-soft)]"
              >
                Reset local progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
