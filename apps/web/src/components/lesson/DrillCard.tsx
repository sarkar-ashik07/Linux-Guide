'use client';

import { drillAccepts, type Drill } from '@linuxguide/curriculum';
import { useEffect, useId, useState } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Button } from '@/components/ui/Primitives';

type Verdict = 'unanswered' | 'correct' | 'incorrect' | 'hint' | 'revealed';

export function DrillCard({
  drill,
  index,
  total,
  initialAnswer,
  onSolved,
}: {
  drill: Drill;
  index: number;
  total: number;
  /** Explicitly nullable: under exactOptionalPropertyTypes an absent stored
   * answer is passed as undefined rather than omitted. */
  initialAnswer?: string | undefined;
  onSolved: (answer: string) => void;
}) {
  const [value, setValue] = useState(initialAnswer ?? '');
  const [verdict, setVerdict] = useState<Verdict>(initialAnswer ? 'correct' : 'unanswered');
  const [touched, setTouched] = useState(false);
  const inputId = useId();

  /*
   * Saved progress arrives after mount, so `useState` has already run with an
   * empty value by the time it lands. Without this the card would render blank
   * on every reload even though the drill was passed — which is exactly what a
   * "progress survives a reload" test caught.
   *
   * Skipped once the learner has typed, so a late-arriving load can never
   * overwrite what they are working on.
   */
  useEffect(() => {
    if (initialAnswer === undefined || touched) return;
    setValue(initialAnswer);
    setVerdict('correct');
  }, [initialAnswer, touched]);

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
      className={`bg-surface rounded border p-4 ${solved ? 'border-pass' : 'border-line'}`}
      data-testid="drill"
      data-solved={solved}
    >
      <p className="text-faint mb-1 font-mono text-[10px] uppercase tracking-[0.1em]">
        Drill {index + 1} of {total}
      </p>
      <label htmlFor={inputId} className="prose-lesson text-fg mb-3 block text-[1.03rem]">
        <RichText>{drill.prompt}</RichText>
      </label>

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
            id={inputId}
            value={value}
            onChange={(event) => {
              setTouched(true);
              setValue(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                check();
              }
            }}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[13.5px] outline-none"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
        <Button onClick={check} data-testid="drill-check">
          Check
        </Button>
      </div>

      {verdict !== 'unanswered' ? (
        <div className="mt-3 text-sm" role="status">
          <Feedback drill={drill} verdict={verdict} />
        </div>
      ) : null}

      {!solved ? (
        <div className="mt-3 flex gap-4">
          {drill.hint ? (
            <UnderlineButton onClick={() => setVerdict('hint')}>Hint</UnderlineButton>
          ) : null}
          <UnderlineButton onClick={() => setVerdict('revealed')}>Show answer</UnderlineButton>
        </div>
      ) : null}
    </div>
  );
}

function Feedback({ drill, verdict }: { drill: Drill; verdict: Verdict }) {
  const label =
    verdict === 'correct'
      ? 'Correct'
      : verdict === 'hint'
        ? 'Hint'
        : verdict === 'revealed'
          ? 'Answer'
          : 'Not quite';

  const tone = verdict === 'correct' ? 'text-pass' : verdict === 'hint' ? 'text-info' : 'text-fail';

  return (
    <>
      <span className={`font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${tone}`}>
        {label}
      </span>
      <div className="prose-lesson text-muted mt-1 text-[1rem]">
        {verdict === 'correct' ? <RichText>{drill.explain}</RichText> : null}
        {verdict === 'hint' && drill.hint ? <RichText>{drill.hint}</RichText> : null}
        {verdict === 'incorrect' ? (
          <span>Not that one. Check the command list above, then try again.</span>
        ) : null}
        {verdict === 'revealed' ? (
          <span>
            <code className="inline-code">{drill.answer}</code> —{' '}
            <RichText>{drill.explain}</RichText>
            <span className="text-faint mt-2 block">
              Type it in yourself to mark the drill done. Reading it is not the same as typing it.
            </span>
          </span>
        ) : null}
      </div>
    </>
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
