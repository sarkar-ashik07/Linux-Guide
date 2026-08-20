'use client';

import type {
  ExampleBlock,
  FixBlock,
  PredictBlock,
  PythonObjectiveContext,
  ReadBlock,
  ReferenceBlock,
  TraceBlock,
} from '@linuxguide/curriculum';
import { useState } from 'react';
import { ProseRenderer } from '@/components/prose/ProseRenderer';
import { RichText } from '@/components/prose/RichText';
import { PyConsole, type PythonRun } from './PyConsole';

/** Turns a console run into the shape a lesson's `check` expects. */
export function toObjectiveContext(run: PythonRun): PythonObjectiveContext {
  return {
    code: run.code,
    stdout: run.stdout,
    stderr: run.stderr,
    error: run.error,
    globals: run.globals as PythonObjectiveContext['globals'],
    files: run.files,
  };
}

/* ------------------------------------------------------------------------- */

export function Read({ block }: { block: ReadBlock }) {
  return (
    <article>
      {block.title ? (
        <h2 className="mb-4 text-balance font-mono text-[21px] font-bold tracking-tight">
          {block.title}
        </h2>
      ) : null}
      <ProseRenderer blocks={block.body} />
    </article>
  );
}

export function Example({ block }: { block: ExampleBlock }) {
  return (
    <article>
      {block.title ? (
        <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">{block.title}</h2>
      ) : null}
      {block.intro ? <ProseRenderer blocks={block.intro} /> : null}

      <pre className="border-line bg-surface my-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[13px] leading-relaxed">
        {block.code}
      </pre>

      {/* An example calling `input()` is unreadable without the answers. */}
      {block.stdin && block.stdin.length > 0 ? (
        <p className="text-muted mb-5 font-mono text-[12px]">
          <span className="text-faint">input() reads:</span>{' '}
          {block.stdin.map((answer, index) => (
            <span key={index}>
              {index > 0 ? ', ' : ''}
              <span className="text-accent">{answer}</span>
            </span>
          ))}
        </p>
      ) : null}

      {block.output !== '' ? (
        <>
          <p className="text-faint mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
            What it prints
          </p>
          <pre className="border-line bg-base mb-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[13px] leading-relaxed">
            {block.output}
          </pre>
        </>
      ) : null}

      {/*
       * An example that is meant to fail shows the real traceback, drawn as an
       * error rather than as output. Chapter 1 lesson 2 is built from these.
       */}
      {block.raises ? (
        <>
          <p className="text-faint mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
            What it says instead
          </p>
          <pre className="border-danger/40 bg-base text-danger mb-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[13px] leading-relaxed">
            {block.raises.traceback}
          </pre>
        </>
      ) : null}

      {block.note ? <ProseRenderer blocks={block.note} /> : null}
    </article>
  );
}

export function Reference({ block }: { block: ReferenceBlock }) {
  return (
    <article>
      <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">
        {block.title ?? 'What you just met'}
      </h2>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-line text-faint border-b font-mono text-[10px] uppercase tracking-[0.12em]">
            <th className="py-2 pr-4 font-normal">Syntax</th>
            <th className="py-2 font-normal">What it does</th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.syntax} className="border-line/60 border-b last:border-0">
              <td className="text-accent whitespace-nowrap py-2.5 pr-4 align-top font-mono text-[13px]">
                <RichText>{row.syntax}</RichText>
              </td>
              <td className="prose-lesson text-muted py-2.5 align-top">
                <RichText>{row.meaning}</RichText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

/**
 * Ask before showing.
 *
 * A wrong pick never reveals the right one — it shows `whenWrong`, which says
 * what to run and what to watch. That is non-negotiable 3 from CLAUDE.md, and
 * it is enforced in the schema as well as here.
 */
export function Predict({
  block,
  onAnswered,
}: {
  block: PredictBlock;
  onAnswered: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === block.answer;

  return (
    <article>
      <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">Before you run it</h2>
      <pre className="border-line bg-surface my-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[13px] leading-relaxed">
        {block.code}
      </pre>

      {/* Code calling `input()` cannot be predicted without the answers. */}
      {block.stdin && block.stdin.length > 0 ? (
        <p className="text-muted mb-5 font-mono text-[12px]">
          <span className="text-faint">input() reads:</span>{' '}
          {block.stdin.map((answer, index) => (
            <span key={index}>
              {index > 0 ? ', ' : ''}
              <span className="text-accent">{answer}</span>
            </span>
          ))}
        </p>
      ) : null}

      <p className="prose-lesson mb-4 text-lg">
        <RichText>{block.question}</RichText>
      </p>

      <ul className="flex flex-col gap-2">
        {block.options.map((option, index) => {
          const chosen = picked === index;
          // Only the chosen option is ever marked. Painting the right one green
          // after a wrong pick is the exact bug this rule exists to stop.
          const tone = !chosen
            ? 'border-line hover:border-accent'
            : correct
              ? 'border-accent bg-accent/10'
              : 'border-danger bg-danger/10';
          return (
            <li key={option}>
              <button
                type="button"
                disabled={correct}
                onClick={() => {
                  setPicked(index);
                  onAnswered(index === block.answer);
                }}
                className={`w-full rounded border px-4 py-2.5 text-left font-mono text-[13px] ${tone}`}
              >
                <RichText>{option}</RichText>
              </button>
            </li>
          );
        })}
      </ul>

      {picked !== null ? (
        <p
          className={`prose-lesson mt-4 rounded border px-4 py-3 ${
            correct ? 'border-accent/40 text-muted' : 'border-danger/40 text-muted'
          }`}
        >
          <RichText>{correct ? block.whenRight : block.whenWrong}</RichText>
        </p>
      ) : null}
    </article>
  );
}

/**
 * Execution, row by row.
 *
 * The state on a row is what the variables held **before** that line ran, and
 * the heading says so. That is what `sys.settrace` reports and what a debugger
 * shows; presenting it as "after" would make the last row of every loop wrong.
 */
export function Trace({ block }: { block: TraceBlock }) {
  const [step, setStep] = useState(0);
  const current = block.steps[step];
  const lines = block.code.split('\n');
  const names = [...new Set(block.steps.flatMap((row) => Object.keys(row.state)))];

  return (
    <article>
      <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">Watch it run</h2>
      {block.intro ? <ProseRenderer blocks={block.intro} /> : null}

      <pre className="border-line bg-surface my-5 overflow-x-auto rounded border py-3 font-mono text-[13px] leading-relaxed">
        {lines.map((line, index) => (
          <div
            key={index}
            className={`px-4 ${current?.line === index + 1 ? 'bg-accent/15 text-fg' : 'text-muted'}`}
          >
            <span className="text-faint mr-3 select-none">{String(index + 1).padStart(2)}</span>
            {line === '' ? ' ' : line}
          </div>
        ))}
      </pre>

      <div className="border-line bg-base mb-4 rounded border px-4 py-3">
        <p className="text-faint mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          Before line {current?.line} runs
        </p>
        {names.length === 0 || Object.keys(current?.state ?? {}).length === 0 ? (
          <p className="text-faint font-mono text-[13px]">Nothing exists yet.</p>
        ) : (
          <dl className="flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[13px]">
            {Object.entries(current?.state ?? {}).map(([name, value]) => (
              <div key={name} className="flex gap-2">
                <dt className="text-accent">{name}</dt>
                <dd className="text-fg">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {current?.note ? <p className="prose-lesson text-muted mb-4">{current.note}</p> : null}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setStep((value) => Math.max(0, value - 1))}
          disabled={step === 0}
          className="border-line bg-raise rounded border px-3 py-1 font-mono text-[11px] disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => setStep((value) => Math.min(block.steps.length - 1, value + 1))}
          disabled={step === block.steps.length - 1}
          className="border-line bg-raise rounded border px-3 py-1 font-mono text-[11px] disabled:opacity-40"
        >
          Step →
        </button>
        <span className="text-faint font-mono text-[11px]">
          {step + 1} of {block.steps.length}
        </span>
      </div>
    </article>
  );
}

/**
 * Write code, or repair it. One exercise at a time.
 *
 * Drills and fixes are the same component because they are the same
 * interaction: a prompt, an editor, a check on behaviour, and a hint ladder
 * that never reaches the answer.
 */
export function Exercise({
  block,
  onSolved,
}: {
  block: (FixBlock | { kind: 'drill' }) & {
    id: string;
    solution: string;
    hints: string[];
    explain: string;
    check: (context: PythonObjectiveContext) => boolean;
    prompt?: string;
    goal?: string;
    starter?: string;
    broken?: string;
    traceback?: string;
    wrongOutput?: string;
    stdin?: readonly string[];
  };
  onSolved: () => void;
}) {
  const [rungs, setRungs] = useState(0);
  const [solved, setSolved] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const isFix = block.kind === 'fix';

  return (
    <article>
      <h2 className="mb-4 font-mono text-[21px] font-bold tracking-tight">
        {isFix ? 'Fix it' : 'Your turn'}
      </h2>

      {isFix ? (
        <>
          <p className="prose-lesson mb-3 text-lg">This program does not work.</p>
          <pre className="border-line bg-surface mb-3 overflow-x-auto rounded border px-4 py-3 font-mono text-[13px]">
            {block.broken}
          </pre>
          {/*
           * A fix block carries a traceback **or** a wrong output, never both.
           * The second kind is the more valuable one — code that runs and is
           * quietly wrong — and drawing it in the error colours would tell the
           * learner Python complained when it did not.
           */}
          {block.traceback ? (
            <pre className="border-danger/40 bg-base text-danger mb-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[12.5px]">
              {block.traceback}
            </pre>
          ) : (
            <>
              <p className="text-faint mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                It runs, and prints this
              </p>
              <pre className="border-line bg-base mb-5 overflow-x-auto rounded border px-4 py-3 font-mono text-[12.5px]">
                {block.wrongOutput}
              </pre>
            </>
          )}
        </>
      ) : null}

      <p className="prose-lesson mb-5 text-lg">
        <RichText>{block.prompt ?? block.goal ?? ''}</RichText>
      </p>

      <PyConsole
        starter={isFix ? block.broken : (block.starter ?? '')}
        {...(block.stdin ? { stdin: block.stdin } : {})}
        label={block.id}
        height="h-[24rem]"
        onRun={(run) => {
          setAttempted(true);
          if (!block.check(toObjectiveContext(run))) return;
          setSolved(true);
          onSolved();
        }}
      />

      {solved ? (
        <p className="border-accent/40 prose-lesson text-muted mt-4 rounded border px-4 py-3">
          <RichText>{block.explain}</RichText>
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {block.hints.slice(0, rungs).map((hint, index) => (
            <p key={index} className="text-muted prose-lesson text-[14px]">
              <span className="text-faint mr-2 font-mono text-[11px]">hint {index + 1}</span>
              <RichText>{hint}</RichText>
            </p>
          ))}
          <div className="flex items-center gap-4">
            {rungs < block.hints.length ? (
              <button
                type="button"
                onClick={() => setRungs((value) => value + 1)}
                className="text-faint hover:text-fg font-mono text-[11px]"
              >
                {rungs === 0 ? 'Need a hint?' : 'Another hint'}
              </button>
            ) : (
              /*
               * The bottom of the ladder is not the answer, so there has to be
               * a way out. Revealing is deliberate and it does not count as
               * solving — getting stuck is a real outcome and the app should
               * not pretend otherwise.
               */
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="text-faint hover:text-fg font-mono text-[11px]"
              >
                Show me the answer
              </button>
            )}
            {/* This whole branch only renders while unsolved, so `attempted`
                on its own already means "tried and not there yet". */}
            {attempted ? (
              <span className="text-faint font-mono text-[11px]">
                Not there yet. Read the output.
              </span>
            ) : null}
          </div>
          {revealed ? (
            <div>
              <p className="text-faint mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                One way to do it
              </p>
              <pre className="border-line bg-surface overflow-x-auto rounded border px-4 py-3 font-mono text-[13px]">
                {block.solution}
              </pre>
            </div>
          ) : null}
        </div>
      )}
    </article>
  );
}
