'use client';

import { getPythonLesson, type PythonBlock, type PythonLessonInput } from '@linuxguide/curriculum';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePythonOutline } from '@/lib/progress/python';
import { ProseRenderer } from '@/components/prose/ProseRenderer';
import { RichText } from '@/components/prose/RichText';
import { PyConsole } from './PyConsole';
import {
  Example,
  Exercise,
  Predict,
  Read,
  Reference,
  Trace,
  toObjectiveContext,
} from './PythonBlocks';

/**
 * Walks a lesson's blocks, one screen at a time.
 *
 * The parallel to `LessonRunner`, and separate from it on purpose. That
 * component walks a fixed six-step sequence and knows the name of every step.
 * A Python lesson is an authored array whose length and shape differ per
 * lesson, so the two share an idea and no code.
 *
 * What they do share is the rule about advancing: a screen the learner has to
 * *do* something on holds the Next button until it is done. Reading screens
 * never block.
 */
export function PythonLessonRunner({
  chapterSlug,
  lessonSlug,
}: {
  chapterSlug: string;
  lessonSlug: string;
}) {
  const [index, setIndex] = useState(0);
  const [cleared, setCleared] = useState<Record<number, boolean>>({});

  /*
   * The lesson is looked up here, not passed in.
   *
   * Every drill and objective carries a `check` function, and a function cannot
   * cross from a server component into a client one — React refuses to
   * serialise it. Passing slugs and resolving on the client is how
   * `LessonRunner` already solves this for the other two courses.
   */
  const found = getPythonLesson(chapterSlug, lessonSlug);
  const lesson = found?.lesson;

  const { hydrated, isLessonOpen, lessonLockedReason, completeLesson } = usePythonOutline();
  const open = isLessonOpen(chapterSlug, lessonSlug);

  const clear = useMemo(
    () => (position: number) => setCleared((previous) => ({ ...previous, [position]: true })),
    [],
  );

  const isLast = lesson ? index === lesson.blocks.length - 1 : false;

  /*
   * Reaching the last screen is what finishes a lesson.
   *
   * Every screen that needed doing has been done by then, because those screens
   * hold the Next button until they are. Recorded in an effect rather than in
   * the click handler so that arriving by any route — the rail, Back and
   * forward again — counts the same.
   */
  useEffect(() => {
    if (isLast && hydrated && open) completeLesson(chapterSlug, lessonSlug);
  }, [isLast, hydrated, open, completeLesson, chapterSlug, lessonSlug]);

  if (!lesson) return null;

  /*
   * Nothing is drawn until storage has been read.
   *
   * For one frame every lesson looks incomplete, so a lesson the learner has
   * earned would flash as locked. The Linux course has the same rule and an
   * e2e test guarding it.
   */
  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-[52rem] px-5 py-10">
        <p className="text-faint font-mono text-[12px]">Loading…</p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="mx-auto w-full max-w-[52rem] px-5 py-10">
        <section className="border-line bg-surface rounded border px-6 py-8">
          <p className="text-faint mb-3 font-mono text-[10.5px] uppercase tracking-[0.12em]">
            Locked
          </p>
          <h1 className="mb-3 font-mono text-[21px] font-bold tracking-tight">{lesson.title}</h1>
          {/* Shown, not hidden, with the reason in plain words. A dead end
              becomes an instruction. */}
          <p className="prose-lesson text-muted mb-6">
            {lessonLockedReason(chapterSlug, lessonSlug) ?? 'This lesson is not open yet.'}
          </p>
          <Link href="/learning/python-from-zero" className="text-accent font-mono text-[13px]">
            ← Back to the course
          </Link>
        </section>
      </div>
    );
  }

  const block = lesson.blocks[index];
  const blocking = block ? BLOCKS_ADVANCE.includes(block.kind) : false;
  const canAdvance = !blocking || cleared[index] === true;

  if (!block) return null;

  return (
    <div className="mx-auto flex w-full max-w-[52rem] flex-col gap-8 px-5 py-10">
      <Header lesson={lesson} index={index} onJump={setIndex} cleared={cleared} />

      <div className="min-h-[24rem]">
        {/*
         * The lesson introduces itself on its first screen, and only there.
         *
         * `title`, `summary` and `objectives` are authored on every Python
         * lesson and were rendered nowhere — fifteen lessons of "what you will
         * learn" that no learner ever saw, while the Linux course has shown the
         * same three things on its first step since it was written. A learner
         * comparing the two met a Python lesson that opened straight into prose
         * with no statement of what it was for.
         */}
        {index === 0 ? <LessonIntro lesson={lesson} /> : null}
        <BlockView block={block} onCleared={() => clear(index)} />
      </div>

      <footer className="border-line flex items-center gap-4 border-t pt-5">
        <button
          type="button"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={index === 0}
          className="text-faint hover:text-fg font-mono text-[12px] disabled:opacity-40"
        >
          ← Back
        </button>
        <span className="flex-1" />
        {isLast ? (
          /*
           * The way onward, shown only once the lesson is finished and only
           * from inside the runner. The route cannot draw this: it is a server
           * component and does not know whether the lesson is open, so it once
           * offered "take the test" from the middle of a locked one.
           */
          found.next ? (
            <Link
              href={`/learning/python-from-zero/${chapterSlug}/${found.next.slug}`}
              className="border-line bg-raise text-fg rounded border px-4 py-1.5 font-mono text-[12px]"
            >
              Next lesson — {found.next.title} →
            </Link>
          ) : (
            <Link
              href={`/learning/python-from-zero/${chapterSlug}/test`}
              className="border-line bg-raise text-fg rounded border px-4 py-1.5 font-mono text-[12px]"
            >
              That is the chapter. Take the test →
            </Link>
          )
        ) : (
          <div className="flex flex-col items-end gap-1.5">
            <button
              type="button"
              onClick={() => setIndex((value) => value + 1)}
              disabled={!canAdvance}
              className="border-line bg-raise text-fg rounded border px-4 py-1.5 font-mono text-[12px] disabled:opacity-40"
            >
              Next →
            </button>
            {!canAdvance ? (
              <span className="text-faint font-mono text-[10.5px]">{BLOCKED_HINT[block.kind]}</span>
            ) : null}
          </div>
        )}
      </footer>
    </div>
  );
}

/** Title, one-line summary, and what the lesson is for. First screen only. */
function LessonIntro({ lesson }: { lesson: PythonLessonInput }) {
  return (
    <section className="mb-10">
      <h1 className="mb-2.5 text-balance font-mono text-[27px] font-bold leading-tight tracking-tight">
        {lesson.title}
      </h1>
      <p className="prose-lesson text-muted mb-8 max-w-[52ch] text-lg">{lesson.summary}</p>

      <div className="border-line bg-surface rounded border px-5 py-4">
        <p className="text-accent mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          What you will learn
        </p>
        <ul className="prose-lesson text-muted flex list-outside list-disc flex-col gap-1.5 pl-5">
          {lesson.objectives.map((objective, position) => (
            <li key={position}>
              <RichText>{objective}</RichText>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Header({
  lesson,
  index,
  cleared,
  onJump,
}: {
  lesson: PythonLessonInput;
  index: number;
  cleared: Record<number, boolean>;
  onJump: (index: number) => void;
}) {
  const kind = lesson.blocks[index]?.kind ?? 'read';

  return (
    <header>
      <div className="text-faint mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.12em]">
        <span>
          Screen {index + 1} of {lesson.blocks.length}
        </span>
        <span className="text-accent">{LABEL[kind]}</span>
        <span className="normal-case tracking-normal">{KIND_HINT[kind]}</span>
        <span className="flex-1" />
        <span>{lesson.weight}</span>
        <span>{lesson.minutes} min</span>
      </div>

      {/*
       * A rail rather than a progress bar. The learner can go back to any
       * screen they have already seen, which matters most on the screens they
       * are stuck on.
       */}
      <ol className="flex flex-wrap gap-1">
        {lesson.blocks.map((block, position) => {
          const done = cleared[position] === true;
          const here = position === index;
          const reachable = position <= index;
          return (
            <li key={position}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onJump(position)}
                title={LABEL[block.kind]}
                aria-label={`${LABEL[block.kind]} — screen ${position + 1}`}
                className={`h-1.5 w-8 rounded-full ${
                  here ? 'bg-accent' : done ? 'bg-accent/40' : reachable ? 'bg-line' : 'bg-line/40'
                }`}
              />
            </li>
          );
        })}
      </ol>
    </header>
  );
}

function BlockView({ block, onCleared }: { block: PythonBlock; onCleared: () => void }) {
  switch (block.kind) {
    case 'read':
      return <Read block={block} />;
    case 'example':
      return <Example block={block} />;
    case 'reference':
      return <Reference block={block} />;
    case 'predict':
      return (
        <Predict
          block={block}
          onAnswered={(correct) => {
            if (correct) onCleared();
          }}
        />
      );
    case 'trace':
      return <Trace block={block} />;
    case 'drill':
    case 'fix':
      return <Exercise block={block} onSolved={onCleared} />;
    case 'lab':
      return <Lab block={block} onDone={onCleared} />;
    case 'quiz':
    case 'checkpoint':
      return <Questions block={block} onDone={onCleared} />;
    case 'recap':
      return <Recap block={block} />;
  }
}

/** Goals in a console, checked against what the program really did. */
function Lab({
  block,
  onDone,
}: {
  block: Extract<PythonBlock, { kind: 'lab' }>;
  onDone: () => void;
}) {
  const [met, setMet] = useState<Record<string, boolean>>({});
  const allMet = block.objectives.every((objective) => met[objective.id]);

  return (
    <article>
      <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">Lab</h2>
      <ProseRenderer blocks={block.brief} />

      <ul className="my-6 flex flex-col gap-2">
        {block.objectives.map((objective) => (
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
        {...(block.stdin ? { stdin: block.stdin } : {})}
        label="lab"
        height="h-[26rem]"
        onRun={(run) => {
          const context = toObjectiveContext(run);
          const next = { ...met };
          for (const objective of block.objectives) {
            // Once met, a goal stays met. A later run that happens not to
            // reprint an earlier line has not undone the earlier work.
            if (!next[objective.id] && objective.check(context)) next[objective.id] = true;
          }
          setMet(next);
          if (block.objectives.every((objective) => next[objective.id])) onDone();
        }}
      />

      {allMet ? (
        <p className="border-accent/40 prose-lesson text-muted mt-4 rounded border px-4 py-3">
          Every goal done.
        </p>
      ) : null}
    </article>
  );
}

/** Multiple choice, one at a time, no reveal on a wrong pick. */
function Questions({
  block,
  onDone,
}: {
  block: Extract<PythonBlock, { kind: 'quiz' | 'checkpoint' }>;
  onDone: () => void;
}) {
  const [position, setPosition] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const question = block.questions[position];
  if (!question) return null;

  const isCheckpoint = block.kind === 'checkpoint';

  return (
    <article>
      <h2 className="mb-1 font-mono text-[21px] font-bold tracking-tight">
        {isCheckpoint ? 'Still remember?' : 'Check yourself'}
      </h2>
      <p className="text-faint mb-6 font-mono text-[11px]">
        {position + 1} of {block.questions.length}
      </p>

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
                  setWrong(index);
                  return;
                }
                setWrong(null);
                if (position === block.questions.length - 1) onDone();
                else setPosition(position + 1);
              }}
              /*
               * Only a wrong pick is marked, and only the one that was picked.
               * Nothing on this screen ever points at the right answer.
               */
              className={`w-full rounded border px-4 py-2.5 text-left ${
                wrong === index ? 'border-danger bg-danger/10' : 'border-line hover:border-accent'
              }`}
            >
              <RichText>{option}</RichText>
            </button>
          </li>
        ))}
      </ul>

      {wrong !== null ? (
        <p className="text-faint mt-4 font-mono text-[12px]">
          Not that one. Read the question again.
        </p>
      ) : null}
    </article>
  );
}

function Recap({ block }: { block: Extract<PythonBlock, { kind: 'recap' }> }) {
  return (
    <article>
      <h2 className="mb-5 font-mono text-[21px] font-bold tracking-tight">What you learned</h2>
      <ul className="prose-lesson text-muted mb-8 flex list-outside list-disc flex-col gap-2 pl-5">
        {block.recap.points.map((point, index) => (
          <li key={index}>
            <RichText>{point}</RichText>
          </li>
        ))}
      </ul>

      <section className="border-line bg-surface rounded border px-5 py-4">
        <p className="text-accent mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          On your own machine
        </p>
        <p className="prose-lesson text-muted">
          <RichText>{block.recap.homework}</RichText>
        </p>
      </section>
    </article>
  );
}

/** Screens the learner has to finish before moving on. */
const BLOCKS_ADVANCE: PythonBlock['kind'][] = ['drill', 'fix', 'lab', 'quiz', 'predict'];

const BLOCKED_HINT: Record<PythonBlock['kind'], string> = {
  read: '',
  example: '',
  reference: '',
  trace: '',
  recap: '',
  checkpoint: '',
  predict: 'Pick the one you think is right.',
  drill: 'Get it running to carry on.',
  fix: 'Repair it to carry on.',
  lab: 'Complete every goal to carry on.',
  quiz: 'Answer every question correctly to carry on.',
};

/**
 * What this kind of screen asks of the learner, in one line.
 *
 * The Linux course says "LEARN · Read this first." above every step, and a
 * Python lesson said only how many screens there were. Eleven block kinds is
 * more variety than six steps, not less, so leaving them unnamed on the page
 * made the richer model look like the poorer one.
 */
const KIND_HINT: Record<PythonBlock['kind'], string> = {
  read: 'Read this first.',
  example: 'Real code, and what it really prints.',
  reference: 'The syntax you just met, in one table.',
  predict: 'Commit to an answer before you run it.',
  trace: 'Step through it and watch the values.',
  drill: 'Write it yourself.',
  fix: 'Something is broken. Repair it.',
  lab: 'Work to a set of goals.',
  quiz: 'Check what stuck.',
  checkpoint: 'Something from an earlier chapter.',
  recap: 'What you learned, and one task for your own machine.',
};

const LABEL: Record<PythonBlock['kind'], string> = {
  read: 'Read',
  example: 'Example',
  reference: 'Reference',
  predict: 'Predict',
  trace: 'Trace',
  drill: 'Drill',
  fix: 'Fix',
  lab: 'Lab',
  quiz: 'Quiz',
  checkpoint: 'Checkpoint',
  recap: 'Recap',
};
