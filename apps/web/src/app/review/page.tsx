'use client';

import { drillAccepts, getLesson } from '@linuxguide/curriculum';
import Link from 'next/link';
import { useState } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Button, ButtonLink, Eyebrow } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';
import type { ReviewItem } from '@/lib/progress/types';

/**
 * Cold recall of drills already passed.
 *
 * Client-rendered because it is entirely personal — there is nothing here worth
 * indexing, and the page is meaningless without stored progress.
 */
export default function ReviewPage() {
  const { dueReviews, hydrated } = useProgress();

  if (!hydrated) {
    return (
      <Shell>
        <p className="text-faint font-mono text-xs">Loading your progress…</p>
      </Shell>
    );
  }

  if (dueReviews.length === 0) {
    return (
      <Shell>
        <h1 className="mb-2.5 mt-2.5 font-mono text-[27px] font-bold tracking-tight">
          Nothing due
        </h1>
        <p className="prose-lesson text-muted max-w-[58ch] text-[1.05rem]">
          Drills you have passed come back on a spaced schedule: one day, then three, seven,
          twenty-one, sixty. Nothing has come around yet — do a lesson, then check back tomorrow.
        </p>
        <div className="mt-6 flex gap-2.5">
          <ButtonLink href="/">Back to dashboard</ButtonLink>
        </div>
      </Shell>
    );
  }

  return (
    <Shell count={dueReviews.length}>
      <h1 className="mb-2.5 mt-2.5 font-mono text-[27px] font-bold tracking-tight">Cold recall</h1>
      <p className="prose-lesson text-muted mb-6 max-w-[52ch] text-lg italic">
        No notes, no scrolling back. If you cannot type it now, you had not learned it.
      </p>

      <div className="flex flex-col gap-3">
        {dueReviews.map((item) => (
          <ReviewCard key={`${item.lessonId}#${item.drillId}`} item={item} />
        ))}
      </div>
    </Shell>
  );
}

function Shell({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-8 sm:px-7">
      <Eyebrow>{count === undefined ? 'Review' : `Review · ${count} due`}</Eyebrow>
      {children}
    </div>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const { passReview, failReview } = useProgress();
  const [value, setValue] = useState('');
  const [verdict, setVerdict] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');

  const lesson = getLesson(item.lessonId);
  const drill = lesson?.drills.find((candidate) => candidate.id === item.drillId);
  // Content can change under a saved review; drop the item rather than crash.
  if (!lesson || !drill) return null;

  const check = () => {
    if (drillAccepts(drill, value)) {
      setVerdict('correct');
      passReview(item);
    } else {
      setVerdict('incorrect');
      failReview(item);
    }
  };

  return (
    <div
      className={`bg-surface rounded border p-4 ${
        verdict === 'correct'
          ? 'border-pass'
          : verdict === 'incorrect'
            ? 'border-fail'
            : 'border-line'
      }`}
    >
      <p className="text-faint mb-1 font-mono text-[10px] uppercase tracking-[0.1em]">
        <Link href={`/learn/${lesson.slug}`} className="hover:text-accent">
          {lesson.title}
        </Link>
      </p>
      <p className="prose-lesson text-fg mb-3 text-[1.03rem]">
        <RichText>{drill.prompt}</RichText>
      </p>

      <div className="flex items-stretch gap-2">
        <div className="border-line bg-term-bg flex min-w-0 flex-1 items-center gap-2 rounded-sm border px-3">
          <span className="text-term-dim shrink-0 font-mono text-[13px]" aria-hidden>
            $
          </span>
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                check();
              }
            }}
            disabled={verdict === 'correct'}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[13.5px] outline-none"
            spellCheck={false}
            autoComplete="off"
            aria-label={`Answer for ${lesson.title}`}
          />
        </div>
        <Button onClick={check} disabled={verdict === 'correct'}>
          Check
        </Button>
      </div>

      {verdict !== 'unanswered' ? (
        <p className="mt-3 text-sm" role="status">
          <span
            className={`font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${
              verdict === 'correct' ? 'text-pass' : 'text-fail'
            }`}
          >
            {verdict === 'correct' ? 'Still yours' : 'Gone — back to one day'}
          </span>
        </p>
      ) : null}
    </div>
  );
}
