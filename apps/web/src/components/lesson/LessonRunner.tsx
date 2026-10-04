'use client';

import {
  getChapterOf,
  getCourseOf,
  getLessonByPath,
  nextLessonIn,
  stepHintsFor,
  stepLabelsFor,
  stepsFor,
  type LessonStep,
  type SqlObjectiveContext,
} from '@linuxguide/curriculum';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QueryRun } from '@/components/sql/SqlConsole';
import type { CommandRun } from '@/components/terminal/Terminal';
import { Button, PageShell } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';
import { SqlConsoleDock } from './SqlConsoleDock';
import { TerminalDock } from './TerminalDock';
import { CommandsStep } from './steps/CommandsStep';
import { DrillStep } from './steps/DrillStep';
import { LabStep } from './steps/LabStep';
import { LearnStep } from './steps/LearnStep';
import { QuizStep } from './steps/QuizStep';
import { RecapStep } from './steps/RecapStep';

/**
 * A lesson, one step at a time.
 *
 * The old page stacked all six sections into a single 4,600-pixel scroll, so a
 * beginner met the prose, the drills, a terminal and a quiz simultaneously and
 * had no idea which to do first. Here exactly one step is on screen, the rail
 * says where they are, and Next will not light up until that step is actually
 * finished.
 *
 * Takes a path rather than the lesson itself. Objective checks are *functions*,
 * and functions cannot cross the server/client boundary, so the client looks
 * the lesson up from the same static registry instead of receiving it as a
 * serialised prop.
 */
export function LessonRunner({ lessonPath }: { lessonPath: string }) {
  const {
    lessonProgress,
    isLessonComplete,
    recordDrill,
    recordQuiz,
    recordObjective,
    recordStep,
    outline,
    hydrated,
  } = useProgress();

  const lesson = getLessonByPath(lessonPath);
  const chapter = lesson ? getChapterOf(lesson) : undefined;
  const steps = useMemo(() => (lesson ? stepsFor(lesson) : []), [lesson]);

  // Which console this lesson practises in, and what its steps are called.
  const environment = (lesson ? getCourseOf(lesson)?.environment : undefined) ?? 'shell';
  const stepLabels = stepLabelsFor(environment);
  const stepHints = stepHintsFor(environment);

  const [stepIndex, setStepIndex] = useState(0);

  // Resume from the URL fragment so a refresh, a bookmark or the back button
  // all land on the step the learner was actually reading.
  useEffect(() => {
    const fromHash = window.location.hash.replace('#', '');
    const index = steps.indexOf(fromHash as LessonStep);
    if (index >= 0) setStepIndex(index);
  }, [steps]);

  const step = steps[stepIndex];

  const goTo = useCallback(
    (index: number) => {
      const target = steps[index];
      if (!target) return;
      setStepIndex(index);
      window.history.replaceState(null, '', `#${target}`);
      recordStep(lessonPath, target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [steps, lessonPath, recordStep],
  );

  const progress = lessonProgress(lessonPath);

  /*
   * Objectives are checked on every command, whatever step is on screen.
   *
   * The terminal is always there now, so someone who reads about `pwd` and
   * immediately tries it should get the credit. Making them arrive at the right
   * step first would punish exactly the curiosity the dock exists to invite.
   */
  const handleCommand = useCallback(
    ({ line, output, errorOutput, shell }: CommandRun) => {
      const objectives = getLessonByPath(lessonPath)?.lab?.objectives ?? [];
      for (const objective of objectives) {
        if (progress.objectives[objective.id]) continue;
        let passed = false;
        try {
          passed = objective.check({ line, shell, output, errorOutput });
        } catch {
          // A throwing predicate is a content bug, not a learner error. Fail
          // the objective quietly rather than breaking the terminal.
          passed = false;
        }
        if (passed) recordObjective(lessonPath, objective.id);
      }
    },
    [lessonPath, progress.objectives, recordObjective],
  );

  /*
   * The same, for a lesson whose lab runs against a database.
   *
   * The registry is typed for shell lessons, so the check has to be re-typed on
   * the way in. This cast is the single point where the two mediums meet, and
   * it is safe because the course's `environment` decides which console is
   * mounted: a SQL console only ever exists on a course whose objectives were
   * authored against `SqlObjectiveContext`.
   */
  const handleQuery = useCallback(
    ({ statement, result, db }: QueryRun) => {
      const objectives = getLessonByPath(lessonPath)?.lab?.objectives ?? [];
      for (const objective of objectives) {
        if (progress.objectives[objective.id]) continue;
        const check = objective.check as unknown as (context: SqlObjectiveContext) => boolean;
        let passed = false;
        try {
          passed = check({ statement, result, db });
        } catch {
          passed = false;
        }
        if (passed) recordObjective(lessonPath, objective.id);
      }
    },
    [lessonPath, progress.objectives, recordObjective],
  );

  if (!lesson || !chapter || !step) return null;

  /*
   * The lock is enforced here too, not only in the lists.
   *
   * Lesson pages are statically prerendered, so every URL resolves whether or
   * not the learner has earned it. Without this check, typing an address is a
   * way around the whole progression — the lists would hide the link and the
   * page would open anyway.
   *
   * Only after hydration: before storage is read every lesson but the first
   * looks locked, and gating on that would flash a lock on a lesson the learner
   * has already finished.
   */
  const node = outline
    .flatMap((courseNode) => courseNode.chapters)
    .flatMap((chapterNode) => chapterNode.lessons)
    .find((candidate) => candidate.lesson.path === lessonPath);

  if (hydrated && node?.status === 'locked') {
    return (
      <PageShell>
        <p className="text-faint mb-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          {chapter.title} · Lesson {lesson.number}
        </p>
        <h1 className="mb-4 font-mono text-[27px] font-bold tracking-tight">{lesson.title}</h1>
        <div className="border-line bg-surface rounded border p-5">
          <p className="prose-lesson text-fg mb-4">🔒 {node.lockedReason}</p>
          <Link
            href={`/learning/${chapter.path}`}
            className="text-accent font-mono text-xs hover:underline"
          >
            ← Back to {chapter.title}
          </Link>
        </div>
      </PageShell>
    );
  }

  /*
   * Which lessons get a console.
   *
   * Anything that introduces commands or sets a task — so a pure concept lesson
   * like "What Linux is" does not show a prompt there is nothing to type into.
   */
  const showsConsole = lesson.commands.length > 0 || lesson.lab !== undefined;

  /*
   * Whether this step has been satisfied.
   *
   * Reading steps are always satisfied — there is nothing to check, and asking
   * someone to prove they read a page is theatre. The exercise steps are gated
   * on real evidence, which is the whole point of the redesign.
   */
  const canAdvance = (() => {
    if (!hydrated) return false;
    switch (step) {
      case 'drill':
        return lesson.drills.every((drill) => progress.drills[drill.id] !== undefined);
      case 'lab':
        return (lesson.lab?.objectives ?? []).every(
          (objective) => progress.objectives[objective.id] === true,
        );
      case 'quiz':
        return lesson.quiz.every((question) => progress.quiz[question.id] === true);
      default:
        return true;
    }
  })();

  // Once finished, every step is browsable: revision must never be gated.
  const complete = isLessonComplete(lessonPath);
  const isLast = stepIndex === steps.length - 1;
  const next = nextLessonIn(chapter, lesson);

  return (
    <div className="flex min-h-dvh flex-col">
      <LessonHeader
        lessonTitle={lesson.title}
        chapterTitle={chapter.title}
        chapterPath={chapter.path}
        lessonNumber={lesson.number}
        lessonCount={chapter.lessons.length}
        steps={steps}
        stepIndex={stepIndex}
        unlockedThrough={complete ? steps.length - 1 : stepIndex}
        onSelect={goTo}
        stepLabels={stepLabels}
      />

      {/* Content scrolls; the terminal rail beside it does not. */}
      <div className="flex flex-1 items-stretch">
        <div className="min-w-0 flex-1">
          <PageShell wide={showsConsole}>
            <p className="text-faint mb-6 font-mono text-[11px] uppercase tracking-[0.12em]">
              Step {stepIndex + 1} of {steps.length} · {stepLabels[step]} —{' '}
              <span className="normal-case tracking-normal">{stepHints[step]}</span>
            </p>

            {step === 'learn' ? <LearnStep lesson={lesson} /> : null}
            {step === 'commands' ? <CommandsStep lesson={lesson} /> : null}
            {step === 'drill' ? (
              <DrillStep
                lesson={lesson}
                progress={progress}
                hydrated={hydrated}
                onSolved={(drillId, answer) => recordDrill(lessonPath, drillId, answer)}
              />
            ) : null}
            {step === 'lab' && lesson.lab ? (
              <LabStep lab={lesson.lab} progress={progress} hydrated={hydrated} />
            ) : null}
            {step === 'quiz' ? (
              <QuizStep
                lesson={lesson}
                progress={progress}
                hydrated={hydrated}
                onCorrect={(questionId) => recordQuiz(lessonPath, questionId)}
              />
            ) : null}
            {step === 'recap' ? (
              <RecapStep lesson={lesson} chapter={chapter} nextLesson={next} />
            ) : null}

            {!isLast ? (
              <div className="border-line mt-10 flex items-center gap-3 border-t pt-5">
                {stepIndex > 0 ? (
                  <Button variant="ghost" onClick={() => goTo(stepIndex - 1)}>
                    ← Back
                  </Button>
                ) : (
                  <Link
                    href={`/learning/${chapter.path}`}
                    className="text-faint hover:text-accent font-mono text-xs"
                  >
                    ← {chapter.title}
                  </Link>
                )}

                <span className="flex-1" />

                <div className="flex flex-col items-end gap-1.5">
                  <Button onClick={() => goTo(stepIndex + 1)} disabled={!canAdvance && !complete}>
                    Next → {stepLabels[steps[stepIndex + 1]!]}
                  </Button>
                  {!canAdvance && !complete ? (
                    <span className="text-faint font-mono text-[10.5px]">{blockedHint(step)}</span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </PageShell>
        </div>

        {showsConsole && environment === 'shell' ? (
          <TerminalDock
            label={lesson.slug}
            startingDirectory={lesson.lab?.cwd}
            onCommand={handleCommand}
          />
        ) : null}

        {showsConsole && environment === 'sql' ? (
          <SqlConsoleDock label={lesson.slug} onQuery={handleQuery} />
        ) : null}
      </div>
    </div>
  );
}

function blockedHint(step: LessonStep): string {
  switch (step) {
    case 'drill':
      return 'Finish every drill to carry on.';
    case 'lab':
      return 'Complete every goal to carry on.';
    case 'quiz':
      return 'Answer every question correctly to carry on.';
    default:
      return '';
  }
}

function LessonHeader({
  lessonTitle,
  chapterTitle,
  chapterPath,
  lessonNumber,
  lessonCount,
  steps,
  stepIndex,
  unlockedThrough,
  onSelect,
  stepLabels,
}: {
  lessonTitle: string;
  chapterTitle: string;
  chapterPath: string;
  lessonNumber: number;
  lessonCount: number;
  steps: LessonStep[];
  stepIndex: number;
  unlockedThrough: number;
  onSelect: (index: number) => void;
  stepLabels: Record<LessonStep, string>;
}) {
  return (
    <div className="border-line bg-surface sticky top-14 z-20 border-b px-5 py-3 sm:px-7">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-2">
        <Link
          href={`/learning/${chapterPath}`}
          className="text-faint hover:text-accent shrink-0 font-mono text-[11px]"
        >
          ← {chapterTitle}
        </Link>
        <span className="text-faint font-mono text-[11px]">
          Lesson {lessonNumber} of {lessonCount}
        </span>
        <span className="hidden min-w-0 flex-1 truncate font-mono text-[12.5px] font-bold sm:block">
          {lessonTitle}
        </span>

        <ol className="ml-auto flex shrink-0 items-center gap-0.5">
          {steps.map((step, index) => {
            const reachable = index <= unlockedThrough;
            return (
              <li key={step}>
                <button
                  type="button"
                  onClick={() => reachable && onSelect(index)}
                  disabled={!reachable}
                  title={stepLabels[step]}
                  aria-current={index === stepIndex ? 'step' : undefined}
                  aria-label={`Step ${index + 1}: ${stepLabels[step]}`}
                  className={`grid size-7 place-items-center rounded-full ${
                    reachable ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`block size-2.5 rounded-full transition-colors ${
                      index === stepIndex
                        ? 'bg-accent'
                        : index < unlockedThrough || reachable
                          ? 'bg-muted hover:bg-accent'
                          : 'bg-line'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
