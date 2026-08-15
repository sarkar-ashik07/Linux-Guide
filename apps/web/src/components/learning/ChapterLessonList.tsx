'use client';

import type { Status } from '@linuxguide/curriculum';
import Link from 'next/link';
import { useProgress } from '@/lib/progress/store';

const MARK: Record<Status, string> = {
  locked: '🔒',
  available: '○',
  'in-progress': '◐',
  complete: '✓',
};

const TONE: Record<Status, string> = {
  locked: 'text-faint',
  available: 'text-muted',
  'in-progress': 'text-accent',
  complete: 'text-pass',
};

/** The lessons of one chapter, then its test. */
export function ChapterLessonList({ chapterPath }: { chapterPath: string }) {
  const { outline } = useProgress();

  const node = outline
    .flatMap((course) => course.chapters)
    .find((chapter) => chapter.chapter.path === chapterPath);
  if (!node) return null;

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {node.lessons.map((lessonNode) => {
          const locked = lessonNode.status === 'locked';
          const { lesson } = lessonNode;

          const row = (
            <div
              className={`bg-surface flex items-baseline gap-3 rounded border p-4 ${
                lessonNode.status === 'complete' ? 'border-pass' : 'border-line'
              } ${locked ? 'opacity-70' : 'hover:border-accent'}`}
            >
              <span aria-hidden className={`shrink-0 font-mono text-sm ${TONE[lessonNode.status]}`}>
                {MARK[lessonNode.status]}
              </span>
              <span className="text-faint shrink-0 font-mono text-xs tabular-nums">
                {lesson.number}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[13.5px] font-bold">{lesson.title}</p>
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
            <li key={lesson.path}>
              {locked ? row : <Link href={`/learning/${lesson.path}`}>{row}</Link>}
            </li>
          );
        })}
      </ol>

      <ExamRow
        href={`/learning/${chapterPath}/test`}
        title="Chapter test"
        status={node.test.status}
        lockedReason={node.test.lockedReason}
        blurb={`${node.test.itemCount} questions, then a terminal. Every answer must be right. Retake as often as you like.`}
      />

      {/*
        Rendered after the chapter test and marked out from it, because it is
        not this chapter's exam — it covers everything up to here, and it is
        what actually opens the next chapter.
      */}
      {node.milestone ? (
        <ExamRow
          href={`/learning/${node.milestone.milestone.path}`}
          title={node.milestone.milestone.title}
          status={node.milestone.status}
          lockedReason={node.milestone.lockedReason}
          blurb={`${coveredRange(
            node.chapter.number,
            node.milestone.milestone.covers.length,
          )} in one exam. ${node.milestone.itemCount.toString()} questions, then a machine you have not seen before.`}
          emphasis
        />
      ) : null}
    </div>
  );
}

/**
 * Names the chapters a milestone covers.
 *
 * Coverage runs from the chapter after the previous milestone up to this one,
 * so the range is contiguous and its length is all that is needed. Saying
 * "Chapters 1 to 6" for the second milestone was wrong and read as though the
 * learner had to revisit the whole course.
 */
function coveredRange(chapterNumber: number, covered: number): string {
  const first = chapterNumber - covered + 1;
  if (first >= chapterNumber) return `Everything from Chapter ${chapterNumber.toString()}`;
  return `Everything from Chapters ${first.toString()} to ${chapterNumber.toString()}`;
}

function ExamRow({
  href,
  title,
  blurb,
  status,
  lockedReason,
  emphasis = false,
}: {
  href: string;
  title: string;
  blurb: string;
  status: Status;
  lockedReason?: string | undefined;
  emphasis?: boolean;
}) {
  const locked = status === 'locked';

  const row = (
    <div
      className={`bg-inset flex items-baseline gap-3 rounded p-4 ${
        emphasis ? 'border-2' : 'border border-dashed'
      } ${status === 'complete' ? 'border-pass' : emphasis ? 'border-accent' : 'border-line'} ${
        locked ? 'opacity-70' : 'hover:border-accent'
      }`}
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
