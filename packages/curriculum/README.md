# @linuxguide/curriculum

Lesson content, its schema, and the tests that prove every lesson is completable.

## Content is data, not components

A lesson is a typed object. The app decides how it looks; this package decides what it _is_.

Prose is authored as typed blocks rather than markup, for two reasons:

- **Translation.** Strings stay extractable. Prose embedded in JSX is not.
- **Safety.** The renderer can never receive arbitrary HTML from content.

Inline emphasis uses two conventions that survive translation: `` `code` `` and `**bold**`.
Nothing else is interpreted.

## Anatomy of a lesson

```
body            typed prose blocks — paragraph, list, table, terminal, note, warning
commands        the reference table shown beside the prose
drills          type-the-command exercises, validated by regex
terminal        a sandbox task with objectives checked against real filesystem state
quiz            multiple choice, for the concepts a command cannot test
realMachineLab  what to go and do on your own machine — every lesson has one
seo             metadata; search is the growth channel, so it is required, not optional
```

## Drills

```ts
{
  id: 'list-hidden',
  prompt: 'List everything in the current directory, including hidden files.',
  answer: 'ls -a',
  accept: ['^ls\\s+-a$', '^ls\\s+--all$'],
  reject: ['ls', 'ls -l', 'ls -A', 'la'],
  explain: 'Without -a you cannot see .bashrc, .ssh or any other dotfile…',
}
```

Matching is **case-sensitive**, because Linux is. `ls -a` and `ls -A` are different commands,
and a drill that accepted either would teach something the learner has to unlearn.

`reject` is mandatory. Without a negative case, an over-broad pattern passes every other
test — this is how `ls -A` slipped through the first time.

## Objectives assert on state, not on typing

```ts
{
  id: 'make-executable',
  text: 'Make deploy.sh executable by its owner',
  check: ({ shell }) => isExecutableAt(shell, '/home/ash/lab/deploy.sh'),
}
```

Matching a command string teaches copying. Matching an outcome teaches Linux, and lets a
learner reach the goal by a route the author never considered. Reach for `commandMatches`
only when the _idiom itself_ is the point.

Helpers in `src/checks.ts` swallow filesystem errors and return false, so checks need no
defensive `try`/`catch`.

## What CI enforces

Every lesson, on every commit:

- Matches the Zod schema, including SEO description length and quiz answer bounds.
- **Every drill's own model answer satisfies its own acceptance patterns.** A drill whose
  stated answer would be marked wrong is a production incident.
- Every stated `reject` input is genuinely rejected.
- Every acceptance pattern is anchored — an unanchored pattern would accept
  `rm -rf / ; ls -a` for an `ls -a` drill.
- **Every terminal task is completable**: its own solution is executed against a fresh
  sandbox and must satisfy all objectives, with nothing written to stderr.
- No objective is already satisfied by an untouched sandbox.
- Prerequisites resolve to real lessons and never point forward.
- Completing lessons in order unlocks the entire curriculum, with no dead ends.

## Adding a lesson

1. Create `src/lessons/<phase-slug>/<NNN>-<slug>.ts` exporting `lesson: Lesson`.
2. Import it in `src/registry.ts`, in curriculum order.
3. Run `pnpm test`. The suite will tell you precisely what is wrong.

Ids are `PP-NNN` with gaps of ten, so a lesson can be inserted later without renumbering.
Ids and slugs are permanent — slugs are public URLs.
