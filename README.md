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

Progress is measured by **verified competence**, never by pages viewed: a lesson completes
only when its drills, quiz and terminal objectives all pass, and passed drills return on a
spaced schedule so nothing is learned once and forgotten.

## Status

| Package                            | State                                                            |
| ---------------------------------- | ---------------------------------------------------------------- |
| `@linuxguide/vsh` — shell emulator | **Complete.** 53 commands, 118 tests.                            |
| `@linuxguide/curriculum` — lessons | **Phase 0 authored** (4 lessons). Schema, validation, 157 tests. |
| `@linuxguide/web` — Next.js app    | **Working end to end.** 22 unit tests, 7 Playwright journeys.    |

**297 unit tests** pass across the workspace (118 + 157 + 22), plus **7 Playwright journeys**
against a production build. Typecheck, lint and formatting are clean. Run `pnpm verify` and
`pnpm test:e2e` to reproduce.

Remaining before launch: authoring Phases 1–5 (the emulator already supports every command
they need), accounts and sync, and analytics to find where learners stall.

The curriculum blueprint — the full 11-phase syllabus the lessons are authored from — lives
in [docs/curriculum/roadmap.md](docs/curriculum/roadmap.md).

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
    ├── architecture.md       how the pieces fit, and why
    └── curriculum/           the syllabus the lessons are written from
```

## The emulator

`@linuxguide/vsh` is the core of the product. It is a deterministic POSIX-shell emulator
with an in-memory filesystem, and it deliberately knows nothing about React, the DOM, or
the network:

```ts
import { createMintShell, stripAnsi } from '@linuxguide/vsh';

const shell = createMintShell();
shell.execute('cd /var/log');
const { stdout } = shell.execute('grep -c "Failed password" auth.log');

stripAnsi(stdout); // "7\n"
```

Because a command is a pure function from `(args, filesystem, session)` to
`(stdout, stderr, exitCode)`, a lesson can assert on **real behaviour** in a unit test
rather than on a screenshot. That property is what keeps the curriculum honest as it grows.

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
   own acceptance patterns, enforced by a test. A lesson that cannot be completed is a
   production bug.

## License

Proprietary. All rights reserved.
