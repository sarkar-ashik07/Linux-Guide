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

### Content is TypeScript, not MDX

The obvious choice would be MDX. It was rejected because lesson objectives need **real
predicates**:

```ts
{
  text: 'Make deploy.sh executable by its owner',
  check: (shell) => isExecutable(shell.fs.statFile('/home/ash/lab/deploy.sh')),
}
```

That cannot be expressed in markdown, and splitting a lesson across an `.mdx` file and a
`.ts` file to keep prose in markdown buys formatting convenience at the cost of every
lesson living in two places.

The second reason is internationalisation. Prose authored as typed blocks is extractable
for translation; prose embedded in JSX is not. For a product intended to launch globally,
that decision is cheap now and very expensive later.

### Every lesson is validated in CI

The curriculum test suite asserts, for every lesson:

- The shape matches the Zod schema.
- Every drill's own model answer satisfies its own acceptance patterns. _A drill whose
  stated answer would be marked wrong is a production bug._
- Every terminal objective is reachable — running the lesson's own solution script against
  a fresh sandbox satisfies all of them.
- Prerequisite IDs resolve to lessons that exist and come earlier in the graph.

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
| Journeys   | Playwright | Complete a lesson end to end; progress survives reload.                    |

Coverage thresholds are enforced on `vsh` only. Elsewhere they measure the wrong thing.

## Decisions deliberately deferred

- **Accounts and sync.** The repository interface exists; no backend does. Adding one before
  there are users to sync is speculative work.
- **Analytics.** Will be needed to find where learners stall. Not before there are learners.
- **Payments.** No pricing model has been chosen, so no code assumes one.
- **A real container-backed terminal.** The emulator covers phases 0–5 of the syllabus.
  Phases 6+ (networking, systemd, storage) genuinely need a real kernel, and that is a
  separate infrastructure product — not something to half-build now.
