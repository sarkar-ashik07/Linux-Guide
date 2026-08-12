'use client';

import { useState } from 'react';
import { Terminal, type CommandRun } from '@/components/terminal/Terminal';

/**
 * The terminal, docked beside the lesson instead of buried inside it.
 *
 * One instance, positioned by CSS rather than rendered twice. Two `<Terminal>`
 * elements would mean two independent shells, so a file created on the phone
 * layout would not exist on the desktop one — the same bug as having two
 * browser tabs and expecting them to agree.
 *
 * From `xl` up it is a fixed right-hand rail: the lesson text scrolls, the
 * terminal does not, and the learner can try anything they have just read
 * without losing their place. Below `xl` the same element becomes a bottom
 * sheet behind a toggle, because a 26rem rail on a phone leaves no room for the
 * lesson.
 */
export function TerminalDock({
  label,
  startingDirectory,
  onCommand,
}: {
  label: string;
  startingDirectory?: string | undefined;
  onCommand: (run: CommandRun) => void;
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
        <span aria-hidden>⌨</span>
        {open ? 'Hide terminal' : 'Open terminal'}
      </button>

      {/*
       * `sticky` lives on the rail itself, with an explicit height.
       * Putting it on an inner element instead makes the rail collapse to its
       * own content height, leaving sticky nothing to travel within — it then
       * scrolls away with the page, which is the exact opposite of the point.
       */}
      <aside
        aria-label="Practice terminal"
        className={`${open ? 'flex' : 'hidden'} border-line bg-bg fixed inset-x-0 bottom-0 z-30 flex-col border-t p-3 pb-16 xl:sticky xl:top-[6.4rem] xl:flex xl:h-[calc(100dvh-6.4rem)] xl:w-[27rem] xl:shrink-0 xl:border-l xl:border-t-0 xl:p-4 xl:pb-4`}
      >
        <p className="text-faint mb-2 hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] xl:block">
          Practice terminal — try anything you read
        </p>
        <Terminal
          onCommand={onCommand}
          startingDirectory={startingDirectory}
          label={label}
          height="h-[42vh] xl:h-[calc(100dvh-11rem)]"
        />
      </aside>
    </>
  );
}
