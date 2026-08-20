'use client';

import Link from 'next/link';
import { ProgressBar } from '@/components/ui/Primitives';
import { usePythonOutline } from '@/lib/progress/python';

/**
 * The Python course and chapter listings.
 *
 * **These mirror `ChapterList` and `ChapterLessonList` line for line, and that
 * is the whole design brief.** The first version of this file invented its own
 * layout — one bordered box with hairline separators, a lesson's summary
 * *replaced* by its locked reason, and no number on a locked row — so a learner
 * moving between courses met two different products. The registry components
 * cannot simply be reused because they read the registry outline through
 * `useProgress`, and Python is not in the registry yet. Until it is, matching
 * them is a rule, not a preference.
 *
 * Both files go away the moment the course joins `COURSE_INPUTS`.
 */

const MARK = { locked: '🔒', available: '○', 'in-progress': '◐', complete: '✓' } as const;

const TONE = {
  locked: 'text-faint',
  available: 'text-muted',
  'in-progress': 'text-accent',
  complete: 'text-pass',
} as const;

type Status = keyof typeof MARK;

/** The chapters of the course. The sibling of `ChapterList`. */
export function PythonCourseOutline() {
  const { outline, hydrated, next } = usePythonOutline();

  return (
    <>
      {hydrated && next ? (
        <div className="border-accent/40 bg-surface mb-8 rounded border px-5 py-4">
          <p className="text-accent mb-1 font-mono text-[10px] uppercase tracking-[0.12em]">
            Next up
          </p>
          <Link href={next.href} className="font-mono text-[15px] hover:underline">
            {next.label} →
          </Link>
        </div>
      ) : null}

      <ol className="flex flex-col gap-2.5">
        {outline.map((node) => {
          const locked = node.status === 'locked';
          const done = node.status === 'complete';
          const minutes = node.chapter.lessons.reduce((total, lesson) => total + lesson.minutes, 0);

          return (
            <li key={node.chapter.slug}>
              <Link
                href={`/learning/python-from-zero/${node.chapter.slug}`}
                className={`bg-surface hover:border-accent block rounded border p-4 ${
                  done ? 'border-pass' : 'border-line'
                } ${locked ? 'opacity-70' : ''}`}
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className={`shrink-0 font-mono text-lg font-bold tabular-nums ${
                      locked ? 'text-faint' : done ? 'text-pass' : 'text-accent'
                    }`}
                  >
                    {String(node.number).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-bold">{node.chapter.title}</p>
                    <p className="prose-lesson text-muted text-[0.92rem]">{node.chapter.goal}</p>

                    {locked ? (
                      <p className="text-faint mt-2 font-mono text-[11px]">
                        🔒 {node.lockedReason}
                      </p>
                    ) : (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                        <ProgressBar
                          done={hydrated ? node.lessonsComplete : 0}
                          total={node.lessons.length}
                          width={12}
                        />
                        <span className="text-faint font-mono text-[11px] tabular-nums">
                          {hydrated ? node.lessonsComplete : 0}/{node.lessons.length} lessons ·{' '}
                          {minutes} min
                          {done ? ' · test passed' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/** The lessons of one chapter, then its test. The sibling of `ChapterLessonList`. */
export function PythonChapterLessons({ chapterSlug }: { chapterSlug: string }) {
  const { outline, hydrated } = usePythonOutline();
  const node = outline.find((candidate) => candidate.chapter.slug === chapterSlug);
  if (!node) return null;

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {node.lessons.map((lessonNode) => {
          const status: Status = hydrated ? lessonNode.status : 'available';
          const locked = status === 'locked';
          const { lesson } = lessonNode;

          const row = (
            <div
              className={`bg-surface flex items-baseline gap-3 rounded border p-4 ${
                status === 'complete' ? 'border-pass' : 'border-line'
              } ${locked ? 'opacity-70' : 'hover:border-accent'}`}
            >
              <span aria-hidden className={`shrink-0 font-mono text-sm ${TONE[status]}`}>
                {MARK[status]}
              </span>
              {/*
                The number stays on a locked row. Replacing it with the padlock
                loses the learner's place in the chapter at exactly the moment
                they are looking for it, and the padlock is already beside it.
              */}
              <span className="text-faint shrink-0 font-mono text-xs tabular-nums">
                {lessonNode.number}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[13.5px] font-bold">{lesson.title}</p>
                {/*
                  The summary stays too. It said what the lesson is about, and a
                  learner deciding what to work towards needs that more on a
                  locked row than on an open one.
                */}
                <p className="prose-lesson text-muted text-[0.9rem]">{lesson.summary}</p>
                {locked ? (
                  <p className="text-faint mt-1.5 font-mono text-[11px]">
                    {lessonNode.lockedReason}
                  </p>
                ) : null}
              </div>
              <span className="text-faint shrink-0 font-mono text-[11px] tabular-nums">
                {lesson.minutes} min
              </span>
            </div>
          );

          return (
            <li key={lessonNode.path}>
              {locked ? row : <Link href={`/learning/${lessonNode.path}`}>{row}</Link>}
            </li>
          );
        })}
      </ol>

      <ExamRow
        href={`/learning/${node.test.path}`}
        title="Chapter test"
        status={hydrated ? node.test.status : 'available'}
        lockedReason={node.test.lockedReason}
        blurb={`${node.test.questionCount} questions, then a Python console. Every answer must be right. Retake as often as you like.`}
      />
    </div>
  );
}

function ExamRow({
  href,
  title,
  blurb,
  status,
  lockedReason,
}: {
  href: string;
  title: string;
  blurb: string;
  status: Status;
  lockedReason?: string | undefined;
}) {
  const locked = status === 'locked';

  const row = (
    <div
      className={`bg-inset flex items-baseline gap-3 rounded border border-dashed p-4 ${
        status === 'complete' ? 'border-pass' : 'border-line'
      } ${locked ? 'opacity-70' : 'hover:border-accent'}`}
    >
      <span aria-hidden className={`shrink-0 font-mono text-sm ${TONE[status]}`}>
        {MARK[status]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[13.5px] font-bold">{title}</p>
        <p className="prose-lesson text-muted text-[0.9rem]">
          {status === 'complete'
            ? 'Passed. You can retake it any time.'
            : locked
              ? lockedReason
              : blurb}
        </p>
      </div>
    </div>
  );

  return locked ? row : <Link href={href}>{row}</Link>;
}
