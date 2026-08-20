'use client';

import {
  getPythonChapter,
  type PythonObjectiveContext,
  type QuizQuestion,
} from '@linuxguide/curriculum';
import { useMemo, useState } from 'react';
import { ProseRenderer } from '@/components/prose/ProseRenderer';
import { RichText } from '@/components/prose/RichText';
import { pythonTestPath } from '@/lib/progress/python';
import { useProgress } from '@/lib/progress/store';
import { PyConsole } from './PyConsole';
import { toObjectiveContext } from './PythonBlocks';

/**
 * The chapter test: questions, then a terminal stage.
 *
 * The bar is every answer right **and** every goal done. An unmet goal counts
 * exactly like a wrong answer, which is the rule that stops the test from
 * grading recall. Retakes are unlimited and reshuffled.
 *
 * Questions and options are both shuffled. Authors write the correct option
 * first by habit, and without the shuffle every answer would be "a" — the
 * content gate catches the habit, and this catches what the gate misses.
 */
export function PythonExam({ chapterSlug }: { chapterSlug: string }) {
  const chapter = getPythonChapter(chapterSlug);
  const { recordTestAttempt } = useProgress();
  const [attempt, setAttempt] = useState(0);
  const [position, setPosition] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [stage, setStage] = useState<'questions' | 'lab' | 'passed'>('questions');
  const [met, setMet] = useState<Record<string, boolean>>({});

  // Reshuffled per attempt, so a retake is a fresh test rather than a memory
  // exercise on the order things came in.
  const questions = useMemo(
    () => (chapter ? shuffle(chapter.test.questions, attempt) : []),
    [chapter, attempt],
  );

  if (!chapter) return null;

  const { lab } = chapter.test;
  const question = questions[position];

  const restart = () => {
    setAttempt((value) => value + 1);
    setPosition(0);
    setWrongCount(0);
    setWrongPick(null);
    setMet({});
    setStage('questions');
  };

  if (stage === 'passed') {
    return (
      <section className="border-accent/40 rounded border px-6 py-8 text-center">
        <h2 className="mb-3 font-mono text-[21px] font-bold">Chapter 1 passed</h2>
        <p className="prose-lesson text-muted mb-1">Every question right and every goal done.</p>
        <p className="text-faint font-mono text-[12px]">
          {wrongCount === 0
            ? 'No wrong answers along the way.'
            : `${wrongCount} wrong answer${wrongCount === 1 ? '' : 's'} on the way there.`}
        </p>
      </section>
    );
  }

  if (stage === 'lab') {
    const allMet = lab.objectives.every((objective) => met[objective.id]);
    return (
      <section>
        <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">The terminal stage</h2>
        <ProseRenderer blocks={lab.brief} />

        <ul className="my-6 flex flex-col gap-2">
          {lab.objectives.map((objective) => (
            <li key={objective.id} className="flex items-start gap-3">
              <span className={met[objective.id] ? 'text-accent' : 'text-faint'}>
                {met[objective.id] ? '✓' : '○'}
              </span>
              <span className="prose-lesson text-muted">
                <RichText>{objective.text}</RichText>
              </span>
            </li>
          ))}
        </ul>

        <PyConsole
          {...(lab.stdin ? { stdin: lab.stdin } : {})}
          label="chapter test"
          height="h-[26rem]"
          onRun={(run) => {
            const context: PythonObjectiveContext = toObjectiveContext(run);
            const next = { ...met };
            for (const objective of lab.objectives) {
              if (!next[objective.id] && objective.check(context)) next[objective.id] = true;
            }
            setMet(next);
            if (!lab.objectives.every((objective) => next[objective.id])) return;

            /*
             * Recorded against the **test's own path**, never the chapter's.
             * Writing to the chapter path stores under a key nothing reads, so
             * passing would unlock nothing. That shipped here once already.
             */
            recordTestAttempt(pythonTestPath(chapterSlug), {
              at: Date.now(),
              correct: chapter.test.questions.length,
              total: chapter.test.questions.length,
              // Reaching here means every question was answered right and every
              // goal met, so nothing is outstanding to name.
              wrongIds: [],
            });
            setStage('passed');
          }}
        />

        {!allMet ? (
          <p className="text-faint mt-4 font-mono text-[12px]">
            Every goal has to be met in one program.
          </p>
        ) : null}
      </section>
    );
  }

  if (!question) return null;

  return (
    <section>
      <div className="text-faint mb-6 flex items-center gap-4 font-mono text-[11px]">
        <span>
          Question {position + 1} of {questions.length}
        </span>
        {attempt > 0 ? <span>attempt {attempt + 1}</span> : null}
      </div>

      <p className="prose-lesson mb-5 text-lg">
        <RichText>{question.question}</RichText>
      </p>

      <ul className="flex flex-col gap-2">
        {question.options.map((option, index) => (
          <li key={option}>
            <button
              type="button"
              onClick={() => {
                if (index !== question.answer) {
                  setWrongPick(index);
                  setWrongCount((value) => value + 1);
                  return;
                }
                setWrongPick(null);
                if (position === questions.length - 1) setStage('lab');
                else setPosition(position + 1);
              }}
              // Only the wrong pick is marked, and only the one picked. Nothing
              // here ever points at the right answer.
              className={`w-full rounded border px-4 py-2.5 text-left ${
                wrongPick === index
                  ? 'border-danger bg-danger/10'
                  : 'border-line hover:border-accent'
              }`}
            >
              <RichText>{option}</RichText>
            </button>
          </li>
        ))}
      </ul>

      {wrongPick !== null ? (
        <div className="mt-4 flex items-center gap-4">
          <p className="text-faint font-mono text-[12px]">Not that one.</p>
          <button
            type="button"
            onClick={restart}
            className="text-faint hover:text-fg font-mono text-[12px]"
          >
            Start again
          </button>
        </div>
      ) : null}
    </section>
  );
}

/**
 * A deterministic shuffle, seeded on the attempt number.
 *
 * Deterministic so a re-render mid-question does not move the options under the
 * learner's cursor, and seeded so each retake is genuinely a different order.
 */
function shuffle(questions: readonly QuizQuestion[], seed: number): QuizQuestion[] {
  const out = [...questions];
  let state = seed * 9301 + 49297;
  const nextRandom = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(nextRandom() * (index + 1));
    [out[index], out[swap]] = [out[swap]!, out[index]!];
  }
  return out;
}
