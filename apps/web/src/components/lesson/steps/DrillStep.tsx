'use client';

import { drillAccepts, type Drill, type Lesson } from '@linuxguide/curriculum';
import { useEffect, useRef, useState } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Button, ProgressBar } from '@/components/ui/Primitives';
import type { LessonProgress } from '@/lib/progress/types';

type Verdict = 'unanswered' | 'correct' | 'incorrect' | 'hint' | 'revealed';

/**
 * Step 3. One drill on screen at a time.
 *
 * The old page showed every drill at once with "Show answer" beside each, so
 * the answers to drills two and three were visible while working on drill one.
 * Here the next drill does not exist until this one is solved.
 */
export function DrillStep({
  lesson,
  progress,
  hydrated,
  onSolved,
}: {
  lesson: Lesson;
  progress: LessonProgress;
  hydrated: boolean;
  onSolved: (drillId: string, answer: string) => void;
}) {
  /*
   * Open on the first unsolved drill, so returning to a half-finished lesson
   * does not replay work already done.
   *
   * Held as null until storage has been read, and set exactly once. Recomputing
   * it as drills are solved would jump the learner to the next drill the
   * instant they got one right, before they had read the explanation.
   */
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!hydrated || index !== null) return;
    const firstUnsolved = lesson.drills.findIndex(
      (drill) => progress.drills[drill.id] === undefined,
    );
    setIndex(firstUnsolved === -1 ? lesson.drills.length - 1 : firstUnsolved);
  }, [hydrated, index, lesson.drills, progress.drills]);

  const current = index ?? 0;
  const drill = lesson.drills[current];
  if (!drill) return null;

  const solvedCount = lesson.drills.filter(
    (candidate) => progress.drills[candidate.id] !== undefined,
  ).length;

  const isLast = current === lesson.drills.length - 1;

  return (
    <section>
      <h2 className="mb-2 font-mono text-xl font-bold">Practice</h2>
      <p className="prose-lesson text-muted mb-5 max-w-[54ch]">
        Type each command yourself. Reading a command is not the same as typing it.
      </p>

      <div className="mb-5 flex items-center gap-3">
        <ProgressBar done={hydrated ? solvedCount : 0} total={lesson.drills.length} width={14} />
        <span className="text-faint font-mono text-[11px] tabular-nums">
          {hydrated ? solvedCount : 0} of {lesson.drills.length} done
        </span>
      </div>

      <DrillCard
        key={drill.id}
        drill={drill}
        index={current}
        total={lesson.drills.length}
        initialAnswer={hydrated ? progress.drills[drill.id]?.answer : undefined}
        onSolved={(answer) => onSolved(drill.id, answer)}
        onNext={isLast ? undefined : () => setIndex(current + 1)}
      />
    </section>
  );
}

function DrillCard({
  drill,
  index,
  total,
  initialAnswer,
  onSolved,
  onNext,
}: {
  drill: Drill;
  index: number;
  total: number;
  initialAnswer?: string | undefined;
  onSolved: (answer: string) => void;
  onNext?: (() => void) | undefined;
}) {
  const [value, setValue] = useState(initialAnswer ?? '');
  const [verdict, setVerdict] = useState<Verdict>(initialAnswer ? 'correct' : 'unanswered');
  const [revealed, setRevealed] = useState(false);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /*
   * Saved progress arrives *after* mount, so `useState` has already run with an
   * empty value by the time it lands. Without this the card renders blank on
   * every reload even though the drill was passed — which is exactly what the
   * "progress survives a reload" journey test catches.
   *
   * Skipped once the learner has typed, so a late load can never overwrite work
   * in progress.
   */
  useEffect(() => {
    if (initialAnswer === undefined || touched) return;
    setValue(initialAnswer);
    setVerdict('correct');
  }, [initialAnswer, touched]);

  useEffect(() => {
    if (initialAnswer === undefined) inputRef.current?.focus();
  }, [initialAnswer]);

  const solved = verdict === 'correct';

  const check = () => {
    if (drillAccepts(drill, value)) {
      setVerdict('correct');
      onSolved(value.trim().replace(/\s+/g, ' '));
    } else {
      setVerdict('incorrect');
    }
  };

  return (
    <div
      className={`bg-surface rounded border p-5 ${solved ? 'border-pass' : 'border-line'}`}
      data-testid="drill"
      data-solved={solved}
    >
      <p className="text-faint mb-2 font-mono text-[10px] uppercase tracking-[0.1em]">
        Drill {index + 1} of {total}
      </p>
      <p className="prose-lesson text-fg mb-4 text-[1.05rem]">
        <RichText>{drill.prompt}</RichText>
      </p>

      <div className="flex items-stretch gap-2">
        <div
          className={`bg-term-bg flex min-w-0 flex-1 items-center gap-2 rounded-sm border px-3 ${
            verdict === 'incorrect' ? 'border-fail' : solved ? 'border-pass' : 'border-line'
          }`}
        >
          <span className="text-term-dim shrink-0 font-mono text-[13px]" aria-hidden>
            $
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => {
              setTouched(true);
              setValue(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (solved) onNext?.();
              else check();
            }}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[13.5px] outline-none"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`Answer for drill ${index + 1}`}
          />
        </div>
        <Button onClick={check} disabled={solved} data-testid="drill-check">
          Check
        </Button>
      </div>

      {verdict !== 'unanswered' ? (
        <div className="mt-4 text-sm" role="status">
          <span
            className={`font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${
              solved ? 'text-pass' : verdict === 'hint' ? 'text-info' : 'text-fail'
            }`}
          >
            {solved
              ? 'Correct'
              : verdict === 'hint'
                ? 'Hint'
                : verdict === 'revealed'
                  ? 'Answer'
                  : 'Not quite'}
          </span>
          <div className="prose-lesson text-muted mt-1.5">
            {solved ? <RichText>{drill.explain}</RichText> : null}
            {verdict === 'hint' && drill.hint ? <RichText>{drill.hint}</RichText> : null}
            {verdict === 'incorrect' ? (
              <span>That is not it. Look back at the command list, then try again.</span>
            ) : null}
            {verdict === 'revealed' ? (
              <span>
                The answer is <code className="inline-code">{drill.answer}</code>. Type it in
                yourself to carry on — reading it is not the same as typing it.
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {solved && onNext ? (
        <div className="mt-5">
          <Button onClick={onNext}>Next drill →</Button>
        </div>
      ) : null}

      {!solved ? (
        <div className="mt-5 flex gap-4">
          {drill.hint ? (
            <UnderlineButton onClick={() => setVerdict('hint')}>Hint</UnderlineButton>
          ) : null}
          {/* Two clicks, not one. The extra step is the point: it is meant to
              be easier to think for a moment than to reach for the answer. */}
          {revealed ? (
            <UnderlineButton onClick={() => setVerdict('revealed')}>
              Yes, show me the answer
            </UnderlineButton>
          ) : (
            <UnderlineButton onClick={() => setRevealed(true)}>Show answer</UnderlineButton>
          )}
        </div>
      ) : null}
    </div>
  );
}

function UnderlineButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-faint hover:text-accent font-mono text-[11.5px] underline underline-offset-4"
    >
      {children}
    </button>
  );
}
