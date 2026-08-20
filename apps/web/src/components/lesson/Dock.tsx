'use client';

import { useState, type ReactNode } from 'react';

/**
 * The rail a practice console sits in.
 *
 * Layout only — it knows nothing about shells or databases, which is why both
 * consoles can share it while staying entirely separate from each other. The
 * thing being docked is passed in; the responsive behaviour is not worth
 * writing twice and would drift the moment it was.
 *
 * One instance, positioned by CSS rather than rendered twice. Two consoles
 * would mean two independent sandboxes, so work done on the phone layout would
 * not exist on the desktop one — the same bug as having two browser tabs and
 * expecting them to agree.
 *
 * From `xl` up it is a fixed right-hand rail: the lesson text scrolls, the
 * console does not, and the learner can try anything they have just read
 * without losing their place. Below `xl` the same element becomes a bottom
 * sheet behind a toggle, because a 26rem rail on a phone leaves no room for the
 * lesson.
 */
export function Dock({
  ariaLabel,
  title,
  openLabel,
  closeLabel,
  icon,
  children,
}: {
  ariaLabel: string;
  title: string;
  openLabel: string;
  closeLabel: string;
  icon: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Toggle, and the space it occupies, exist only below the rail breakpoint. */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="border-line bg-surface text-muted hover:border-accent hover:text-accent fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-xs shadow-lg xl:hidden"
      >
        <span aria-hidden>{icon}</span>
        {open ? closeLabel : openLabel}
      </button>

      {/*
       * `sticky` lives on the rail itself, with an explicit height.
       * Putting it on an inner element instead makes the rail collapse to its
       * own content height, leaving sticky nothing to travel within — it then
       * scrolls away with the page, which is the exact opposite of the point.
       */}
      <aside
        aria-label={ariaLabel}
        className={`${open ? 'flex' : 'hidden'} border-line bg-bg fixed inset-x-0 bottom-0 z-30 flex-col border-t p-3 pb-16 xl:sticky xl:top-[6.4rem] xl:flex xl:h-[calc(100dvh-6.4rem)] xl:w-[27rem] xl:shrink-0 xl:border-l xl:border-t-0 xl:p-4 xl:pb-4`}
      >
        <p className="text-faint mb-2 hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] xl:block">
          {title}
        </p>
        {children}
      </aside>
    </>
  );
}
