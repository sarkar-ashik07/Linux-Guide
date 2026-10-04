'use client';

import Link from 'next/link';
import { Pill, ProgressBar } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

const LEVEL_LABEL = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
} as const;

export function CourseList() {
  const { outline, hydrated } = useProgress();

  return (
    <ol className="flex flex-col gap-4">
      {outline.map((node) => {
        const locked = node.status === 'locked';

        return (
          <li key={node.course.slug}>
            <Link
              href={`/learning/${node.course.slug}`}
              className={`border-line bg-surface hover:border-accent group block rounded-md border p-6 transition-colors ${
                locked ? 'opacity-70' : ''
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center gap-2.5">
                <span className="text-accent font-mono text-lg font-bold tabular-nums">
                  {String(node.course.number).padStart(2, '0')}
                </span>
                <span className="font-mono text-base font-bold">{node.course.title}</span>
                <Pill tone={locked ? 'neutral' : node.status === 'complete' ? 'done' : 'active'}>
                  {LEVEL_LABEL[node.course.level]}
                </Pill>
              </div>

              <p className="prose-lesson text-muted mb-4">{node.course.subtitle}</p>

              {locked ? (
                <p className="text-faint font-mono text-[11px]">🔒 {node.lockedReason}</p>
              ) : (
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <ProgressBar
                      done={hydrated ? node.chaptersComplete : 0}
                      total={node.chapters.length}
                      width={16}
                    />
                    <span className="text-muted font-mono text-xs tabular-nums">
                      {hydrated ? node.chaptersComplete : 0} of {node.chapters.length} chapters ·{' '}
                      {node.course.lessonCount} lessons · about{' '}
                      {Math.round(node.course.minutes / 60)}h
                    </span>
                  </div>
                  <span className="text-accent font-mono text-xs font-bold uppercase group-hover:underline">
                    View course →
                  </span>
                </div>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
