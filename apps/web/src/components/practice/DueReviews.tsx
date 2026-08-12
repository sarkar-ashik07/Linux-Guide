'use client';

import { drillAccepts, getLessonByPath } from '@linuxguide/curriculum';
import Link from 'next/link';
import { useState } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Button } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';
import type { ReviewItem } from '@/lib/progress/types';

/**
 * Drills coming back on a spaced schedule.
 *
 * A command you never type again is a command you never learned, so passed
 * drills return after one day, then three, seven, twenty-one and sixty.
 */
export function DueReviews() {
  const { dueReviews, hydrated } = useProgress();

  if (!hydrated) {
    return <p className="text-faint font-mono text-xs">Loading…</p>;
  }

  if (dueReviews.length === 0) {
    return (
      <p className="prose-lesson text-muted max-w-[56ch]">
        Nothing is due yet. Drills you have passed come back tomorrow, then three days later, then a
        week, then longer. Finish a lesson and check back.
      </p>
    );
  }

  return (
    <>
      <p className="prose-lesson text-muted mb-5 max-w-[56ch]">
        No notes and no scrolling back. If you cannot type it now, it has not stuck yet — and
        finding that out is the point.
      </p>
      <div className="flex flex-col gap-3">
        {dueReviews.map((item) => (
          <ReviewCard key={`${item.lessonPath}#${item.drillId}`} item={item} />
        ))}
      </div>
    </>
  );
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const { passReview, failReview } = useProgress();
  const [value, setValue] = useState('');
  const [verdict, setVerdict] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');

  const lesson = getLessonByPath(item.lessonPath);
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
      <p className="text-faint mb-1.5 font-mono text-[10px] uppercase tracking-[0.1em]">
        <Link href={`/learning/${lesson.path}`} className="hover:text-accent">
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
            {verdict === 'correct' ? 'Still yours' : `Not quite — the answer was ${drill.answer}`}
          </span>
        </p>
      ) : null}
    </div>
  );
}
