'use client';

import Link from 'next/link';
import { ProgressBar } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

/**
 * The chapters of one course, with their lock states.
 *
 * A locked chapter is still a link. It leads to a page that says why it is
 * locked and what to do about it — which is more use than a row that ignores
 * the click.
 */
export function ChapterList({ courseSlug }: { courseSlug: string }) {
  const { outline, hydrated } = useProgress();
  const course = outline.find((node) => node.course.slug === courseSlug);
  if (!course) return null;

  return (
    <ol className="flex flex-col gap-2.5">
      {course.chapters.map((node) => {
        const locked = node.status === 'locked';
        const done = node.status === 'complete';

        return (
          <li key={node.chapter.path}>
            <Link
              href={`/learning/${node.chapter.path}`}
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
                  {String(node.chapter.number).padStart(2, '0')}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-bold">{node.chapter.title}</p>
                  <p className="prose-lesson text-muted text-[0.92rem]">{node.chapter.goal}</p>

                  {locked ? (
                    <p className="text-faint mt-2 font-mono text-[11px]">🔒 {node.lockedReason}</p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <ProgressBar
                        done={hydrated ? node.lessonsComplete : 0}
                        total={node.chapter.lessons.length}
                        width={12}
                      />
                      <span className="text-faint font-mono text-[11px] tabular-nums">
                        {hydrated ? node.lessonsComplete : 0}/{node.chapter.lessons.length} lessons
                        · {node.chapter.minutes} min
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
  );
}
