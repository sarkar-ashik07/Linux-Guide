'use client';

import { ALL_LESSONS, LESSON_STEP_LABELS } from '@linuxguide/curriculum';
import { ButtonLink, ProgressBar } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

/**
 * The single next action.
 *
 * A client island so the page around it stays static and indexable. Renders the
 * first lesson as a neutral "start here" until storage has been read, which is
 * also the correct first-visit state.
 */
export function ContinueCard() {
  const { nextUp, completedCount, dueReviews, lessonProgress, hydrated } = useProgress();

  const total = ALL_LESSONS.length;

  if (nextUp.kind === 'done') {
    return (
      <div className="border-pass bg-surface rounded border p-5">
        <p className="text-pass mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
          All finished
        </p>
        <p className="prose-lesson text-fg mb-4">
          You have completed every chapter available. More are being written.
        </p>
        <ButtonLink href="/practice" variant="ghost">
          Keep practising
        </ButtonLink>
      </div>
    );
  }

  const href =
    nextUp.kind === 'lesson'
      ? `/learning/${nextUp.lesson.path}`
      : nextUp.kind === 'milestone'
        ? `/learning/${nextUp.milestone.path}`
        : `/learning/${nextUp.chapter.path}/test`;

  const title =
    nextUp.kind === 'lesson'
      ? nextUp.lesson.title
      : nextUp.kind === 'milestone'
        ? nextUp.milestone.title
        : `${nextUp.chapter.title} — test`;

  const resumeStep =
    nextUp.kind === 'lesson' ? lessonProgress(nextUp.lesson.path).lastStep : undefined;

  const started = hydrated && completedCount > 0;

  const eyebrow =
    nextUp.kind === 'test'
      ? 'Next — chapter test'
      : nextUp.kind === 'milestone'
        ? 'Next — milestone exam'
        : started
          ? 'Continue'
          : 'Start here';

  return (
    <div className="border-line bg-surface rounded border p-5">
      <p className="text-faint mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
        {eyebrow}
      </p>

      <p className="mb-1 font-mono text-lg font-bold">{title}</p>
      <p className="text-muted mb-4 font-mono text-xs">
        {nextUp.course.title} · Chapter {nextUp.chapter.number}
        {resumeStep ? ` · you were on ${LESSON_STEP_LABELS[resumeStep]}` : ''}
      </p>

      <div className="mb-5 flex items-center gap-3">
        <ProgressBar done={hydrated ? completedCount : 0} total={total} width={20} />
        <span className="text-muted font-mono text-xs tabular-nums">
          {hydrated ? completedCount : 0} of {total} lessons
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <ButtonLink href={href}>{started || resumeStep ? 'Continue' : 'Start'} →</ButtonLink>
        {hydrated && dueReviews.length > 0 ? (
          <ButtonLink href="/practice" variant="ghost">
            Review {dueReviews.length} drill{dueReviews.length === 1 ? '' : 's'}
          </ButtonLink>
        ) : null}
      </div>
    </div>
  );
}
