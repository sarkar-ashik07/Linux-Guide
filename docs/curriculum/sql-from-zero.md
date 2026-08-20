# Course — SQL from Zero

The plan for the second course. Never written a query → can answer a real business question
in SQL and defend the answer.

This document is the blueprint. It is to this course what
[roadmap.md](roadmap.md) is to Linux Basics. Read
[authoring-chapters.md](../authoring-chapters.md) before writing any of it — every rule
there applies here unchanged, because the lesson shape is identical.

## Status

| Piece                     | State                                         |
| ------------------------- | --------------------------------------------- |
| `packages/vsql` engine    | **Built.** SQLite 3.49.1, 105 tests.          |
| Curriculum model (tracks) | **Built.** Generic labs, tracks, SQL checks.  |
| The web console           | **Built.** `SqlConsole`, verified in browser. |
| Chapter 1                 | **Built.** The reference chapter.             |
| Chapter 2                 | **Built.**                                    |
| Chapter 3 + Milestone 1   | **Built.**                                    |
| Chapter 4                 | **Built.**                                    |
| Chapter 5                 | **Built.**                                    |
| Chapters 6–10             | Outlined below.                               |

Every feature this plan assumes was verified against the shipped engine, not assumed:
recursive CTEs (Chapter 6), the full window-function set (Chapter 7), `RIGHT`/`FULL OUTER
JOIN`, the date functions (Chapter 5), `EXPLAIN QUERY PLAN` and `sqlite_master`
(Chapters 9 and 10). Nothing in the programme below needs rework.

---

## Why this course, and why second

It is the only new technical skill in two of the three careers this platform is aimed at —
support engineering and data analysis. It is also the best structural fit the engine will
ever get. A query is typed text, a result set is inspectable state, and a database is a
sandbox that cannot be broken. The six-step lesson shape needs no changes at all.

**It does not require Linux Basics.** That is the one thing the current model cannot
express, and fixing it is part of the work.

---

## The two decisions everything else follows from

### 1. The engine is real SQLite

`packages/vsql` wraps SQLite compiled to WebAssembly. It does not implement SQL.

The non-negotiable in [CLAUDE.md](../../CLAUDE.md) says the emulator never lies. `vsh` has
to earn that with `knownFlags` and a fail-closed parser. `vsql` gets it for free, because
the thing answering the query is SQLite itself. There is no gap between what the course
shows and what a database does, because they are the same program.

The cost is a dialect. SQLite is not Postgres and not MySQL, and the course must say so out
loud rather than quietly teach one dialect as "SQL":

- Chapter 1 names the engine on the first screen.
- Any lesson using something that differs across engines carries a `note` block saying how.
- Chapter 10 lesson 3 is entirely about the differences, so a learner leaves knowing which
  parts of what they learned are portable.

That disclosure is a teaching asset. Every real analyst hits dialect drift in their first
month, and a course that pretends otherwise sets them up for it.

**The async trap.** Loading the wasm is asynchronous; everything after it is synchronous.
`Objective.check` is synchronous and must stay that way. So the module initialises once at
bootstrap, and `createLabDatabase()` is a synchronous call against an already-loaded engine.
An agent that makes `check` return a promise has broken the curriculum for both courses.

### 2. The curriculum owns the lab interface

`ObjectiveContext` today hard-codes `shell: Shell` from `@linuxguide/vsh`. A SQL lab has no
shell.

The fix is **not** a discriminated union — that would break the `({ shell }) => …` signature
in nine authored chapters. It is a generic with a default:

```ts
export interface Objective<C = ObjectiveContext> {
  id: string;
  text: RichText;
  check: (context: C) => boolean;
}

export interface Lab<C = ObjectiveContext> {
  brief: RichText;
  cwd?: string;
  objectives: Objective<C>[];
  solution: string[];
  solutionMayFail?: boolean;
}

export interface LessonInput<C = ObjectiveContext> {
  /* …unchanged… */
  lab?: Lab<C>;
}
```

Every existing content file compiles untouched, because the default is what they already
use. The SQL course authors `LessonInput<SqlObjectiveContext>` through its own
`defineSqlLesson` helper.

And the SQL context is declared **in `packages/curriculum`**, against a minimal structural
interface — not imported from `vsql`:

```ts
/** The little a SQL objective needs from a database. `vsql` satisfies this. */
export interface QueryEngine {
  exec: (sql: string) => QueryResult;
}

export interface QueryResult {
  columns: string[];
  rows: unknown[][];
  /** Rows changed by INSERT, UPDATE or DELETE. */
  changes: number;
  /** The database's own message, verbatim, or null when the query succeeded. */
  error: string | null;
}

export interface SqlObjectiveContext {
  /** The statement just submitted, trimmed. */
  statement: string;
  /** Its result. */
  result: QueryResult;
  /** The live database, so a check can inspect real state. */
  db: QueryEngine;
}
```

This is the same idea as `ProgressLookup` being an interface rather than a state object. It
means `curriculum` never imports `vsql`, the two packages can be built in either order, and
a test can pass a fake.

### And one consequence: tracks

`resolveCourses` derives `requires` from `inputs[index - 1]` — "the previous one, always".
SQL must not require Linux.

Add an optional `track` to `CourseInput`. `requires` derives from the previous course **in
the same track**. Courses with no track keep today's behaviour exactly. The programme stays
linear, it is just linear per track, so the stated reason for the rule — no cycles, no
unreachable branches, never four possible next things — still holds.

`buildOutline` passes the previous-in-track rather than the previous-by-index. `findNextUp`
walks tracks in order and returns the first available thing, as now.

---

## The dataset

One database carries the whole course, and choosing it well matters more than any single
lesson. It has to be big enough that answers cannot be counted by eye, small enough to load
instantly, and familiar enough that a beginner can hold the domain in their head while
learning the syntax.

**A small SaaS company's support and billing database.** It serves both target careers from
the same fixture: an analyst queries revenue and churn, a support engineer queries tickets
and the event log.

| Table             | Rows  | What it holds                                          |
| ----------------- | ----- | ------------------------------------------------------ |
| `customers`       | ~400  | Company, country, signup date, status                  |
| `plans`           | 4     | Free, Starter, Pro, Enterprise, with monthly price     |
| `subscriptions`   | ~450  | Customer, plan, started, cancelled (nullable)          |
| `invoices`        | ~2200 | Subscription, amount, issued, paid (nullable)          |
| `agents`          | ~12   | Support staff, team, hired date                        |
| `tickets`         | ~900  | Customer, agent (nullable), priority, opened, resolved |
| `ticket_messages` | ~3000 | Ticket, author, body, sent                             |
| `events`          | ~5000 | Customer, event name, timestamp — the application log  |

Design rules the fixture must satisfy, because whole lessons depend on them:

- **`subscriptions.cancelled_at` is null for active rows.** Chapter 2's NULL lesson and
  Chapter 5's date arithmetic both hang off this.
- **Some tickets have no agent.** This is what makes `LEFT JOIN` teach something in
  Chapter 4 rather than being `INNER JOIN` with extra words.
- **Some customers have no subscription, and some have two.** Anti-joins in Chapter 6 need
  the first; the duplicate-rows-after-a-join lesson in Chapter 4 needs the second.
- **The data is dirty in named, deliberate ways** — trailing whitespace in a country column,
  two spellings of one company name, a handful of impossible dates. Chapter 9 lesson 4
  exists to find exactly these, so they are fixture features, not accidents.
- **Deterministic.** Generated once from a seeded script, checked in as SQL text. Every
  learner and every CI run sees identical rows, for the same reason `vsh` fixtures have
  fixed mtimes: a transcript in a lesson must match what the learner sees.
- **Answers must not be guessable.** No table where the answer to "how many" is 3.

---

## The programme

Ten chapters, five lessons each, three milestones. Ordered by dependency, exactly as the
Linux course is: you cannot group rows before you can filter them, and you cannot read a
strange database before you can read a familiar one.

| #   | Chapter                           | By the end they can                                     |
| --- | --------------------------------- | ------------------------------------------------------- |
| 1   | Asking a database a question      | Get rows out of a table and read what came back         |
| 2   | Asking for less                   | Filter to exactly the rows they meant                   |
| 3   | Answering with a number           | Turn many rows into one answer, grouped                 |
| ★   | **Milestone 1**                   | Use Chapters 1–3 at once, days later                    |
| 4   | Joining tables                    | Answer a question that spans two or three tables        |
| 5   | Shaping values                    | Handle text, numbers, dates and conditionals            |
| 6   | Queries inside queries            | Build an answer in stages, and find what is missing     |
| ★   | **Milestone 2**                   | Use Chapters 4–6 at once, days later                    |
| 7   | Window functions                  | Rank, compare to the previous row, and take top N       |
| 8   | Changing data                     | Insert, update and delete without losing anything       |
| 9   | Reading a database you don't know | Profile an unfamiliar schema and trust their own answer |
| 10  | From query to answer              | Turn a vague business question into a defended answer   |
| ★   | **Milestone 3**                   | Use Chapters 7–10 at once, days later                   |

### Chapter 1 — Asking a database a question

_By the end: get rows out of a table and read what came back._

| #   | Lesson                  | The one thing                                                |
| --- | ----------------------- | ------------------------------------------------------------ |
| 1   | What a database is      | Tables, rows, columns. No SQL yet beyond looking.            |
| 2   | Your first query        | `SELECT * FROM customers`                                    |
| 3   | Choosing columns        | Naming columns, and `AS`                                     |
| 4   | Putting rows in order   | `ORDER BY`, `LIMIT`, and why `LIMIT` without `ORDER BY` lies |
| 5   | When a query goes wrong | Reading SQLite's own error messages                          |

Lesson 1 has no `commands` array and therefore no drills — `stepsFor()` will run it as
`learn → quiz → recap`, exactly as a concept lesson does in Linux Basics. Do not invent
filler to make it six steps.

Lesson 5 is the direct parallel of "When you get stuck" in Linux Chapter 1, and it exists
for the same reason. A learner who cannot read `no such column: naem` gives up in week one.
Its lab is the one place `solutionMayFail: true` belongs in this chapter.

### Chapter 2 — Asking for less

| #   | Lesson                      | The one thing                                     |
| --- | --------------------------- | ------------------------------------------------- |
| 1   | Only the rows you want      | `WHERE`, and the comparison operators             |
| 2   | More than one condition     | `AND`, `OR`, and why parentheses are not optional |
| 3   | Matching a set or a pattern | `IN`, `BETWEEN`, `LIKE`                           |
| 4   | The empty box               | `NULL`, `IS NULL`, and why `!= 'x'` drops rows    |
| 5   | The same row twice          | `DISTINCT`, and the duplicate you did not expect  |

Lesson 4 is the most important lesson in the first half of the course. Three-valued logic
silently produces wrong answers in every later chapter, and it is where self-taught analysts
most often carry a wrong model for years. It goes here, not later, because Chapter 3's
`COUNT(column)` and Chapter 4's `LEFT JOIN` both depend on it being understood.

### Chapter 3 — Answering with a number

| #   | Lesson                      | The one thing                                          |
| --- | --------------------------- | ------------------------------------------------------ |
| 1   | Counting rows               | `COUNT(*)` versus `COUNT(column)` — they differ        |
| 2   | Adding things up            | `SUM`, `AVG`, `MIN`, `MAX`                             |
| 3   | One answer per group        | `GROUP BY`                                             |
| 4   | Filtering the groups        | `HAVING`, and why `WHERE` cannot do it                 |
| 5   | The order it really runs in | `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY` |

Lesson 5 is the mental-model lesson and the chapter is built to arrive at it. Every error in
lessons 3 and 4 is the same fact seen from a different side. Teaching the order first would
make it a rule to memorise; teaching it last makes it an explanation.

**Two things this plan had wrong, both found by running them.**

- **An alias _does_ work in `WHERE` here.** `SELECT company AS name FROM customers WHERE name
= 'Redwood Biotech'` returns a row; SQLite resolves the alias back to its column.
  PostgreSQL and MySQL refuse it. This plan listed it as one of the two errors lesson 5
  explains, which would have had the learner watch a promised failure succeed. It is now a
  portability note, and the refusal lesson 5 is built on is the aggregate one —
  `misuse of aggregate: count()` — which is real. An alias _for an aggregate_ is still
  refused in `WHERE`, because resolving a name does not move the counting earlier.
- **`GROUP BY country` returns 23 rows for 16 countries.** The fixture holds trailing spaces,
  so Germany is three groups of 50, 1 and 2 while `WHERE country = 'Germany'` finds 50. That
  is now taught in lesson 3 rather than left for a lab to spring, because a learner meeting
  it alone concludes the database is broken. `TRIM` is Chapter 5; spotting the problem needs
  only a group count that does not match the number of countries you can name.

**Milestone 1 sits on this chapter.** Fifteen items, none recycled, every one needing at
least two of Chapters 1–3. Its lab runs on `ticket_messages` — the only table no lab in the
covered chapters ever queried, which is the database equivalent of a shell milestone opening
in an unfamiliar directory. `sqlLabSchema` rejects `cwd`, so that rule is enforced in
`sql-content.test.ts` instead.

### Chapter 4 — Joining tables

| #   | Lesson                           | The one thing                                    |
| --- | -------------------------------- | ------------------------------------------------ |
| 1   | Why data lives in several tables | Keys, and what would go wrong with one big table |
| 2   | Matching rows across tables      | `INNER JOIN`                                     |
| 3   | Keeping the rows with no match   | `LEFT JOIN`, and the tickets with no agent       |
| 4   | More than two tables             | Chaining joins, and the shape of the result      |
| 5   | When a join goes wrong           | Accidental cross joins, and counts that double   |

Lesson 5 is the Chapter 4 equivalent of Chapter 2 lesson 4: the lesson that stops a learner
shipping a confident wrong number. A join that silently doubles every row is the single most
common serious mistake in analyst SQL.

The worked case does both damages at once, which is the honest shape of it. Joining `tickets`
to `customers` and then to `subscriptions` returns **985 rows for 816 real tickets**, out of
900 — some were dropped because their customer has no subscription, and others counted twice
because their customer has two. Nothing errors, and 985 is a number somebody would put in an
email. The safe counterexample is taught beside it: summing invoices down a three-table chain
gives exactly `sum(amount) FROM invoices`, because every step is many-to-one. "Joins double
things" would be a superstition; the rule is about direction.

**One more thing this plan had wrong.** Lesson 4 was drafted teaching that joins must be
written in chain order, and that the wrong order is refused with `no such column`. **This
engine accepts it** and returns the same 2,203 rows — SQLite resolves a join condition that
names a table introduced further down. Most databases refuse it. It is now a portability
note, in the same shape as the Chapter 3 alias finding, and for the same reason: teaching a
refusal that does not happen is teaching something to unlearn.

### Chapter 5 — Shaping values

| #   | Lesson                           | The one thing                                      |
| --- | -------------------------------- | -------------------------------------------------- |
| 1   | Working with text                | Concatenation, `UPPER`, `TRIM`, `SUBSTR`, `LENGTH` |
| 2   | Working with numbers             | `ROUND`, and the integer division that returns 0   |
| 3   | Working with dates               | Storing, comparing and extracting parts of a date  |
| 4   | Asking "if"                      | `CASE WHEN`                                        |
| 5   | Types, and comparing across them | `CAST`, and why `'10' < '9'`                       |

Dates are where dialects diverge most sharply, so lesson 3 carries the heaviest `note`
blocks in the course and is cross-referenced from Chapter 10 lesson 3.

Two behaviours were measured against the shipped engine and both belong in this lesson:

- **`date('2026-01-31', '+1 month')` is `2026-03-03`**, not the end of February. Adding a
  month is not the operation most people think it is.
- **An impossible date is not rejected. It is rolled forward.** `date('2025-11-31')` returns
  `2025-12-01`, and `date('2026-02-30')` returns `2026-03-02`. Only a bad _month_ returns
  null. This is the one dirty-data fault the database will not help you find.

The second one rewrites Chapter 9 lesson 4. That lesson cannot claim SQLite rejects an
impossible date, because it does not — it accepts it silently. The teachable point is the
comparison that exposes one: `WHERE issued_at <> date(issued_at)`.

Both are now in lesson 3 as built, along with a third: **only a bad _month_ returns null.**
`date('2026-13-01')` is null while `date('2026-02-30')` is `2026-03-02`, so exactly one of
the two failure modes is visible.

The chapter as built collects four faults that give a number rather than an error, and they
are what makes it the longest one in the course:

| Written                                | Gives         | Should be                                          |
| -------------------------------------- | ------------- | -------------------------------------------------- |
| `1 / 2`                                | `0`           | `0.5` — two whole numbers divide to a whole number |
| `date('2025-11-31')`                   | `2025-12-01`  | rejected, in a stricter engine                     |
| `count(CASE WHEN x THEN 1 ELSE 0 END)` | the row count | the matching count                                 |
| `CAST('banana' AS INTEGER)`            | `0`           | an error, in PostgreSQL                            |

It also pays three debts left open earlier: `trim()` closes the 23-groups-for-16-countries
split from Chapter 3, `round()` shortens the seventeen-digit average from Chapter 3, and
`upper()` is the answer to `max(company)` returning a lowercase name.

### Chapter 6 — Queries inside queries

| #   | Lesson                    | The one thing                             |
| --- | ------------------------- | ----------------------------------------- |
| 1   | A query as a value        | Subquery in `WHERE`                       |
| 2   | A query as a table        | Subquery in `FROM`                        |
| 3   | Naming the stages         | `WITH`, and why a CTE beats nesting       |
| 4   | Finding what is not there | `EXISTS`, `NOT EXISTS`, and the anti-join |
| 5   | Stacking results          | `UNION` versus `UNION ALL`                |

Lesson 3 is the one that changes how they write everything afterwards. Chapters 7 and 10
assume CTEs throughout.

### Chapter 7 — Window functions

| #   | Lesson                      | The one thing                                    |
| --- | --------------------------- | ------------------------------------------------ |
| 1   | Keeping every row           | `OVER ()`, and how a window differs from a group |
| 2   | Putting rows in rank order  | `ROW_NUMBER`, `RANK`, `DENSE_RANK`               |
| 3   | Looking at the row before   | `LAG`, `LEAD`, and month-over-month change       |
| 4   | Totals that grow            | Running totals and moving averages               |
| 5   | The top three in each group | The interview question, built from lessons 1–4   |

This chapter is the one to over-invest in. It is the clearest line between "can write SQL"
and "gets paid to write SQL", and lesson 5 is asked in interviews almost verbatim.

### Chapter 8 — Changing data

| #   | Lesson         | The one thing                                      |
| --- | -------------- | -------------------------------------------------- |
| 1   | Adding rows    | `INSERT`                                           |
| 2   | Changing rows  | `UPDATE`, and the missing `WHERE` that ruins a day |
| 3   | Removing rows  | `DELETE`                                           |
| 4   | Undoing it     | `BEGIN`, `COMMIT`, `ROLLBACK`                      |
| 5   | Making a table | `CREATE TABLE`, types, and constraints             |

**Help before destruction applies here exactly as it does to `rm`.** Chapter 8 is the first
chapter that can lose data, and lesson 4 is the recovery. It sits immediately after the
three lessons that can destroy something and before the one that creates structure — the
same argument as `cp` being Chapter 6 lesson 1 in Linux Basics.

Every lab in this chapter runs against a scratch copy of the database. Nothing a learner
does in Chapter 8 may affect a later chapter's fixture.

### Chapter 9 — Reading a database you do not know

| #   | Lesson                   | The one thing                                     |
| --- | ------------------------ | ------------------------------------------------- |
| 1   | What tables are here?    | `sqlite_master`, and its equivalents elsewhere    |
| 2   | Reading a schema         | Inferring relationships from keys and names       |
| 3   | Profiling a column       | Nulls, distinct counts, ranges, obvious outliers  |
| 4   | When the data is dirty   | Whitespace, duplicates by another name, bad dates |
| 5   | Checking your own answer | Sanity checks before anyone else sees the number  |

Lesson 5 is the skill that separates an analyst from someone who can write SQL, and almost
nothing teaches it. Row counts before and after a join, totals that must reconcile, a
spot-check against a single known row.

### Chapter 10 — From query to answer

| #   | Lesson                           | The one thing                                         |
| --- | -------------------------------- | ----------------------------------------------------- |
| 1   | The question behind the question | Turning "how are we doing?" into something answerable |
| 2   | When a query is too slow         | Indexes, `EXPLAIN QUERY PLAN`, what actually costs    |
| 3   | SQLite, Postgres and MySQL       | What they just learned that does not travel           |
| 4   | Querying an application log      | The `events` table — the bridge to support work       |
| 5   | Presenting an answer             | The number, the method, and the caveats               |

Lesson 3 pays off every `note` block in the course. Lesson 4 is deliberately shaped like a
support ticket rather than an analyst brief, so the course lands both careers.

---

## Milestones

Same rules as Linux Basics, and the same reason they exist. Every item must need more than
one chapter; nothing may be recycled; at least fifteen items; the lab must open on a table
the learner has never queried.

| Exam        | Covers | The lab                                                           |
| ----------- | ------ | ----------------------------------------------------------------- |
| Milestone 1 | 1–3    | A question needing a filter, a group and a sort, on `events`      |
| Milestone 2 | 4–6    | A churn question needing a join, a date and a CTE                 |
| Milestone 3 | 7–10   | An unfamiliar table, profiled, then a ranked answer with a caveat |

The SQL equivalent of "`lab.cwd` must be somewhere they have never been" is **a table no
lesson has queried**. Hold two tables out of the entire course — one for Milestone 1 and one
for Milestone 3 — so the exams can ask a genuinely cold question. `ticket_messages` and
`agents` are the candidates.

---

## What the gates must enforce

Everything the Linux gates already enforce applies unchanged. These are the additions, and
they are the reason this course can be trusted:

1. **Every drill's model answer runs, and returns what the drill claims.** The Linux gate
   proves a drill answer matches its own patterns. Here it must also execute.
2. **Every lab solution runs against a fresh database and satisfies every objective.** Same
   rule as `vsh`, different runner.
3. **Every transcript is replayed.** A result table shown in a lesson must be the result
   SQLite actually returns, column widths and all. This is `transcripts.test.ts` widened,
   and for SQL there is no `ls` column-wrapping problem — so it applies from Chapter 1, with
   no exceptions.
4. **No query may reference a table or column that does not exist in the fixture.** Walk
   every string, parse it, check it against the schema. Cheap, and it catches the single
   most likely authoring error.
5. **No feature may be used before it is taught.** The `vsh` gate walks the programme in
   order and fails on an untaught command. The SQL version walks it for keywords —
   `JOIN` in Chapter 2 fails the build.
6. **A lesson using a non-portable feature must carry a `note`.** The list of non-portable
   features is a checked-in constant, not a judgement call.
7. **No objective is satisfied by an untouched database.** Same as today's rule.

---

## Build order

Foundations before content, and the reference chapter before the other nine. Nothing below
starts until the thing above it passes `pnpm verify`.

1. **`packages/vsql`** — the engine, the fixture, the honesty tests.
2. **The curriculum model** — generic `Lab<C>`, `SqlObjectiveContext`, tracks, SQL checks,
   the gates above, docs.
3. **Chapter 1** — five lessons and a test, as the reference implementation the other nine
   are matched against.
4. **Chapters 2–10** — one chapter at a time, `pnpm verify` between each.

Steps 1 and 2 touch no shared files and can run in parallel. Step 3 needs both.
