# Linux Guide

**Learn Linux by doing it.** An interactive course for complete beginners, built around a
Linux emulator that runs entirely in the browser — no VM, no install, no way to break
anything.

Every lesson ends at a prompt. You read a little, then you type until it is yours.

---

## Why this exists

The two ways people currently learn Linux both fail beginners:

- **Video courses and books** teach recognition, not recall. You watch someone type `chmod`
  and feel like you learned it. A week later you cannot produce it from memory.
- **Real machines** are the correct teacher but a hostile first classroom. Nobody wants
  their first `rm -rf` to be on a laptop they need tomorrow.

This app sits between them. A learner gets a real prompt with real semantics — permission
bits that actually deny, pipes that actually pipe, `sudo` that actually elevates for exactly
one command — and every lesson ends by sending them to their own machine to do it for real.

Progress is measured by **verified competence**, never by pages viewed. A lesson runs as six
steps — read, commands, drill, lab, quiz, recap — and will not let you move on until the
step is genuinely done. Lessons unlock one at a time; a chapter test needs every answer
right **and** every terminal goal met before the next chapter opens. Every few chapters a
milestone exam asks for all of them at once, on a machine the learner has not seen. Passed
drills return on a spaced schedule, so nothing is learned once and forgotten.

The course teaches **Linux**, not a distribution. Nothing in it is true only on Ubuntu, or
only on Fedora.

## Status

| Package                            | State                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `@linuxguide/vsh` — shell emulator | **Complete.** 62 commands, a package manager, Tab completion, 387 tests.      |
| `@linuxguide/curriculum` — content | **Chapters 1–10 + 3 milestones** (53 lessons, 10 tests, 3 exams). 1364 tests. |
| `@linuxguide/web` — Next.js app    | **Working end to end.** 36 unit tests, 27 Playwright journeys.                |

**1,787 unit tests** pass across the workspace, plus **27 Playwright journeys** against a
production build. Typecheck, lint and formatting are clean. Run `pnpm verify` and
`pnpm test:e2e` to reproduce.

The programme is three courses of twelve, eight and eight chapters. Chapters 1 to 10 of
Course 1 are written, along with the three milestone exams that gate Chapters 4, 7 and 10; the
rest are outlined in [docs/curriculum/roadmap.md](docs/curriculum/roadmap.md).

Remaining before launch: authoring Chapters 11–12 of Linux Basics, accounts and sync, and
analytics to find where learners stall. Chapter 11 is blocked on emulator work — there is no
process model yet, and modelling one honestly means teaching the engine about time.

---

## Getting started

Requires Node 20.11+ and pnpm 9+.

```bash
pnpm install
```

```bash
pnpm test
```

```bash
pnpm dev
```

| Command          | What it does                                     |
| ---------------- | ------------------------------------------------ |
| `pnpm dev`       | Runs every package in watch mode                 |
| `pnpm test`      | Unit tests across the workspace                  |
| `pnpm test:e2e`  | Playwright browser tests                         |
| `pnpm typecheck` | TypeScript, strict, no emit                      |
| `pnpm lint`      | ESLint with type-aware rules                     |
| `pnpm verify`    | Everything CI runs — do this before opening a PR |

## Repository layout

```
linuxguide/
├── apps/
│   └── web/                  Next.js 15 App Router front end
├── packages/
│   ├── vsh/                  the Linux emulator — no DOM, no I/O, pure functions
│   └── curriculum/           lesson content, schema and validation
└── docs/
    ├── authoring-chapters.md how to write a chapter — read before authoring content
    ├── architecture.md       how the pieces fit, and why
    └── curriculum/
        └── roadmap.md        the programme: every course and chapter, in order
```

`CLAUDE.md` at the root is the orientation file for coding agents: the model, the
invariants, and the traps.

## The emulator

`@linuxguide/vsh` is the core of the product. It is a deterministic POSIX-shell emulator
with an in-memory filesystem, and it deliberately knows nothing about React, the DOM, or
the network:

```ts
import { createLabShell, stripAnsi } from '@linuxguide/vsh';

const shell = createLabShell();
shell.execute('cd /var/log');
const { stdout } = shell.execute('grep -c "Failed password" auth.log');

stripAnsi(stdout); // "7\n"
```

Because a command is a pure function from `(args, filesystem, session)` to
`(stdout, stderr, exitCode)`, a lesson can assert on **real behaviour** in a unit test
rather than on a screenshot. That property is what keeps the curriculum honest as it grows.

**It fails closed.** Every flag a command accepts is declared, and everything else is
refused with the real GNU message rather than silently ignored. Shell grammar it does not
implement — command substitution, loops, job control — is named and refused, never
misparsed as an argument. That is what lets the honesty guarantee be stated as a
property rather than a hope: _the emulator never answers a question it cannot answer
correctly._

It models the things beginners actually get wrong:

- Permission triads stop at the first match — an owner with `046` is **denied** read, and
  there is a test pinning that.
- `sudo` elevates for exactly one command and no longer.
- Globs expand in the shell before the command runs, which is why an unmatched `*.txt`
  produces a confusing error from `ls` rather than from bash.
- Single quotes suppress variable expansion; double quotes do not.
- Setuid without execute renders as `S`, not `s` — the tell for a misconfigured binary.

See [packages/vsh/README.md](packages/vsh/README.md) for the full command surface.

## Contributing

`pnpm verify` must pass. Beyond that, two rules specific to this codebase:

1. **The emulator never lies.** If real Linux behaves a certain way, so does `vsh`, or the
   difference is documented in a comment explaining why. A learner who unlearns something
   later is worse off than one who never learned it.
2. **Lessons are validated, not trusted.** Every drill's own model answer must satisfy its
   own acceptance patterns, and every lab must be completable by its own solution — both
   enforced by tests. Every terminal transcript in **every chapter** is replayed against the
   emulator and must match it character for character. A lesson that cannot be completed is
   a production bug.
3. **Plain language is a build gate.** Sentences over 25 words fail CI, as do words that
   assume the reader already knows the thing being explained.

## License

Proprietary. All rights reserved.
