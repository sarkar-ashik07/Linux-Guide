'use client';

import {
  canInterruptRunningCode,
  createLabSession,
  initPython,
  type PyError,
  type Session,
} from '@linuxguide/vpy';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * What one submitted program produced.
 *
 * The field names match `PythonObjectiveContext` in the curriculum exactly, so
 * a drill's `check` receives this object unchanged. Two names for one thing is
 * how a check ends up reading a field nothing ever sets.
 */
export interface PythonRun {
  code: string;
  stdout: string;
  stderr: string;
  error: PyError | null;
  globals: Record<string, unknown>;
  files: {
    read(path: string): string;
    exists(path: string): boolean;
    list(path?: string): string[];
  };
}

/**
 * The Python console, beside the lesson.
 *
 * The parallel to `Terminal` and `SqlConsole`, and deliberately not a branch
 * inside either. A shell is a line at a time; a database is a statement at a
 * time; Python is a **program** at a time. That difference is the whole reason
 * this is an editor with a Run button rather than a prompt.
 *
 * Loading CPython is the one slow thing here, and it is why the editor is
 * usable before the engine arrives: a learner reading screen one should not be
 * watching a spinner. The Run button is what waits.
 */
export function PyConsole({
  onRun,
  starter = '',
  stdin,
  height = 'h-[22rem]',
  label = 'sandbox',
}: {
  onRun?: ((run: PythonRun) => void) | undefined;
  starter?: string;
  /**
   * What `input()` will read, in order.
   *
   * Fixed by the lesson rather than typed live, and shown above the editor so
   * it is not a secret. A learner cannot answer a prompt mid-run here: the
   * engine is handed every answer before the program starts, which is exactly
   * what happens when a real script is fed from a file. Chapter 2 lesson 5
   * says so on the page, because a prompt that appears with the answer
   * already beside it looks broken until someone explains it.
   */
  stdin?: readonly string[];
  height?: string;
  label?: string;
}) {
  const [code, setCode] = useState(starter);
  const [entries, setEntries] = useState<{ id: number; code: string; run: PythonRun }[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'running' | 'failed'>('loading');
  const sessionRef = useRef<Session | null>(null);
  const nextId = useRef(0);
  const outputRef = useRef<HTMLDivElement>(null);

  /*
   * The engine loads once for the page, not once per console. `initPython` is
   * idempotent, so a lesson with two consoles still downloads CPython once.
   */
  useEffect(() => {
    let cancelled = false;
    /*
     * Served from this origin, never from a CDN.
     *
     * `copy-pyodide.mjs` puts the files in `public/pyodide` at build time, from
     * the version in the lockfile. Left to its default, Pyodide fetches from a
     * public CDN — and the course would then run on whatever CPython that CDN
     * serves today rather than the one CI tested every committed traceback
     * against.
     */
    initPython({ indexURL: '/pyodide/' })
      .then(() => {
        if (cancelled) return;
        sessionRef.current = createLabSession();
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
      sessionRef.current?.close();
      sessionRef.current = null;
    };
  }, []);

  // Newest output first would put the thing you just ran at the bottom of a
  // scrolled box, which is where nobody looks.
  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [entries]);

  const run = useCallback(async () => {
    const session = sessionRef.current;
    if (!session || status === 'running' || code.trim() === '') return;

    setStatus('running');
    const result = await session.run(code, stdin ?? []);
    const built: PythonRun = {
      code,
      stdout: result.stdout,
      stderr: result.stderr,
      error: result.error,
      globals: session.globals(),
      files: {
        read: (path) => session.files.read(path),
        exists: (path) => session.files.exists(path),
        list: (path) => session.files.list(path),
      },
    };

    setEntries((previous) => [...previous, { id: nextId.current++, code, run: built }]);
    setStatus('ready');
    onRun?.(built);
  }, [code, onRun, status, stdin]);

  const reset = useCallback(() => {
    sessionRef.current?.reset();
    setEntries([]);
  }, []);

  return (
    <section
      className="border-line bg-surface flex flex-col overflow-hidden rounded border"
      aria-label={`Python console (${label})`}
    >
      <header className="border-line text-faint flex items-center gap-3 border-b px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em]">
        <span className="text-accent">python</span>
        <span className="flex-1" />
        <span>{STATUS_TEXT[status]}</span>
      </header>

      {stdin && stdin.length > 0 ? (
        <p className="border-line text-faint border-b px-3 py-1.5 font-mono text-[11px]">
          <span className="text-fg">input()</span> will read:{' '}
          {stdin.map((answer, index) => (
            <span key={index}>
              {index > 0 ? ', ' : ''}
              <span className="text-accent">{answer}</span>
            </span>
          ))}
        </p>
      ) : null}

      <div className={`flex flex-col ${height}`}>
        <textarea
          value={code}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            // Ctrl-Enter runs, Enter inserts a line. Every editor works this
            // way, and a program is written across lines by definition.
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              void run();
            }
          }}
          spellCheck={false}
          placeholder="Type Python here, then press Run."
          className="text-fg min-h-[8rem] flex-1 resize-none bg-transparent px-3 py-2.5 font-mono text-[13px] leading-relaxed outline-none"
          aria-label="Python editor"
        />

        <div className="border-line flex items-center gap-2 border-t px-3 py-2">
          <button
            type="button"
            onClick={() => void run()}
            disabled={status !== 'ready' || code.trim() === ''}
            className="border-line bg-raise text-fg rounded border px-3 py-1 font-mono text-[11px] disabled:opacity-40"
          >
            Run <span className="text-faint">Ctrl↵</span>
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={status === 'loading'}
            className="text-faint hover:text-fg font-mono text-[11px] disabled:opacity-40"
          >
            Reset
          </button>
          <span className="flex-1" />
          {entries.length > 0 ? (
            <button
              type="button"
              onClick={() => setEntries([])}
              className="text-faint hover:text-fg font-mono text-[11px]"
            >
              Clear output
            </button>
          ) : null}
        </div>

        <div
          ref={outputRef}
          className="border-line bg-base min-h-[6rem] flex-1 overflow-auto border-t px-3 py-2.5 font-mono text-[12.5px] leading-relaxed"
        >
          {entries.length === 0 ? (
            <p className="text-faint">{IDLE_TEXT[status]}</p>
          ) : (
            entries.map((entry) => <Output key={entry.id} run={entry.run} />)
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * One run's output.
 *
 * stdout and stderr are drawn apart and labelled, because the course teaches
 * from Chapter 1 lesson 2 that a traceback is a different kind of thing from
 * what a program prints. Merging them on screen would undo that lesson.
 */
function Output({ run }: { run: PythonRun }) {
  return (
    <div className="border-line/60 mb-2 border-b pb-2 last:mb-0 last:border-0 last:pb-0">
      {run.stdout !== '' ? <pre className="text-fg whitespace-pre-wrap">{run.stdout}</pre> : null}
      {run.error ? (
        <pre className="text-danger whitespace-pre-wrap">{run.error.traceback}</pre>
      ) : null}
      {run.stdout === '' && !run.error ? (
        <p className="text-faint">Ran with no output. Use `print` to see something.</p>
      ) : null}
    </div>
  );
}

const STATUS_TEXT: Record<string, string> = {
  loading: 'starting python…',
  ready: 'ready',
  running: 'running…',
  failed: 'could not start',
};

const IDLE_TEXT: Record<string, string> = {
  loading: 'Python is starting. You can type while you wait.',
  ready: 'Output appears here.',
  running: 'Running…',
  failed: 'Python could not start. Reload the page to try again.',
};

/**
 * Whether a program that is already running can be stopped.
 *
 * False without cross-origin isolation, which this app does not yet set. No
 * Chapter 1 lesson writes an endless loop, so nothing is broken today —  but
 * Chapter 6 lesson 3 teaches them on purpose, and the headers have to land
 * before that chapter does.
 */
export { canInterruptRunningCode };
