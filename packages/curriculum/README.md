# @linuxguide/curriculum

The programme, its shape, its progression rules, and the gates that prove every lesson can
actually be completed.

**Writing content? Read [docs/authoring-chapters.md](../../docs/authoring-chapters.md)
first.** This file describes the model; that one describes how to write for it.

## Content is data, not components

A lesson is a typed object. The app decides how it looks; this package decides what it _is_.

Prose is authored as typed blocks rather than markup, for two reasons:

- **Translation.** Strings stay extractable. Prose embedded in JSX is not.
- **Safety.** The renderer can never receive arbitrary HTML from content.

Inline emphasis uses two conventions that survive translation: `` `code` `` and `**bold**`.
Nothing else is interpreted.

## Authored versus resolved

The model separates what an author _writes_ from what the app _reads_.

```
LessonInput   what you type into a file      slug, title, prose, drills, quiz
    │
    ▼  resolve.ts
Lesson        what the app consumes          + path, number, courseSlug, chapterSlug, seo
```

**Anything derivable is never authored.** Lesson order comes from array position, not a
number field. Identity comes from the slug path, not a hand-assigned id. Adding a lesson in
the middle of a chapter renumbers everything after it automatically, because nothing was
numbered.

`ContentPath` — `linux-basics/getting-started/reading-the-prompt` — is the URL _and_ the key
progress is stored under, so there is exactly one name for a thing across the whole system.
The cost is that renaming a published slug orphans that item's saved progress, which is why
slugs are documented as permanent.

## Anatomy of a lesson

```
slug        URL segment, unique in its chapter, permanent
title
summary     one sentence, 50–160 chars — doubles as the meta description
minutes
objectives  "What you will learn", 3 plain lines
read        step 1 — typed prose blocks
commands    step 2 — the reference table
drills      step 3 — type-the-command exercises, validated by regex
lab         step 4 — optional; objectives checked against real filesystem state
quiz        step 5 — multiple choice
recap       step 6 — what was learned, plus homework for a real machine
```

`stepsFor(lesson)` returns only the steps a lesson actually has, so a concept lesson with no
commands runs `learn → quiz → recap`.

## Progression

`navigation.ts` owns the whole progression as pure functions over a `ProgressLookup`. The
web app supplies the lookup; the rules live here and are tested without a browser.

1. The first course of a track is open. Every later course on that track needs the one
   before it. See [Tracks](#tracks).
2. The first chapter of an open course is open. Later chapters need the previous chapter's
   test passed.
3. Lessons unlock one at a time, in order.
4. A chapter test opens once every lesson in that chapter is finished.
5. A chapter is finished when its test is passed — every answer correct, and every terminal
   goal met.
6. Where a chapter carries a **milestone exam**, it opens once that chapter's test is
   passed, and the next chapter needs it passed too. Finishing Chapter 3 therefore finishes
   Chapter 3 and does not open Chapter 4.

`buildOutline()` returns the whole tree with a `Status` per node — `locked`, `available`,
`in-progress` or `complete` — plus a plain-language `lockedReason`. Four states, not two: a
half-finished lesson must not look identical to an untouched one.

### Tracks

A course may declare a `track`. `requires` is then derived from the previous course **in the
same track**, so a subject that does not build on Linux does not wait behind it. A course
with no track joins the default line and behaves exactly as it did before tracks existed —
which is every course authored so far.

The programme is still linear, it is just linear per track. That keeps the reason the rule
exists intact: no cycles, no unreachable branches, and never four possible next things.
`Course.number` counts within the track for the same reason — a course that requires nothing
is the first course of something.

`buildOutline()` resolves `requires` by slug rather than reaching for the previous array
entry, so the two tracks may be interleaved in any order. `findNextUp()` walks the array and
returns the first available thing, skipping a locked course instead of stopping at it.

## Drills assert on the answer; objectives assert on state

```ts
// A drill checks what was typed.
{ answer: 'ls -a', accept: ['^ls -a$'], reject: ['ls', 'ls -A'] }

// An objective checks what happened.
{ check: ({ shell }) => isExecutableAt(shell, '/home/ash/lab/deploy.sh') }
```

Matching a command string teaches copying. Matching an outcome teaches Linux, and lets a
learner reach the goal by a route the author never considered.

Checks receive `{ line, output, errorOutput, shell }`. **`output` is stdout and
`errorOutput` is stderr** — `command not found` is on stderr, so a check written against
`output` will never see it. Helpers in `src/checks.ts` swallow filesystem errors and return
false, so checks need no defensive `try`/`catch`.

### A lab does not have to be a shell

`Objective`, `Lab` and every input type above them are generic over the lab context, with
`ObjectiveContext` as the default:

```ts
interface Objective<C = ObjectiveContext> {
  check: (context: C) => boolean;
}
interface Lab<C = ObjectiveContext> {
  objectives: Objective<C>[];
  solution: string[];
}
```

The default is the whole point: `Lab` still means what it always meant, so nine authored
chapters compile untouched. A discriminated union would have broken `({ shell }) => …`
everywhere for no gain.

`SqlObjectiveContext` is the second context, and it is declared **here**, in `types.ts`,
against a structural `QueryEngine` interface:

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

This package never imports the SQL engine. Same argument as `ProgressLookup`: the curriculum
states what it needs, the engine satisfies it, the two build in either order, and a test can
pass a fake. `check` is **synchronous** and must stay that way — loading a wasm engine is
asynchronous, and that belongs at bootstrap, not inside an objective.

`src/sql-checks.ts` is the sibling of `checks.ts` and obeys the same rule: assert on the
rows, the row count, the error, or the state of a table, never on the query text.
`equivalentTo(context, reference)` runs a reference query against the learner's own database
and compares the answers, so a join, a subquery and a CTE that agree are all accepted. There
is one form-based helper, `usesKeyword`, for the single case where the goal really is the
shape — "write it as a CTE" — and it strips string literals first so a company called "Join
Ventures" is not a join.

A SQL lesson is authored with `defineSqlLesson` and validated by `sqlLessonSchema`, which
applies every editorial rule the shell schema applies. `sqlLabSchema` is strict and rejects
`cwd`, because a database has no working directory.

## What CI enforces

On every commit, for the whole programme:

- Matches the Zod schema, including summary length, quiz answer bounds, and the reserved
  slugs `test` and `milestone`.
- **Every command is introduced before it is required.** `cat` once shipped as a drill
  answer through four lessons of Chapter 3 while its introduction sat in Chapter 4. The gate
  walks the programme in order and only flags real commands, so a deliberate typo like
  `pdw` is left alone.
- **Every drill's own model answer satisfies its own acceptance patterns.** A drill whose
  stated answer would be marked wrong is a production incident.
- Every stated `reject` input is genuinely rejected.
- Every acceptance pattern is anchored — unanchored, `^ls -a$` would accept
  `rm -rf / ; ls -a`.
- **Every lab is completable**: its own solution runs against a fresh sandbox and satisfies
  all objectives, writing nothing to stderr unless it declares `solutionMayFail`.
- No objective is already satisfied by an untouched sandbox.
- **No chapter test item is copied from a lesson.** With a 100% pass mark a recycled
  question is a free pass.
- Correct answers are not clustered in one position.
- **Plain language**: no sentence over 25 words, no words that assume prior knowledge.
- Every lesson file on disk is registered in its chapter.
- Following `findNextUp` from empty progress reaches the end without stalling.

## Adding a lesson

1. Create `src/courses/<course>/chapter-NN-<slug>/NN-<lesson-slug>.ts` with a default
   `defineLesson({...})` export. The file's number sets the order; its name must match the
   slug inside.
2. Add one import and one array entry to that chapter's `index.ts`.
3. Run `pnpm test`. The suite will name precisely what is wrong.
