'use client';

import type { Lab } from '@linuxguide/curriculum';
import { RichText } from '@/components/prose/RichText';
import type { LessonProgress } from '@/lib/progress/types';

/**
 * Step 4. The goals for the docked terminal.
 *
 * The terminal itself is not here — it lives in the rail beside the lesson, so
 * it stays on screen and keeps its filesystem across every step. This step is
 * the checklist that goes with it, which means the goals are readable while the
 * learner types instead of scrolled off the bottom of a tall terminal.
 */
export function LabStep({
  lab,
  progress,
  hydrated,
}: {
  lab: Lab;
  progress: LessonProgress;
  hydrated: boolean;
}) {
  const done = lab.objectives.filter(
    (objective) => hydrated && progress.objectives[objective.id] === true,
  ).length;

  return (
    <section>
      <h2 className="mb-2 font-mono text-xl font-bold">Try it</h2>
      <p className="prose-lesson text-fg mb-6 max-w-[60ch]">
        <RichText>{lab.brief}</RichText>
      </p>

      <div className="border-line bg-surface rounded border p-4">
        <p className="text-faint mb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
          Your goals — {done} of {lab.objectives.length} done
        </p>
        <ul className="flex flex-col gap-2">
          {lab.objectives.map((objective) => {
            const complete = hydrated && progress.objectives[objective.id] === true;
            return (
              <li
                key={objective.id}
                data-testid="objective"
                data-done={complete}
                className="flex items-baseline gap-2.5 font-serif text-[0.97rem]"
              >
                <span
                  className={`shrink-0 font-mono text-xs ${complete ? 'text-pass' : 'text-faint'}`}
                  aria-hidden
                >
                  {complete ? '[✓]' : '[ ]'}
                </span>
                <span className={complete ? 'text-muted line-through' : 'text-fg'}>
                  <RichText>{objective.text}</RichText>
                </span>
                <span className="sr-only">{complete ? 'complete' : 'incomplete'}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-faint mt-3 font-mono text-[11px]">
        Use the terminal beside this lesson. On a small screen, open it with the button in the
        corner. Ticks appear here as you go.
      </p>
    </section>
  );
}
