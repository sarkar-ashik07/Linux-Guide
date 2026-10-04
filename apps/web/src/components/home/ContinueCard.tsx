'use client';

import { ALL_LESSONS, LESSON_STEP_LABELS } from '@linuxguide/curriculum';
import { ButtonLink } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

/**
 * The single next action.
 *
 * A client island so the page around it stays static and indexable. Renders the
 * first lesson as a neutral "start here" until storage has been read, which is
 * also the correct first-visit state.
 */
export function ContinueCard() {
  const { nextUp, completedCount, dueReviews, lessonProgress, outline, hydrated } = useProgress();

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

  const courseNode = outline.find((node) => node.course.slug === nextUp.course.slug);
  const courseDone = courseNode?.chapters.reduce((sum, node) => sum + node.lessonsComplete, 0) ?? 0;
  const courseTotal = nextUp.course.lessonCount;
  const coursePercent = courseTotal > 0 ? Math.round((courseDone / courseTotal) * 100) : 0;
  const started = hydrated && (courseDone > 0 || resumeStep !== undefined);

  const eyebrow =
    nextUp.kind === 'test'
      ? 'Next — chapter test'
      : nextUp.kind === 'milestone'
        ? 'Next — milestone exam'
        : started
          ? 'Continue'
          : 'Start here';

  return (
    <div className="border-line bg-surface relative overflow-hidden rounded-md border p-6 shadow-[0_8px_28px_-24px_rgba(36,29,20,0.55)] sm:p-8">
      <span aria-hidden className="bg-accent absolute inset-y-0 left-0 w-1" />
      <p className="text-accent mb-3 font-mono text-xs font-bold uppercase tracking-[0.12em]">
        {eyebrow}
      </p>

      <p className="mb-1 font-mono text-[clamp(1.35rem,2vw,1.7rem)] font-bold leading-tight tracking-tight">
        {title}
      </p>
      <p className="text-muted mb-6 font-mono text-sm">
        {nextUp.course.title} · Chapter {nextUp.chapter.number}
        {resumeStep ? ` · you were on ${LESSON_STEP_LABELS[resumeStep]}` : ''}
      </p>

      <div className="mb-6 max-w-xl">
        <div className="text-muted mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
          <span>{nextUp.course.title} progress</span>
          <span>
            {hydrated ? courseDone : 0} of {courseTotal} lessons
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`${nextUp.course.title} progress`}
          aria-valuemin={0}
          aria-valuemax={courseTotal}
          aria-valuenow={hydrated ? courseDone : 0}
          className="bg-inset h-2 overflow-hidden rounded-full"
        >
          <div
            className="bg-accent h-full rounded-full"
            style={{ width: `${hydrated ? coursePercent : 0}%` }}
          />
        </div>
        <p className="text-faint mt-2 font-mono text-xs tabular-nums">
          Overall: {hydrated ? completedCount : 0} of {total} lessons
        </p>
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
