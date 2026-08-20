'use client';

import {
  createLabDatabase,
  initVsql,
  type Database,
  type QueryResult,
  type TableSchema,
} from '@linuxguide/vsql';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * What one submitted statement produced.
 *
 * The field names match `SqlObjectiveContext` in the curriculum exactly, so a
 * lab's `check` receives this object unchanged. Two names for one thing is how
 * a check ends up reading a field nothing ever sets.
 */
export interface QueryRun {
  statement: string;
  result: QueryResult;
  db: Database;
}

interface Entry {
  id: number;
  statement: string;
  result: QueryResult;
}

/**
 * How many rows of a result are drawn.
 *
 * A `SELECT *` over the events table returns five thousand rows, and rendering
 * them costs more than reading them ever would. The count is always stated in
 * full underneath, because a learner who thinks they got 100 rows when they got
 * 5,000 has been taught something false by the interface.
 */
const MAX_ROWS = 100;

/**
 * The database console, beside the lesson.
 *
 * The parallel to `Terminal`, and deliberately not a branch inside it. A shell
 * is a line at a time and a database is a statement at a time — those look
 * similar and behave differently. SQL is written across several lines, so Enter
 * inserts one and Ctrl-Enter runs, which is what every database tool does.
 *
 * Loading the engine is the one asynchronous thing here. After it resolves,
 * every query is synchronous, which is what lets an objective check stay a
 * plain function.
 */
export function SqlConsole({
  onQuery,
  height = 'h-[22rem]',
  label = 'sandbox',
}: {
  onQuery?: ((run: QueryRun) => void) | undefined;
  height?: string;
  label?: string;
}) {
  const database = useRef<Database | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const [schema, setSchema] = useState<TableSchema[]>([]);
  /*
   * Open to begin with, like every database tool's table tree.
   *
   * The panel collapsed by default was the same mistake as styling its toggle
   * as a label: a learner who does not know the schema is visible is back to
   * memorising column names, which is the thing it was built to stop.
   */
  const [showSchema, setShowSchema] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    // `locateFile` maps the module's request for `sql-wasm.wasm` onto the copy
    // in `public/`, put there by `scripts/copy-sql-wasm.mjs`.
    initVsql({ locateFile: (file) => `/${file}` })
      .then(() => {
        if (cancelled) return;
        const db = createLabDatabase();
        database.current = db;
        setSchema(db.schema());
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [entries]);

  const run = useCallback(() => {
    const statement = input.trim();
    const db = database.current;
    if (statement.length === 0 || db === null) return;

    const result = db.exec(statement);
    setEntries((current) => [...current, { id: current.length, statement, result }]);
    setInput('');

    // A statement that changes the shape of the database changes the panel.
    // Chapter 8 creates a table, and it should appear without a reload.
    if (/^\s*(CREATE|DROP|ALTER)\b/i.test(statement)) setSchema(db.schema());

    onQuery?.({ statement, result, db });
  }, [input, onQuery]);

  return (
    <div
      className={`border-line bg-surface flex ${height} flex-col overflow-hidden rounded border font-mono text-[12.5px]`}
    >
      <div className="border-line text-faint flex shrink-0 items-center gap-2 border-b px-3 py-1.5 text-[10px] uppercase tracking-[0.12em]">
        <span className="bg-accent size-1.5 rounded-full" aria-hidden />
        <span>{label}</span>
        <span className="flex-1" />
        {/*
         * Bordered, because it was not. Styled like the label beside it, it
         * read as a caption and nobody clicked it — which left the schema
         * invisible, and that is the whole reason the panel exists.
         */}
        <button
          type="button"
          onClick={() => setShowSchema((open) => !open)}
          aria-expanded={showSchema}
          disabled={status !== 'ready'}
          title="Show the tables and columns in this database"
          className={`flex items-center gap-1 rounded border px-1.5 py-0.5 uppercase tracking-[0.12em] disabled:opacity-40 ${
            showSchema
              ? 'border-accent text-accent'
              : 'border-line text-muted hover:border-accent hover:text-accent'
          }`}
        >
          <span aria-hidden>{showSchema ? '▾' : '▸'}</span>
          Tables
        </button>
        <span>sqlite</span>
      </div>

      {showSchema && status === 'ready' ? <SchemaPanel schema={schema} /> : null}

      <div ref={scroller} className="flex-1 overflow-y-auto p-3">
        {status === 'loading' ? <p className="text-faint">Starting the database…</p> : null}

        {status === 'failed' ? (
          <p className="text-[#e58366]">The database did not load. Reload the page to try again.</p>
        ) : null}

        {status === 'ready' && entries.length === 0 ? (
          <p className="text-faint">
            Write a query below, then press Ctrl-Enter. Nothing here can break.
          </p>
        ) : null}

        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.id}>
              <pre className="text-accent whitespace-pre-wrap break-words">{entry.statement}</pre>
              <ResultView result={entry.result} />
            </li>
          ))}
        </ul>
      </div>

      <div className="border-line shrink-0 border-t p-2">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              run();
            }
          }}
          spellCheck={false}
          rows={3}
          disabled={status !== 'ready'}
          aria-label="SQL query"
          placeholder={status === 'ready' ? 'SELECT * FROM customers' : ''}
          className="text-fg placeholder:text-faint w-full resize-none bg-transparent font-mono text-[12.5px] outline-none disabled:opacity-50"
        />
        <div className="mt-1 flex items-center gap-3">
          <span className="text-faint text-[10px]">Ctrl-Enter to run</span>
          <span className="flex-1" />
          <button
            type="button"
            onClick={run}
            disabled={status !== 'ready' || input.trim().length === 0}
            className="border-line hover:border-accent hover:text-accent rounded border px-3 py-1 text-[11px] disabled:opacity-40 disabled:hover:border-[color:var(--line)] disabled:hover:text-inherit"
          >
            Run
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * The tables and columns, on tap.
 *
 * Every database tool keeps this on screen, and a course that hides it is
 * testing whether the learner memorised `monthly_price` rather than whether
 * they can write SQL. It is the same argument the Linux course makes for
 * teaching `man` early: looking something up is a skill, not cheating.
 *
 * It shows structure only. How many rows a table holds is a question a query
 * should answer, and several exam goals ask exactly that.
 */
function SchemaPanel({ schema }: { schema: TableSchema[] }) {
  const [open, setOpen] = useState<string[]>([]);

  const toggle = (name: string) =>
    setOpen((current) =>
      current.includes(name) ? current.filter((entry) => entry !== name) : [...current, name],
    );

  return (
    <div className="border-line bg-inset max-h-[45%] shrink-0 overflow-y-auto border-b p-2">
      <ul className="flex flex-col">
        {schema.map((table) => {
          const expanded = open.includes(table.name);
          return (
            <li key={table.name}>
              <button
                type="button"
                onClick={() => toggle(table.name)}
                aria-expanded={expanded}
                className="text-fg hover:text-accent flex w-full items-baseline gap-1.5 rounded-sm px-1 py-0.5 text-left"
              >
                <span aria-hidden className="text-faint w-2.5 shrink-0">
                  {expanded ? '▾' : '▸'}
                </span>
                <span className="min-w-0 flex-1 truncate">{table.name}</span>
                <span className="text-faint text-[10px] tabular-nums">{table.columns.length}</span>
              </button>

              {expanded ? (
                <ul className="border-line ml-[0.7rem] flex flex-col border-l pl-2">
                  {table.columns.map((column) => (
                    <li
                      key={column.name}
                      className="flex items-baseline gap-1.5 py-0.5 text-[11.5px]"
                    >
                      <span className="text-muted min-w-0 flex-1 truncate">
                        {column.name}
                        {column.primaryKey ? (
                          <span className="text-accent" title="Primary key">
                            {' '}
                            ★
                          </span>
                        ) : null}
                      </span>
                      {column.references ? (
                        <span
                          className="text-faint truncate"
                          title={`References ${column.references}`}
                        >
                          → {column.references}
                        </span>
                      ) : null}
                      <span className="text-faint/60 shrink-0">{column.type.toLowerCase()}</span>
                      {/* Nullability is the reason this panel earns its place:
                          it is the fact Chapter 2 turns on, and the one that
                          decides between JOIN and LEFT JOIN in Chapter 4. */}
                      {column.nullable ? (
                        <span className="text-faint shrink-0" title="May be empty">
                          null?
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * One result, drawn the way a database tool draws it.
 *
 * An error is printed verbatim, because Chapter 1 teaches a learner to read
 * SQLite's own words and a friendlier paraphrase would be the interface lying
 * about what the database said.
 */
function ResultView({ result }: { result: QueryResult }) {
  if (result.error !== null) {
    return <p className="mt-1 whitespace-pre-wrap text-[#e58366]">{result.error}</p>;
  }

  // A statement that returns no columns changed something, or did nothing.
  if (result.columns.length === 0) {
    return (
      <p className="text-muted mt-1">
        {result.changes === 1 ? '1 row changed' : `${result.changes} rows changed`}
      </p>
    );
  }

  if (result.rows.length === 0) {
    return <p className="text-muted mt-1">No rows.</p>;
  }

  const shown = result.rows.slice(0, MAX_ROWS);

  return (
    <div className="mt-1">
      <div className="border-line overflow-x-auto rounded border">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-line text-faint border-b">
              {result.columns.map((column) => (
                <th key={column} className="whitespace-nowrap px-2 py-1 font-normal">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-line/50 border-b last:border-b-0">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="whitespace-nowrap px-2 py-1">
                    <Cell value={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-faint mt-1 text-[10.5px]">
        {result.rows.length === 1 ? '1 row' : `${result.rows.length} rows`}
        {result.rows.length > MAX_ROWS ? ` — showing the first ${MAX_ROWS}` : ''}
      </p>
    </div>
  );
}

/**
 * Null is drawn as `NULL`, not as an empty cell.
 *
 * An empty string and a null are different values and a whole lesson turns on
 * the difference. Drawing both as blank space would teach the confusion the
 * lesson exists to clear up.
 */
function Cell({ value }: { value: unknown }) {
  // SQLite has five storage classes and no others, so these branches are the
  // whole set rather than a guess with a fallback.
  if (value === null) return <span className="text-faint italic">NULL</span>;
  if (typeof value === 'number' || typeof value === 'bigint') return <>{value.toString()}</>;
  if (typeof value === 'string') return <>{value}</>;
  return <span className="text-faint italic">blob</span>;
}
