# @linuxguide/vsql

Real SQLite, compiled to WebAssembly, with the deterministic dataset the SQL course is taught
on. This package does not implement SQL.

```ts
import { createLabDatabase, initVsql } from '@linuxguide/vsql';

await initVsql();
const db = createLabDatabase();
db.exec('SELECT company FROM customers LIMIT 1').rows; // [['Everline Logistics']]
db.exec('SELECT naem FROM customers').error; // "no such column: naem"
```

## Why there is nothing to keep honest here

`vsh` has to earn "the emulator never lies" with declared flags and a fail-closed parser,
because it is a second implementation of something that already exists. There is no second
implementation in this package. The thing answering a learner's query is SQLite, so the gap
between what a lesson shows and what a database does is not narrow — it is absent.

The cost is a dialect, and the course says so out loud rather than teaching SQLite as "SQL".
`tests/sqlite.test.ts` pins the behaviours the `note` blocks in Chapters 5 and 10 describe,
so a claim about what does or does not travel to Postgres is checked rather than asserted.

**Errors are passed through untouched.** A failing query does not throw: it returns a
`QueryResult` whose `error` is SQLite's own message, verbatim. Chapter 1 lesson 5 teaches
reading `no such column: naem`, and paraphrasing one of those strings is the same class of
mistake as inventing a terminal transcript.

## One await, and then nothing

Loading the WebAssembly module is asynchronous. Everything after it is synchronous, because
`Objective.check` in the curriculum is synchronous and has to stay that way for both courses.

```ts
await initVsql(); // once, at start-up
const db = createLabDatabase(); // synchronous, and so is every call on it
```

`initVsql` is idempotent: repeated calls share one download and one promise. Calling
`createLabDatabase()` before it resolves throws a message that names the fix, rather than
returning a promise nobody was expecting.

Node finds the `.wasm` on disk unaided. A browser cannot, so the app serves `sql-wasm.wasm`
and passes `locateFile`, or fetches the bytes itself and passes `wasmBinary`.

## The interface

`packages/curriculum` declares `QueryResult` and `QueryEngine` for itself, word for word, and
does **not** import this package. That is the same idea as `ProgressLookup` being an
interface rather than a state object: the two packages build in either order, and a test can
hand an objective a fake database.

```ts
interface QueryResult {
  columns: string[];
  rows: unknown[][];
  changes: number; // rows changed by INSERT, UPDATE or DELETE
  error: string | null; // SQLite's own message, or null
}
```

Both sides are structural, so the shapes must stay identical. Widening a field here would
compile and then fail to assign at the one place it matters.

Two details are worth knowing:

- **`columns` survives an empty result set.** sql.js's own `exec` reports nothing at all
  when no row matched, so a learner who filtered everything away would lose the headings
  they asked for. This package prepares each statement and reads its columns instead.
- **`changes` is a before-and-after reading of `total_changes()`.** `sqlite3_changes` reports
  the most recent statement only, and would still be describing an `INSERT` after a later
  `SELECT` had run.

## Databases

| Call                      | What it is                                                      |
| ------------------------- | --------------------------------------------------------------- |
| `createLabDatabase()`     | The course fixture, fresh. Every caller gets its own.           |
| `createScratchDatabase()` | The same data, named for labs that mean to damage it.           |
| `createEmptyDatabase()`   | No tables at all, for Chapter 8 lesson 5.                       |
| `db.fork()`               | A copy of a database as it stands now, sharing nothing with it. |

Copying is a serialise and a restore rather than a replay of twelve thousand inserts, which
is thousandths of a second — cheap enough to do on every attempt. Chapter 8 is the first
chapter that can lose data, and nothing a learner does there may reach a later chapter.

A closed database throws when used. That is deliberate: a query the learner got wrong is a
`QueryResult` carrying SQLite's words, and a mistake the _author_ made is an exception.

## The dataset

A small SaaS company's support and billing database. It serves both careers the course aims
at from one fixture: an analyst queries revenue and churn, a support engineer queries tickets
and the event log. History runs from January 2025 to the end of June 2026.

| Table             | Rows | What it holds                                          |
| ----------------- | ---- | ------------------------------------------------------ |
| `plans`           | 4    | Free, Starter, Pro, Enterprise, with monthly price     |
| `customers`       | 400  | Company, country, signup date, status                  |
| `subscriptions`   | 450  | Customer, plan, started, cancelled (nullable)          |
| `invoices`        | 2203 | Subscription, amount, issued, paid (nullable)          |
| `agents`          | 12   | Support staff, team, hired date                        |
| `tickets`         | 900  | Customer, agent (nullable), priority, opened, resolved |
| `ticket_messages` | 3051 | Ticket, author, body, sent                             |
| `events`          | 5000 | Customer, event name, timestamp — the application log  |

Every property below is load-bearing: a lesson stops working without it, and nothing else in
the build would notice. Each one has a test in `tests/fixture.test.ts`.

- **`cancelled_at` is null on a running subscription** — 274 of them. Chapter 2's NULL lesson
  and Chapter 5's date arithmetic both hang off this being a real null.
- **172 tickets have no agent.** This is the whole difference between `LEFT JOIN` and
  `INNER JOIN` in Chapter 4, and without it lesson 3 teaches nothing.
- **38 customers have no subscription and 88 have two.** The first is Chapter 6's anti-join;
  the second is why a careless join in Chapter 4 counts 450 customers out of 400.
- **The free plan is never invoiced**, so there are subscriptions with no invoice to find.
- **Primary keys climb with time.** An auto-incrementing id that disagreed with its own
  timestamp would teach a learner to distrust the one column they can rely on.
- **Every invoice is billed at its plan's price**, so Chapter 9 lesson 5 has a reconciliation
  that must come out.

### The dirt is on purpose

Chapter 9 lesson 4 is called "When the data is dirty" and it needs something to find. These
are fixture features, not accidents, and `tests/fixture.test.ts` also asserts there is no
other dirt — an accident nobody wrote a lesson for is a wrong answer waiting for a learner.

- **Nine countries carry trailing spaces.** 23 spellings, 16 countries.
- **One company is entered twice**, as `Harborview Logistics` and
  `harborview logistics ltd.`, in the same country, both on billed plans — so a revenue
  query splits one company's money in two.
- **Two invoices are issued on dates that do not exist**, `2025-11-31` and `2026-02-30`.
  SQLite rolls both forward rather than complaining, which is the surprise worth teaching.
- **Three tickets were resolved before they were opened.**

### Deterministic

Generated once by `scripts/generate-fixture.ts` from a seeded PRNG, and checked in as
`src/fixtures/data.ts`. Nothing is generated at run time, for the same reason `vsh` fixtures
carry fixed timestamps: a result table printed in a lesson has to be the table the learner
sees, on every machine and in every CI run.

```bash
pnpm --filter @linuxguide/vsql fixture
```

`tests/determinism.test.ts` runs the generator and compares it to the checked-in file, so
editing the script without regenerating fails the build.

The schema declares its foreign keys but leaves `PRAGMA foreign_keys` off, which is what
SQLite does and therefore what a learner gets everywhere else. It carries no secondary index,
because Chapter 10 lesson 2 adds the first one and measures what changed.

## What this SQLite can do

sql.js 1.14.2 ships **SQLite 3.49.1**, and everything the programme plans to use works.
`tests/sqlite.test.ts` runs each of these and asserts on the result, rather than on the
absence of an error:

| Feature                                              | Needs | Here |
| ---------------------------------------------------- | ----- | ---- |
| CTEs, including `WITH RECURSIVE` — Chapter 6         | 3.8.3 | yes  |
| Window functions, frames, `WINDOW`, `FILTER` — Ch. 7 | 3.25  | yes  |
| `RIGHT JOIN` and `FULL OUTER JOIN` — Chapter 4       | 3.39  | yes  |
| `date`, `strftime`, `julianday`, `unixepoch` — Ch. 5 | —     | yes  |
| `EXPLAIN QUERY PLAN` — Chapter 10 lesson 2           | —     | yes  |
| `sqlite_master`, `pragma_table_info` — Chapter 9     | —     | yes  |
| `BEGIN`, `COMMIT`, `ROLLBACK` — Chapter 8 lesson 4   | —     | yes  |

The version is pinned in the tests on purpose. A dependency bump that moves it changes what
the course is teaching, and Chapter 10 lesson 3 names the engine out loud.

## Scripts

```bash
pnpm test
```

```bash
pnpm typecheck
```

```bash
pnpm fixture
```
