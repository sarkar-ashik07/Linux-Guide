'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useProgress } from '@/lib/progress/store';
import { SidebarContent } from './Sidebar';

type Theme = 'light' | 'dark';

const THEME_KEY = 'linuxguide.theme';

/**
 * The frame every page sits in.
 *
 * The sidebar is permanent from `lg` up and a drawer below it. The previous
 * header hid its navigation entirely under `sm`, which left a phone with no way
 * to reach anything except the logo — so the drawer is the fix, not a nicety.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  // A drawer that survives navigation covers the page the learner just asked
  // for. Closing on pathname change is what makes it feel like a real menu.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <TopBar onMenu={() => setDrawerOpen(true)} />

      {/*
       * Placed explicitly, spanning both rows.
       *
       * The header is `col-start-2`, so an auto-placed sidebar lands in row 2 —
       * 56px down the page, with `sticky top-0` then yanking it upward on the
       * first scroll. That was the sidebar "shifting" as the page moved, and it
       * also pushed the last 56px of a full-height rail below the fold.
       */}
      <aside className="border-line bg-surface hidden lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block lg:h-dvh lg:overflow-y-auto lg:border-r">
        <Brand />
        <SidebarContent />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div className="border-line bg-surface absolute inset-y-0 left-0 w-72 overflow-y-auto border-r">
            <Brand />
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      ) : null}

      <main id="main" className="min-w-0">
        {children}
      </main>
    </div>
  );
}

function Brand() {
  return (
    <div className="border-line flex h-14 items-center gap-2 border-b px-5">
      <Link
        href="/"
        className="flex items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.1em]"
      >
        <span className="text-accent" aria-hidden>
          ▮
        </span>
        Linux Guide
      </Link>
    </div>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const { completedCount, state, hydrated } = useProgress();
  const [theme, setTheme] = useState<Theme | null>(null);

  // Read the stored preference after mount. Doing this during render would
  // disagree with the server-rendered HTML and produce a hydration error.
  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') setTheme(stored);
  }, []);

  const toggle = () => {
    const current =
      theme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem(THEME_KEY, next);
  };

  return (
    <header className="border-line bg-surface sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 lg:col-start-2 lg:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="border-line text-muted hover:border-accent hover:text-accent grid size-8 shrink-0 place-items-center rounded-sm border lg:hidden"
      >
        ☰
      </button>

      <Link
        href="/"
        className="flex items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.1em] lg:hidden"
      >
        <span className="text-accent" aria-hidden>
          ▮
        </span>
        Linux Guide
      </Link>

      <div className="ml-auto flex items-center gap-4 font-mono text-xs">
        {hydrated && state.streak.days > 0 ? (
          <span className="text-muted hidden sm:inline">
            <span className="text-faint">Streak</span>{' '}
            <span className="font-bold tabular-nums">{state.streak.days}d</span>
          </span>
        ) : null}
        <span className="text-muted">
          <span className="text-faint">Lessons</span>{' '}
          {/* Doubles as the app's hydration signal: tests wait for the dash to
              go before asserting on anything that depends on saved progress. */}
          <span className="font-bold tabular-nums" data-testid="done-count">
            {hydrated ? completedCount : '—'}
          </span>
        </span>
        <button
          type="button"
          onClick={toggle}
          className="border-line text-muted hover:border-accent hover:text-accent grid size-8 place-items-center rounded-sm border"
          aria-label="Switch between light and dark theme"
        >
          ◐
        </button>
      </div>
    </header>
  );
}
