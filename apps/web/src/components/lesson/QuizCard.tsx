'use client';

import type { QuizQuestion } from '@linuxguide/curriculum';
import { useState } from 'react';
import { RichText } from '@/components/prose/RichText';

/**
 * A wrong answer is revealed, explained, and then re-offered.
 *
 * The question is not locked out, because the goal is understanding rather than
 * assessment — a learner who now knows the answer should be able to record it.
 */
export function QuizCard({
  question,
  answered,
  onCorrect,
}: {
  question: QuizQuestion;
  answered: boolean;
  onCorrect: () => void;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const settled = answered || chosen === question.answer;

  const choose = (index: number) => {
    setChosen(index);
    if (index === question.answer) onCorrect();
  };

  return (
    <div className="border-line bg-surface rounded border p-4" data-testid="quiz">
      <p className="prose-lesson text-fg mb-3 text-[1.03rem]">
        <RichText>{question.question}</RichText>
      </p>

      <div className="flex flex-col gap-1.5" role="group">
        {question.options.map((option, index) => {
          const isAnswer = index === question.answer;
          const isChosenWrong = chosen === index && !isAnswer;
          const reveal = chosen !== null || answered;

          return (
            <button
              key={index}
              type="button"
              onClick={() => choose(index)}
              disabled={settled}
              className={`flex items-baseline gap-2.5 rounded-sm border px-3 py-2.5 text-left font-serif text-[0.97rem] transition-colors ${
                reveal && isAnswer
                  ? 'border-pass'
                  : isChosenWrong
                    ? 'border-fail'
                    : 'border-line hover:border-accent'
              } ${settled ? 'cursor-default' : ''} bg-bg text-fg`}
            >
              <span
                className={`shrink-0 font-mono text-[11px] ${
                  reveal && isAnswer ? 'text-pass' : isChosenWrong ? 'text-fail' : 'text-faint'
                }`}
              >
                {String.fromCharCode(97 + index)})
              </span>
              <span>
                <RichText>{option}</RichText>
              </span>
            </button>
          );
        })}
      </div>

      {chosen !== null ? (
        <div className="mt-3 text-sm" role="status">
          <span
            className={`font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${
              chosen === question.answer ? 'text-pass' : 'text-fail'
            }`}
          >
            {chosen === question.answer ? 'Correct' : 'Not quite'}
          </span>
          <p className="prose-lesson text-muted mt-1 text-[1rem]">
            <RichText>{question.explain}</RichText>
          </p>
        </div>
      ) : null}
    </div>
  );
}
