# Architecture

## Shape of the system

```
┌─────────────────────────────────────────────────────┐
│  apps/web                Next.js 15, App Router     │
│  ├─ server components  → lesson pages, SEO, static  │
│  └─ client components  → terminal, drills, progress │
└───────────────┬─────────────────────┬───────────────┘
                │                     │
   ┌────────────▼──────────┐  ┌───────▼───────────────┐
   │ @linuxguide/curriculum│  │ @linuxguide/vsh       │
   │ lessons, schema,      │  │ shell emulator        │
   │ objective predicates  │──▶ no DOM, no I/O        │
   └───────────────────────┘  └───────────────────────┘
```

Dependencies point one way only. `vsh` knows nothing about lessons; `curriculum` knows
nothing about React; `web` knows about both. Nothing imports `web`.

## Why a monorepo

Two reasons, both concrete rather than aspirational:

1. **The emulator needs isolation to stay honest.** It is the only part of the product where
   correctness is objectively checkable, and it must be testable without a browser, a
   renderer, or a lesson. Making it a package enforces that — an accidental `document.`
   reference fails the build rather than passing in a jsdom test.
2. **The emulator will outlive the web app.** A CLI practice tool and a mobile app both
   want the same engine. Extracting it later, after React has leaked into it, is the
   expensive version of this decision.

The curriculum is separate for a different reason: it must be **validatable in CI without
rendering anything**. A broken lesson is a production incident, and catching it needs a test
run, not a human clicking through.

## Why Next.js

The growth channel for a global education product is organic search — people type
"linux chmod tutorial" into a search engine. That makes server-rendered lesson pages with
real URLs and real metadata a product requirement, not a technical preference. A
client-rendered SPA would be the wrong tool regardless of how much nicer the terminal
integration felt.

The App Router split falls out naturally:

- **Server components** render lesson prose, command tables and metadata. Indexable, cached,
  zero JavaScript shipped for content that never changes.
- **Client components** are the interactive surface: the terminal, drill inputs, quizzes,
  and the progress store. These are islands inside otherwise-static pages.

## The emulator

### Contract

```ts
interface CommandSpec {
  name: string;
  summary: string;
  synopsis: string;
  valueFlags?: readonly string[]; // flags that consume the next argv entry
  run(ctx: CommandContext): CommandResult;
}

interface CommandResult {
  stdout: string;
  stderr: string;
  code: number;
}
```

Streams are strings, not observables. Commands are synchronous. Both choices are
deliberate: they make every command trivially unit-testable, and nothing in a teaching
emulator is slow enough to justify the complexity of anything else. If a future command
needs to be slow, the executor is already shaped so it can move behind a Web Worker without
commands changing.

### Execution pipeline

```
line
 └─▶ expand variables      $HOME, ${VAR}, $?   (single quotes suppressed)
     └─▶ parse             ; then | then redirections
         └─▶ expand alias  command position only
             └─▶ expand globs  * ? []  — before the command sees anything
                 └─▶ parse flags   using the command's own valueFlags
                     └─▶ run       stdout of stage N becomes stdin of N+1
                         └─▶ redirect  > >> 2> &> <
```

Errors thrown inside a command are caught at the stage boundary and converted to a result
**before** redirections apply — which is why `cat /nope 2> errors.txt` captures the message
instead of printing it. That was a real bug, found by a test.

### Fidelity rules

The emulator models these correctly because lessons depend on them:

| Behaviour                                         | Why it matters                                            |
| ------------------------------------------------- | --------------------------------------------------------- |
| Permission triads stop at the first match         | Owner with `046` is denied read. Surprises everyone once. |
| `sudo` elevates for exactly one command           | Teaches that elevation is not a mode you enter.           |
| Globs expand before the command runs              | Explains where the confusing error actually comes from.   |
| Setuid without execute shows `S`                  | The tell for a misconfigured binary.                      |
| Hard links share an object; symlinks store a path | The whole point of the distinction.                       |
| Symlink resolution has a hop limit                | A cyclic link reports ELOOP instead of hanging the tab.   |

Where the emulator is deliberately narrower than real Linux — `sed` supports substitution
only, `awk` supports `{print $N}` — the command says so in its own error message rather
than failing mysteriously.

### Determinism

Fixture nodes carry a fixed `mtime`, so `ls -l` output is byte-for-byte reproducible. Tests
assert on exact strings, and a learner's sandbox looks identical on every machine.

## Curriculum design

### Four levels, and nothing else

```
Course → Chapter → Lesson → Step
```

A lesson runs as six steps — `learn`, `commands`, `drill`, `lab`, `quiz`, `recap` — one
screen each, with the next step gated on the current one being genuinely finished. Steps a
lesson does not have are skipped.

Two gates cut across that tree. A **chapter test** ends a chapter. A **milestone exam** ends
a run of chapters and gates the next one — it is what stops the course being a sequence of
quizzes each taken while its own chapter was still fresh. Both are `{ items, lab }` and both
render through one `ExamRunner`; the milestone hangs off the chapter it follows, and the
chapters it covers are derived from position like everything else.

The full model, the progression rules and the CI gates are documented in
[packages/curriculum/README.md](../packages/curriculum/README.md). How to write for it is in
[authoring-chapters.md](authoring-chapters.md).

### A lab is a sandbox, not necessarily a shell

The first course teaches Linux, so its labs run against `vsh` and every objective was typed
`({ shell }) => …`. The second course teaches SQL, and it has no shell at all — the plan is
in [curriculum/sql-from-zero.md](curriculum/sql-from-zero.md).

`Objective`, `Lab` and the input types above them are therefore **generic over the lab
context, with the shell context as the default**:

```ts
interface Objective<C = ObjectiveContext> {
  check: (context: C) => boolean;
}
```

The default is what makes the change free: `Lab` still means `Lab<ObjectiveContext>`, so
nine authored chapters compile with nothing edited. A discriminated union was the obvious
alternative and was rejected for exactly that reason — it would have broken every existing
check signature to express something none of them care about.

The SQL context is declared **in `curriculum`**, not imported from the engine:

```ts
interface QueryEngine {
  exec: (sql: string) => QueryResult;
}
interface SqlObjectiveContext {
  statement: string;
  result: QueryResult;
  db: QueryEngine;
}
```

This is the same decision as `ProgressLookup` being an interface rather than a state object.
The curriculum states the little it needs, the engine satisfies it structurally, and the
dependency arrow that would otherwise point sideways never gets drawn: `curriculum` does not
depend on the SQL engine, the two build in either order, and a curriculum test can pass a
fake database. `check` stays synchronous — loading a wasm engine is asynchronous, and that
happens once at bootstrap rather than inside an objective.

`src/sql-checks.ts` mirrors `src/checks.ts` and obeys the same rule. A shell objective asks
whether the file really is executable; a SQL objective asks whether the result holds those
rows, whatever order the columns came in, or whether the table really changed. Matching a
query string would teach copying.

### Tracks

`resolveCourses` used to derive `requires` from `inputs[index - 1]` — the previous course,
always. SQL does not build on Linux, so that rule would have made the first course a toll
gate on the second.

A course may now declare a `track`, and `requires` derives from the previous course **in the
same track**. A course with no track joins the default line and behaves byte-for-byte as
before. The programme stays linear; it is linear per track, which preserves the whole reason
the rule exists — no cycles, no unreachable branches, and never four possible next things.

`buildOutline` resolves `requires` by slug rather than by array position, so tracks may be
interleaved, and `findNextUp` skips a locked course rather than stopping at it.

### Authored versus resolved

Content files declare only what a human decides. Everything positional — lesson number,
content path, parent slugs, the previous-course prerequisite — is derived in `resolve.ts`.
Nothing derivable is authored, so nothing derivable can fall out of sync. Inserting a lesson
mid-chapter renumbers the rest for free.

Identity is the slash-joined `ContentPath`, which serves as the URL _and_ the progress key,
so one thing has exactly one name across the system.

### Content is TypeScript, not MDX

The obvious choice would be MDX. It was rejected because lesson objectives need **real
predicates**:

```ts
{
  text: 'Make deploy.sh executable by its owner',
  check: ({ shell }) => isExecutableAt(shell, '/home/ash/lab/deploy.sh'),
}
```

That cannot be expressed in markdown, and splitting a lesson across an `.mdx` file and a
`.ts` file buys formatting convenience at the cost of every lesson living in two places.

The second reason is internationalisation. Prose authored as typed blocks is extractable for
translation; prose embedded in JSX is not. For a product intended to launch globally, that
decision is cheap now and very expensive later.

### Progression is pure, and lives in the curriculum

`navigation.ts` computes what is open, what is locked and what to do next, as pure functions
over a `ProgressLookup` interface. The web app supplies the lookup; the rules are tested
without a browser, a store or a rendered component. A learner permanently stuck behind a
lesson that never unlocks is a silent, unreportable failure — so the rules are tested against
a synthetic two-course programme covering states the real content does not have yet.

### The terminal is docked, not embedded

One shell instance per lesson, rendered beside the content rather than inside a step: a
right-hand rail from `xl` up, a bottom sheet below it, positioned entirely by CSS. Two
`<Terminal>` elements would mean two independent filesystems, so a file created in one
layout would not exist in the other.

It is live from step one, and objectives are checked on every command whatever step is on
screen. Someone who reads about `pwd` and immediately tries it should get the credit.

### Every lesson is validated in CI

Beyond schema shape: every drill's model answer must satisfy its own patterns, every lab
must be completable by its own solution, no objective may be pre-satisfied, no exam item may
be copied from a lesson or an earlier test, every command must be introduced before it is
required, correct answers may not cluster in one position, and no sentence may exceed 25
words. The full list is in the curriculum README.

## Progress and persistence

Local-first, by product decision: a beginner must be able to start learning without creating
an account. Nothing kills a first session faster than a signup wall.

```ts
interface ProgressRepository {
  load(): Promise<ProgressState>;
  save(state: ProgressState): Promise<void>;
}
```

`LocalProgressRepository` (browser storage, versioned with migrations) is the default. A
`RemoteProgressRepository` slots in behind the same interface when accounts arrive, with
local remaining the write-through cache so the app keeps working offline.

Spaced repetition is a pure module — `(item, outcome, now) => nextDue` — with intervals of
1, 3, 7, 21 and 60 days, resetting to 1 on a failed recall. Being pure makes the schedule
testable without faking timers in a component.

## Testing strategy

| Layer      | Tool       | What it covers                                                             |
| ---------- | ---------- | -------------------------------------------------------------------------- |
| Emulator   | Vitest     | Command semantics, permissions, parsing, pipelines. The bulk of the suite. |
| Curriculum | Vitest     | Schema validity, self-consistency, reachability.                           |
| App logic  | Vitest     | Progress store, spaced repetition, ANSI rendering.                         |
| Journeys   | Playwright | Step gating, the docked terminal, both exams, progress across reloads.     |

Coverage thresholds are enforced on `vsh` only. Elsewhere they measure the wrong thing.

## Decisions deliberately deferred

- **Accounts and sync.** The repository interface exists; no backend does. Adding one before
  there are users to sync is speculative work.
- **Analytics.** Will be needed to find where learners stall. Not before there are learners.
- **Payments.** No pricing model has been chosen, so no code assumes one.
- **A real container-backed terminal.** The emulator covers Course 1 and most of Course 2.
  Networking, systemd and real storage genuinely need a kernel, and that is a separate
  infrastructure product — not something to half-build now.
