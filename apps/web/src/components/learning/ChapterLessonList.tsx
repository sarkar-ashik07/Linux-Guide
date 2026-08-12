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

      <TestRow
        href={`/learning/${chapterPath}/test`}
        status={node.test.status}
        itemCount={node.test.itemCount}
        lockedReason={node.test.lockedReason}
      />
    </div>
  );
}

function TestRow({
  href,
  status,
  itemCount,
  lockedReason,
}: {
  href: string;
  status: Status;
  itemCount: number;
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
        <p className="font-mono text-[13.5px] font-bold">Chapter test</p>
        <p className="prose-lesson text-muted text-[0.9rem]">
          {status === 'complete'
            ? 'Passed. You can retake it any time.'
            : locked
              ? lockedReason
              : `${itemCount} questions. Every answer must be right. Retake as often as you like.`}
        </p>
      </div>
    </div>
  );

  return locked ? row : <Link href={href}>{row}</Link>;
}
