'use client';

import type { Lesson, QuizQuestion } from '@linuxguide/curriculum';
import { useEffect, useState } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Button, ProgressBar } from '@/components/ui/Primitives';
import type { LessonProgress } from '@/lib/progress/types';

/**
 * Step 5. One question at a time, and a wrong answer reveals nothing.
 *
 * The old card highlighted the correct option in green the moment anything was
 * clicked, so one wrong guess handed over the answer and the question recorded
 * as passed. Here a wrong answer marks only the option that was chosen,
 * explains the idea, and asks again.
 */
export function QuizStep({
  lesson,
  progress,
  hydrated,
  onCorrect,
}: {
  lesson: Lesson;
  progress: LessonProgress;
  hydrated: boolean;
  onCorrect: (questionId: string) => void;
}) {
  // Set once, after storage is read. See the note in DrillStep: recomputing
  // this would skip the learner past the explanation they just earned.
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!hydrated || index !== null) return;
    const firstUnanswered = lesson.quiz.findIndex(
      (question) => progress.quiz[question.id] !== true,
    );
    setIndex(firstUnanswered === -1 ? lesson.quiz.length - 1 : firstUnanswered);
  }, [hydrated, index, lesson.quiz, progress.quiz]);

  const current = index ?? 0;
  const question = lesson.quiz[current];
  if (!question) return null;

  const answered = lesson.quiz.filter((candidate) => progress.quiz[candidate.id] === true).length;
  const isLast = current === lesson.quiz.length - 1;

  return (
    <section>
      <h2 className="mb-2 font-mono text-xl font-bold">Check</h2>
      <p className="prose-lesson text-muted mb-5 max-w-[54ch]">
        A few questions on what you just read. Getting one wrong costs nothing — you can try again.
      </p>

      <div className="mb-5 flex items-center gap-3">
        <ProgressBar done={hydrated ? answered : 0} total={lesson.quiz.length} width={14} />
        <span className="text-faint font-mono text-[11px] tabular-nums">
          {hydrated ? answered : 0} of {lesson.quiz.length} answered
        </span>
      </div>

      <QuizCard
        key={question.id}
        question={question}
        index={current}
        total={lesson.quiz.length}
        alreadyAnswered={hydrated && progress.quiz[question.id] === true}
        onCorrect={() => onCorrect(question.id)}
        onNext={isLast ? undefined : () => setIndex(current + 1)}
      />
    </section>
  );
}

function QuizCard({
  question,
  index,
  total,
  alreadyAnswered,
  onCorrect,
  onNext,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  alreadyAnswered: boolean;
  onCorrect: () => void;
  onNext?: (() => void) | undefined;
}) {
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [settled, setSettled] = useState(alreadyAnswered);

  // Same late-hydration problem as the drill card: storage is read after mount,
  // so a question answered in an earlier session would render unanswered.
  useEffect(() => {
    if (alreadyAnswered) setSettled(true);
  }, [alreadyAnswered]);

  const choose = (choice: number) => {
    if (settled) return;
    if (choice === question.answer) {
      setSettled(true);
      onCorrect();
    } else if (!wrongChoices.includes(choice)) {
      setWrongChoices([...wrongChoices, choice]);
    }
  };

  return (
    <div className="border-line bg-surface rounded border p-5" data-testid="quiz">
      <p className="text-faint mb-2 font-mono text-[10px] uppercase tracking-[0.1em]">
        Question {index + 1} of {total}
      </p>
      <p className="prose-lesson text-fg mb-4 text-[1.05rem]">
        <RichText>{question.question}</RichText>
      </p>

      <div className="flex flex-col gap-2" role="group">
        {question.options.map((option, optionIndex) => {
          const isWrong = wrongChoices.includes(optionIndex);
          // Only the correct option is ever marked, and only after it is chosen.
          const isRight = settled && optionIndex === question.answer;

          return (
            <button
              key={optionIndex}
              type="button"
              onClick={() => choose(optionIndex)}
              disabled={settled || isWrong}
              className={`flex items-baseline gap-2.5 rounded-sm border px-3 py-2.5 text-left font-serif text-[0.97rem] transition-colors ${
                isRight
                  ? 'border-pass'
                  : isWrong
                    ? 'border-fail opacity-50'
                    : 'border-line hover:border-accent'
              } bg-bg text-fg ${settled ? 'cursor-default' : ''}`}
            >
              <span
                className={`shrink-0 font-mono text-[11px] ${
                  isRight ? 'text-pass' : isWrong ? 'text-fail' : 'text-faint'
                }`}
              >
                {String.fromCharCode(97 + optionIndex)})
              </span>
              <span>
                <RichText>{option}</RichText>
              </span>
            </button>
          );
        })}
      </div>

      {settled ? (
        <div className="mt-4 text-sm" role="status">
          <span className="text-pass font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
            Correct
          </span>
          <p className="prose-lesson text-muted mt-1.5">
            <RichText>{question.explain}</RichText>
          </p>
          {onNext ? (
            <div className="mt-4">
              <Button onClick={onNext}>Next question →</Button>
            </div>
          ) : null}
        </div>
      ) : wrongChoices.length > 0 ? (
        <p className="text-fail mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
          Not that one. Try again.
        </p>
      ) : null}
    </div>
  );
}
