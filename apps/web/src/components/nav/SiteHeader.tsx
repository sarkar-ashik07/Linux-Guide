'use client';

import { LESSONS } from '@linuxguide/curriculum';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useProgress } from '@/lib/progress/store';

type Theme = 'light' | 'dark';

const THEME_KEY = 'linuxguide.theme';

export function SiteHeader() {
  const { completedLessonIds, dueReviews, state, hydrated } = useProgress();
  const [theme, setTheme] = useState<Theme | null>(null);

  // Read the stored preference after mount. Doing this during render would
  // disagree with the server-rendered HTML and produce a hydration error.
  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') {
      setTheme(stored);
      document.documentElement.dataset.theme = stored;
    }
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
    <header className="border-line bg-surface sticky top-0 z-30 flex h-14 items-center gap-5 border-b px-4 sm:px-6">
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2 font-mono text-[13px] font-bold uppercase tracking-[0.1em]"
      >
        <span className="text-accent" aria-hidden>
          ▮
        </span>
        Linux Guide
      </Link>

      <nav className="text-muted hidden gap-4 font-mono text-xs sm:flex" aria-label="Main">
        <Link href="/sandbox" className="hover:text-accent">
          Sandbox
        </Link>
        <Link href="/review" className="hover:text-accent">
          Review
          {hydrated && dueReviews.length > 0 ? (
            <span className="bg-accent text-bg ml-1.5 rounded-lg px-1.5 text-[10px] font-bold">
              {dueReviews.length}
            </span>
          ) : null}
        </Link>
      </nav>

      <div className="ml-auto flex items-center gap-5 font-mono text-xs">
        <Stat label="Streak" value={hydrated ? `${state.streak.days}d` : '—'} hideOnSmall />
        <Stat
          label="Done"
          value={hydrated ? `${completedLessonIds.size}/${LESSONS.length}` : '—'}
        />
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

function Stat({
  label,
  value,
  hideOnSmall,
}: {
  label: string;
  value: string;
  hideOnSmall?: boolean;
}) {
  return (
    <div className={`items-baseline gap-1.5 ${hideOnSmall ? 'hidden sm:flex' : 'flex'}`}>
      <span className="text-faint text-[10px] uppercase tracking-[0.08em]">{label}</span>
      <span className="font-bold tabular-nums">{value}</span>
    </div>
  );
}
