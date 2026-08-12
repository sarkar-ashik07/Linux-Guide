'use client';

import { LESSONS, getLesson, getNextAvailableLesson } from '@linuxguide/curriculum';
import { ButtonLink, ProgressBar } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

/**
 * The personalised strip on the dashboard.
 *
 * A client island so the surrounding page stays static and indexable. Renders a
 * neutral "start here" state until storage has been read, which is also the
 * correct first-visit experience.
 */
export function ProgressSummary() {
  const { completedLessonIds, dueReviews, state, hydrated } = useProgress();

  const next = hydrated ? (getNextAvailableLesson(completedLessonIds) ?? LESSONS[0]) : LESSONS[0];
  const done = hydrated ? completedLessonIds.size : 0;
  const started = done > 0;

  if (!next) return null;

  return (
    <div className="flex flex-col gap-4">
      <ProgressBar done={done} total={LESSONS.length} width={24} className="text-lg" />

      <p className="text-muted font-mono text-xs">
        {hydrated ? (
          <>
            {done} of {LESSONS.length} lessons complete · {state.streak.days} day streak ·{' '}
            {dueReviews.length} due for review
          </>
        ) : (
          <>{LESSONS.length} lessons available</>
        )}
      </p>

      <div className="flex flex-wrap gap-2.5">
        <ButtonLink href={`/learn/${next.slug}`}>
          {started ? 'Continue' : 'Start'} → {next.title}
        </ButtonLink>
        {hydrated && dueReviews.length > 0 ? (
          <ButtonLink href="/review" variant="ghost">
            Review {dueReviews.length} drill{dueReviews.length === 1 ? '' : 's'}
          </ButtonLink>
        ) : null}
        <ButtonLink href="/sandbox" variant="ghost">
          Open free terminal
        </ButtonLink>
      </div>
    </div>
  );
}

/** Per-lesson completion ticks in the syllabus list. */
export function LessonStatus({ lessonId }: { lessonId: string }) {
  const { isLessonComplete, hydrated } = useProgress();
  const done = hydrated && isLessonComplete(lessonId);
  const lesson = getLesson(lessonId);

  return (
    <span
      className={`shrink-0 font-mono text-xs ${done ? 'text-pass' : 'text-faint'}`}
      aria-label={done ? 'Complete' : 'Not started'}
      data-testid="lesson-status"
      data-done={done}
      title={lesson?.title}
    >
      {done ? '✓' : '·'}
    </span>
  );
}
