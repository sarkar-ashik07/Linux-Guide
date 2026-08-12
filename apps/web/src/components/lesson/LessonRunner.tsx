'use client';

import { getLesson } from '@linuxguide/curriculum';
import { useCallback } from 'react';
import { RichText } from '@/components/prose/RichText';
import { Terminal, type CommandRun } from '@/components/terminal/Terminal';
import { SectionHeading } from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';
import { DrillCard } from './DrillCard';
import { QuizCard } from './QuizCard';

/**
 * The interactive half of a lesson.
 *
 * A client island inside an otherwise-static server-rendered page: the prose
 * above it ships as plain HTML, and only this subtree carries JavaScript.
 *
 * Takes an id rather than the lesson itself. Objective checks are *functions*,
 * and functions cannot cross the server/client boundary — so the client looks
 * the lesson up from the same static registry instead of receiving it as a
 * serialised prop.
 */
export function LessonRunner({ lessonId }: { lessonId: string }) {
  const { lessonProgress, isLessonComplete, recordDrill, recordQuiz, recordObjective, hydrated } =
    useProgress();

  const lesson = getLesson(lessonId);
  const progress = lessonProgress(lessonId);
  const complete = isLessonComplete(lessonId);
  const terminal = lesson?.terminal;

  const handleCommand = useCallback(
    ({ line, output, shell }: CommandRun) => {
      if (!terminal) return;
      for (const objective of terminal.objectives) {
        if (progress.objectives[objective.id]) continue;
        let passed = false;
        try {
          passed = objective.check({ line, shell, output });
        } catch {
          // A throwing predicate is a content bug, not a learner error. Fail
          // the objective quietly rather than breaking the sandbox.
          passed = false;
        }
        if (passed) recordObjective(lessonId, objective.id);
      }
    },
    [lessonId, terminal, progress.objectives, recordObjective],
  );

  // The server already 404s an unknown slug; this only guards against a
  // registry change while a page is open.
  if (!lesson) return null;

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="drills-heading">
        <SectionHeading>
          <span id="drills-heading">Drill · type the command</span>
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {lesson.drills.map((drill, index) => (
            <DrillCard
              key={drill.id}
              drill={drill}
              index={index}
              total={lesson.drills.length}
              initialAnswer={hydrated ? progress.drills[drill.id]?.answer : undefined}
              onSolved={(answer) => recordDrill(lesson.id, drill.id, answer)}
            />
          ))}
        </div>
      </section>

      {lesson.terminal ? (
        <section aria-labelledby="practice-heading">
          <SectionHeading>
            <span id="practice-heading">Practice · real prompt, safe machine</span>
          </SectionHeading>
          <p className="prose-lesson text-fg mb-4 max-w-[66ch]">
            <RichText>{lesson.terminal.brief}</RichText>
          </p>

          <Terminal
            onCommand={handleCommand}
            startingDirectory={lesson.terminal.cwd}
            label={lesson.slug}
          />

          <ul className="mt-4 flex flex-col gap-2">
            {lesson.terminal.objectives.map((objective) => {
              const done = hydrated && progress.objectives[objective.id] === true;
              return (
                <li
                  key={objective.id}
                  data-testid="objective"
                  data-done={done}
                  className={`bg-surface flex items-baseline gap-2.5 rounded-sm border px-3 py-2.5 font-serif text-[0.97rem] ${
                    done ? 'border-pass' : 'border-line'
                  }`}
                >
                  <span
                    className={`shrink-0 font-mono text-xs ${done ? 'text-pass' : 'text-faint'}`}
                    aria-hidden
                  >
                    {done ? '[✓]' : '[ ]'}
                  </span>
                  <span className={done ? 'text-muted' : 'text-fg'}>
                    <RichText>{objective.text}</RichText>
                  </span>
                  <span className="sr-only">{done ? 'complete' : 'incomplete'}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="quiz-heading">
        <SectionHeading>
          <span id="quiz-heading">Check your understanding</span>
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {lesson.quiz.map((question) => (
            <QuizCard
              key={question.id}
              question={question}
              answered={hydrated && progress.quiz[question.id] === true}
              onCorrect={() => recordQuiz(lesson.id, question.id)}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="lab-heading">
        <SectionHeading>
          <span id="lab-heading">On your real machine</span>
        </SectionHeading>
        <div className="border-accent bg-accent-soft rounded border px-5 py-4">
          <p className="prose-lesson text-fg text-[1.03rem]">
            <RichText>{lesson.realMachineLab}</RichText>
          </p>
        </div>
      </section>

      {complete ? (
        <p
          className="border-line text-pass border-t pt-4 font-mono text-[11.5px]"
          data-testid="lesson-complete"
        >
          ✓ Lesson complete
        </p>
      ) : null}
    </div>
  );
}
