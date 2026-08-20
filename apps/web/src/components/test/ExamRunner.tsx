'use client';

import type {
  ContentPath,
  Lab,
  LessonEnvironment,
  SqlObjectiveContext,
  TestItem,
} from '@linuxguide/curriculum';
import { useMemo, useState, type ReactNode } from 'react';
import { isAnswered, isCorrect } from '@/lib/test/answers';
import { prepareTest } from '@/lib/test/prepare';
import { RichText } from '@/components/prose/RichText';
import {
  Button,
  ButtonLink,
  Eyebrow,
  PageShell,
  PageTitle,
  ProgressBar,
} from '@/components/ui/Primitives';
import { SqlConsole, type QueryRun } from '@/components/sql/SqlConsole';
import { Terminal } from '@/components/terminal/Terminal';
import { useProgress } from '@/lib/progress/store';

/**
 * Every graded exam in the programme: a chapter test, a milestone, and
 * whatever comes after them.
 *
 * Closed book by design: no hints, no "show answer", no command list, and no
 * explanation until the whole thing is submitted. Every answer must be right,
 * which is only fair because the questions come straight from what was taught
 * and there are unlimited retakes.
 *
 * Order is shuffled per attempt, so a second run cannot be passed by
 * remembering which position was correct last time.
 *
 * One implementation rather than two, because the bug this file has already
 * shipped once — recording progress under a key nothing reads — is invisible
 * from inside the file, and a copy would be the obvious place for it to come
 * back. The caller supplies the path; nothing here derives one.
 */
type Phase = 'intro' | 'running' | 'lab' | 'result';

export interface ExamRunnerProps {
  /** Where the attempt is recorded. The caller owns this, deliberately. */
  progressPath: ContentPath;
  locked: boolean;
  lockedReason?: string | undefined;
  eyebrow: ReactNode;
  title: string;
  /** One plain paragraph on the intro screen. */
  intro: string;
  /**
   * What to call this thing on its buttons: "Start the test", "Finish the
   * exam". A learner reading a button should not have to work out which of the
   * two things they are sitting.
   */
  noun: string;
  items: TestItem[];
  lab: Lab;
  /**
   * Which console the practical stage mounts.
   *
   * The caller passes it for the same reason it passes `progressPath`: this
   * file derives nothing. Getting it wrong is not a cosmetic bug — a SQL exam
   * under a shell terminal hands every goal a context whose fields it does not
   * read, so no goal can ever pass and the exam is unpassable. That shipped.
   */
  environment: LessonEnvironment;
  /** What the practical stage is called in its title bar. */
  terminalLabel: string;
  /** Where "back" goes, from the lock screen and from a failed attempt. */
  back: { href: string; label: string };
  /** What passing opens. */
  onPass: { message: string; href: string; label: string };
}

/**
 * What the practical stage is called, per console.
 *
 * A SQL exam that says "terminal" is telling the learner to look for something
 * that is not on the page. One table rather than a conditional at each of the
 * three places the word appears.
 */
const STAGE_NOUN: Record<LessonEnvironment, string> = {
  shell: 'a terminal',
  sql: 'a database',
};

const STAGE_CALL_TO_ACTION: Record<LessonEnvironment, string> = {
  shell: 'Next → use the terminal',
  sql: 'Next → use the database',
};

const STAGE_MISSED: Record<LessonEnvironment, string> = {
  shell: 'Not done in the terminal',
  sql: 'Not done at the database',
};

/** What a written-answer question asks for, and the marker in front of the box. */
const ANSWER_LABEL: Record<LessonEnvironment, string> = {
  shell: 'Type the command',
  sql: 'Write the query',
};

/*
 * A `$` in front of a SQL answer is a lie about which machine is being talked
 * to. The console uses the same marker its own input does.
 */
const ANSWER_MARKER: Record<LessonEnvironment, string> = {
  shell: '$',
  sql: 'SQL',
};

export function ExamRunner({
  progressPath,
  locked,
  lockedReason,
  eyebrow,
  title,
  intro,
  noun,
  items: authored,
  lab,
  environment,
  terminalLabel,
  back,
  onPass,
}: ExamRunnerProps) {
  const { testProgress, recordTestAttempt, hydrated } = useProgress();

  const [phase, setPhase] = useState<Phase>('intro');
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  /**
   * One question on screen at a time.
   *
   * A wall of twelve questions is the same mistake the old lesson page made:
   * everything visible, nothing obviously first. Going back is allowed, because
   * changing your mind after seeing a later question is thinking, not cheating.
   */
  const [questionIndex, setQuestionIndex] = useState(0);
  /** Objective ids met during this attempt's terminal stage. */
  const [metObjectives, setMetObjectives] = useState<string[]>([]);
  /**
   * Which terminal goal is on screen.
   *
   * Held rather than derived, because only this one is ever checked. Checking
   * them all against every command meant a mistyped command could satisfy a
   * goal the learner had not reached yet and tick it off unseen — they would
   * then never be asked to do it.
   */
  const [goalIndex, setGoalIndex] = useState(0);

  const items = useMemo(() => prepareTest(authored, attemptSeed), [authored, attemptSeed]);
  const record = testProgress(progressPath);

  const restart = () => {
    setAnswers({});
    setWrongIds([]);
    setQuestionIndex(0);
    setMetObjectives([]);
    setGoalIndex(0);
    setPhase('running');
  };

  // ---------------------------------------------------------------- locked

  if (locked) {
    return (
      <PageShell>
        <Eyebrow>{eyebrow}</Eyebrow>
        <PageTitle>{title}</PageTitle>
        <div className="border-line bg-surface mt-6 rounded border p-5">
          <p className="prose-lesson text-fg mb-4">🔒 {lockedReason}</p>
          <ButtonLink href={back.href}>{back.label}</ButtonLink>
        </div>
      </PageShell>
    );
  }

  // ----------------------------------------------------------------- intro

  if (phase === 'intro') {
    return (
      <PageShell>
        <Eyebrow>{eyebrow}</Eyebrow>
        <PageTitle>{title}</PageTitle>

        <div className="border-line bg-surface mt-6 rounded border p-5">
          <p className="prose-lesson text-fg mb-4">
            <RichText>{intro}</RichText>
          </p>
          <ul className="prose-lesson text-muted mb-5 flex list-outside list-disc flex-col gap-1.5 pl-5">
            <li>
              {authored.length} questions, then {lab.objectives.length} things to do in{' '}
              {STAGE_NOUN[environment]}.
            </li>
            <li>You need every answer right and every goal done to pass.</li>
            <li>There are no hints and no command list on this page.</li>
            <li>You can retake it as many times as you like. Nothing is timed.</li>
          </ul>

          {hydrated && record.passedAt !== undefined ? (
            <p className="text-pass mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
              ✓ Already passed — this is practice
            </p>
          ) : null}
          {hydrated && record.attempts > 0 && record.passedAt === undefined ? (
            <p className="text-muted mb-4 font-mono text-[11px]">
              Attempt {record.attempts + 1}. Last time you got {record.lastAttempt?.correct} of{' '}
              {record.lastAttempt?.total}.
            </p>
          ) : null}

          <Button onClick={restart}>Start the {noun} →</Button>
        </div>
      </PageShell>
    );
  }

  // ---------------------------------------------------------------- result

  if (phase === 'result') {
    // Questions and terminal goals are marked together, so the total counts both.
    const total = items.length + lab.objectives.length;
    const correct = total - wrongIds.length;
    const passed = wrongIds.length === 0;

    /*
     * Taken from the prepared paper, not the authored one.
     *
     * The options were shuffled for this attempt, so an answer index only means
     * anything against the list the learner actually saw. Reading it off the
     * authored order would report the wrong choice back to them.
     */
    const missedItems = items.filter((item) => wrongIds.includes(item.id));
    const missedGoals = lab.objectives.filter((objective) => wrongIds.includes(objective.id));

    return (
      <PageShell>
        <Eyebrow>{eyebrow}</Eyebrow>
        <PageTitle>{passed ? 'Passed' : 'Not yet'}</PageTitle>

        <div
          className={`bg-surface mt-6 rounded border p-5 ${passed ? 'border-pass' : 'border-fail'}`}
        >
          <div className="mb-4 flex items-center gap-3">
            <ProgressBar done={correct} total={total} width={18} />
            <span className="font-mono text-sm font-bold tabular-nums">
              {correct} / {total}
            </span>
          </div>

          {passed ? (
            <>
              <p className="prose-lesson text-fg mb-5">{onPass.message}</p>
              <div className="flex flex-wrap gap-2.5">
                <ButtonLink href={onPass.href}>{onPass.label}</ButtonLink>
              </div>
            </>
          ) : (
            <>
              <p className="prose-lesson text-fg mb-4">
                You need every answer right and every goal done to pass. Go back over these, then
                try again.
              </p>
              <ul className="mb-5 flex flex-col gap-2">
                {missedItems.map((item) => (
                  <li
                    key={item.id}
                    data-testid="missed-item"
                    className="border-fail rounded border px-3 py-2.5"
                  >
                    <p className="prose-lesson text-fg text-[0.95rem]">
                      <RichText>{item.kind === 'command' ? item.prompt : item.question}</RichText>
                    </p>
                    <AnswerComparison item={item} given={answers[item.id]} />
                    <p className="prose-lesson text-muted mt-2 text-[0.9rem]">
                      <RichText>{item.explain}</RichText>
                    </p>
                  </li>
                ))}
                {missedGoals.map((objective) => (
                  <li key={objective.id} className="border-line rounded border px-3 py-2.5">
                    <p className="text-faint mb-1 font-mono text-[10px] uppercase tracking-[0.1em]">
                      {STAGE_MISSED[environment]}
                    </p>
                    <p className="prose-lesson text-fg text-[0.95rem]">
                      <RichText>{objective.text}</RichText>
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  onClick={() => {
                    setAttemptSeed(attemptSeed + 1);
                    restart();
                  }}
                >
                  Try again →
                </Button>
                <ButtonLink href={back.href} variant="ghost">
                  {back.label}
                </ButtonLink>
              </div>
            </>
          )}
        </div>
      </PageShell>
    );
  }

  // --------------------------------------------------------------- running

  const answeredCount = items.filter((item) => isAnswered(answers[item.id])).length;
  const allAnswered = answeredCount === items.length;

  const current = items[questionIndex];
  const onLast = questionIndex === items.length - 1;
  const currentAnswered = current !== undefined && isAnswered(answers[current.id]);

  const labObjectives = lab.objectives;
  const labDone = labObjectives.every((objective) => metObjectives.includes(objective.id));
  const currentGoal = labObjectives[goalIndex];
  const currentGoalDone = currentGoal !== undefined && metObjectives.includes(currentGoal.id);

  /**
   * Offers one piece of work to the goal being checked, whatever the console.
   *
   * Only the marked goal, so nothing later can be satisfied by accident, and
   * the two consoles share this rather than each carrying a copy of the rule.
   */
  function offerToCurrentGoal(run: () => boolean): void {
    if (!currentGoal || currentGoalDone) return;

    let passed = false;
    try {
      passed = run();
    } catch {
      passed = false;
    }
    if (!passed) return;

    setMetObjectives((current) => [...current, currentGoal.id]);
    // The next goal is already on screen, so there is nothing to reveal and no
    // reason to make them click for it.
    setGoalIndex((current) => current + 1);
  }

  /*
   * The single point where the two mediums meet, and the same cast the lesson
   * runner makes for the same reason. Objectives are authored against one
   * context or the other, and `environment` decides which console is mounted —
   * so a SQL run only ever reaches a check written for `SqlObjectiveContext`.
   */
  const checkSql = (goal: (typeof labObjectives)[number], run: QueryRun): boolean =>
    (goal.check as unknown as (context: SqlObjectiveContext) => boolean)(run);

  /**
   * Marks the whole attempt, questions and terminal work together.
   *
   * An unmet objective counts against the score exactly like a wrong answer.
   * Knowing the command and being able to run it are both the point.
   */
  const submit = () => {
    const wrongAnswers = items
      .filter((item) => !isCorrect(item, answers[item.id]))
      .map((item) => item.id);
    const missedGoals = labObjectives
      .filter((objective) => !metObjectives.includes(objective.id))
      .map((objective) => objective.id);
    const wrong = [...wrongAnswers, ...missedGoals];
    const total = items.length + labObjectives.length;

    setWrongIds(wrong);
    recordTestAttempt(progressPath, {
      at: Date.now(),
      correct: total - wrong.length,
      total,
      wrongIds: wrong,
    });
    setPhase('result');
    window.scrollTo({ top: 0 });
  };

  // ------------------------------------------------------------------- lab

  if (phase === 'lab') {
    return (
      <PageShell>
        <Eyebrow>{eyebrow} · last part</Eyebrow>
        <PageTitle>Now do it</PageTitle>
        <p className="prose-lesson text-muted mb-6 max-w-[58ch]">
          <RichText>{lab.brief}</RichText>
        </p>

        {/*
          The whole list is visible, so the learner can see the shape of the
          task — but only the goal marked `▸` is ever checked.

          Those are two separate decisions. Checking every goal against every
          command let a mistyped line tick one off further down the list, which
          the learner then never got asked to do. Hiding the rest to prevent
          that turned out to cost more than it was worth: an investigation you
          can only see one step of is a corridor, not a task.
        */}
        <div className="border-line bg-surface mb-6 rounded border p-5">
          <div className="mb-3 flex items-center gap-3">
            <ProgressBar done={metObjectives.length} total={labObjectives.length} width={14} />
            <p
              className="text-faint font-mono text-[10px] uppercase tracking-[0.12em]"
              data-testid="goal-count"
            >
              {metObjectives.length} of {labObjectives.length} done
            </p>
          </div>

          <ol className="flex flex-col gap-2">
            {labObjectives.map((objective, index) => {
              const done = metObjectives.includes(objective.id);
              const current = index === goalIndex && !done;

              return (
                <li
                  key={objective.id}
                  data-testid="test-objective"
                  data-done={done}
                  data-current={current}
                  className="flex items-baseline gap-2.5 font-serif text-[0.97rem]"
                >
                  <span
                    aria-hidden
                    className={`shrink-0 font-mono text-xs ${
                      done ? 'text-pass' : current ? 'text-accent' : 'text-faint'
                    }`}
                  >
                    {done ? '[✓]' : current ? '▸' : '[ ]'}
                  </span>
                  <span
                    className={
                      done
                        ? 'text-muted line-through'
                        : current
                          ? 'text-fg font-medium'
                          : 'text-faint'
                    }
                  >
                    <RichText>{objective.text}</RichText>
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="text-faint mt-3 font-mono text-[10.5px]">
            {labDone
              ? 'Every goal done.'
              : 'Only the marked goal is being checked. Do them in order.'}
          </p>
        </div>

        {environment === 'sql' ? (
          <SqlConsole
            label={terminalLabel}
            height="h-[24rem]"
            onQuery={(run) => {
              offerToCurrentGoal(() => (currentGoal ? checkSql(currentGoal, run) : false));
            }}
          />
        ) : (
          <Terminal
            label={terminalLabel}
            height="h-[24rem]"
            {...(lab.cwd ? { startingDirectory: lab.cwd } : {})}
            onCommand={({ line, output, errorOutput, shell }) => {
              offerToCurrentGoal(() =>
                currentGoal ? currentGoal.check({ line, shell, output, errorOutput }) : false,
              );
            }}
          />
        )}

        <div className="border-line mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
          <Button variant="ghost" onClick={() => setPhase('running')}>
            ← Back to the questions
          </Button>
          <span className="flex-1" />
          <div className="flex flex-col items-end gap-1.5">
            <Button onClick={submit} disabled={!labDone}>
              Finish the {noun}
            </Button>
            {!labDone ? (
              <span className="text-faint font-mono text-[10.5px]">
                {labObjectives.length - metObjectives.length} goal
                {labObjectives.length - metObjectives.length === 1 ? '' : 's'} left.
              </span>
            ) : null}
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Eyebrow>{eyebrow}</Eyebrow>
      <PageTitle>{title}</PageTitle>

      {/* Negative margins must mirror PageShell's padding, or the full-bleed
          bar sits inset at some breakpoints and flush at others. */}
      <div className="border-line bg-surface sticky top-14 z-20 -mx-5 mb-6 flex items-center gap-3 border-y px-5 py-2.5 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <ProgressBar done={answeredCount} total={items.length} width={16} />
        <span className="text-muted font-mono text-[11px] tabular-nums">
          {answeredCount} of {items.length} answered
        </span>
      </div>

      {current ? (
        <ExamItemCard
          key={current.id}
          item={current}
          index={questionIndex}
          total={items.length}
          value={answers[current.id]}
          environment={environment}
          onChange={(value) => setAnswers({ ...answers, [current.id]: value })}
        />
      ) : null}

      <div className="border-line mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
        <Button
          variant="ghost"
          onClick={() => setQuestionIndex(questionIndex - 1)}
          disabled={questionIndex === 0}
        >
          ← Back
        </Button>

        <span className="flex-1" />

        <div className="flex flex-col items-end gap-1.5">
          {onLast ? (
            <Button onClick={() => setPhase('lab')} disabled={!allAnswered}>
              {STAGE_CALL_TO_ACTION[environment]}
            </Button>
          ) : (
            <Button onClick={() => setQuestionIndex(questionIndex + 1)} disabled={!currentAnswered}>
              Next question →
            </Button>
          )}
          {!currentAnswered ? (
            <span className="text-faint font-mono text-[10.5px]">
              {current?.kind === 'command'
                ? 'Type an answer to carry on.'
                : 'Choose an answer to carry on.'}
            </span>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}

/**
 * What the learner put, beside what the item wanted.
 *
 * Shown only after the whole exam is submitted, which is a different situation
 * from a wrong click inside a lesson quiz: there, revealing the right option
 * would let a guess count as knowledge. Here the attempt is over and scored,
 * and a learner told only "seven of thirteen" has been given a number instead
 * of something to study.
 */
function AnswerComparison({ item, given }: { item: TestItem; given: string | number | undefined }) {
  const yours: string | null =
    item.kind === 'command'
      ? typeof given === 'string' && given.trim() !== ''
        ? given
        : null
      : typeof given === 'number'
        ? (item.options[given] ?? null)
        : null;

  const right = item.kind === 'command' ? item.answer : item.options[item.answer];

  return (
    <dl className="mt-2 flex flex-col gap-1 font-mono text-[11.5px]">
      <div className="flex gap-2">
        <dt className="text-faint w-16 shrink-0">You put</dt>
        <dd className="text-fail min-w-0 flex-1">
          {yours === null ? (
            <span className="text-faint italic">nothing</span>
          ) : (
            <RichText>{yours}</RichText>
          )}
        </dd>
      </div>
      <div className="flex gap-2">
        <dt className="text-faint w-16 shrink-0">Answer</dt>
        <dd className="text-pass min-w-0 flex-1">
          <RichText>{right ?? ''}</RichText>
        </dd>
      </div>
    </dl>
  );
}

function ExamItemCard({
  item,
  index,
  total,
  value,
  environment,
  onChange,
}: {
  item: TestItem;
  index: number;
  total: number;
  value: string | number | undefined;
  environment: LessonEnvironment;
  onChange: (value: string | number) => void;
}) {
  return (
    <div className="border-line bg-surface rounded border p-5">
      <p className="text-faint mb-2 font-mono text-[10px] uppercase tracking-[0.1em]">
        Question {index + 1} of {total} ·{' '}
        {item.kind === 'command' ? ANSWER_LABEL[environment] : 'Choose one'}
      </p>
      <p className="prose-lesson text-fg mb-4 text-[1.03rem]" data-testid="test-question">
        <RichText>{item.kind === 'command' ? item.prompt : item.question}</RichText>
      </p>

      {item.kind === 'command' ? (
        <div className="border-line bg-term-bg flex items-center gap-2 rounded-sm border px-3">
          <span className="text-term-dim shrink-0 font-mono text-[13px]" aria-hidden>
            {ANSWER_MARKER[environment]}
          </span>
          <input
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => onChange(event.target.value)}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[13.5px] outline-none"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`Answer for question ${index + 1}`}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2" role="group">
          {item.options.map((option, optionIndex) => (
            <button
              key={optionIndex}
              type="button"
              data-testid="test-option"
              onClick={() => onChange(optionIndex)}
              aria-pressed={value === optionIndex}
              className={`flex items-baseline gap-2.5 rounded-sm border px-3 py-2.5 text-left font-serif text-[0.97rem] ${
                value === optionIndex ? 'border-accent bg-inset' : 'border-line hover:border-accent'
              } text-fg`}
            >
              <span className="text-faint shrink-0 font-mono text-[11px]">
                {String.fromCharCode(97 + optionIndex)})
              </span>
              <span>
                <RichText>{option}</RichText>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
