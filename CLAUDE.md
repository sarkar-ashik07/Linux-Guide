# Linux Guide — working notes

Read this first. It is the shortest path to being useful in this repository.

## What this is

An interactive Linux course for people who have never opened a terminal, built around a
shell emulator that runs in the browser. The product teaches **Linux**, not a distribution.

## The one command that matters

```bash
pnpm verify
```

Typecheck, lint, unit tests, formatting — everything CI runs. It must pass before you stop.

`pnpm verify` does **not** run the browser journeys. Run those separately when you touch
routing, the lesson runner, or either kind of exam:

```bash
pnpm test:e2e
```

## Structure

```
apps/web                Next.js 15 App Router
packages/vsh            the shell emulator — no DOM, no I/O, pure functions
packages/curriculum     course content, its schema, and the gates that validate it
```

Dependencies point one way: `vsh` knows nothing about lessons, `curriculum` knows nothing
about React, `web` knows about both. Nothing imports `web`.

## The learning model

Four levels, and nothing else:

```
Course → Chapter → Lesson → Step
```

Plus one gate that sits across chapters: a **milestone exam**. See below.

A lesson has six steps, in this order, one screen each:

| Step       | What it is                                                     |
| ---------- | -------------------------------------------------------------- |
| `learn`    | The explanation. No exercises on the page.                     |
| `commands` | The commands just met, as a reference table.                   |
| `drill`    | Type-the-command exercises, **one at a time**.                 |
| `lab`      | Goals for the docked terminal, checked against real state.     |
| `quiz`     | Multiple choice, **one at a time**, no reveal on a wrong pick. |
| `recap`    | What was learned, homework, and one way onward.                |

A chapter test is **questions plus a terminal stage**. `ChapterTestInput.lab` is required:
after answering, the learner must complete every goal in a real terminal, and an unmet goal
counts against the score like a wrong answer. Without it the course would grade recall only.

Steps with no content are skipped — a concept lesson with no commands runs `learn → quiz →
recap`. `stepsFor()` decides this; never hard-code six steps.

### Milestone exams

A chapter test asks whether a chapter landed. A **milestone** asks whether any of it is
still there a few hours later, and whether two chapters can be used at once. Chapter 3
carries the first one; it covers Chapters 1–3 and Chapter 4 stays shut until it is passed.

- Authored as an optional `milestone` on a `ChapterInput`, in the chapter's own folder as
  `milestone.ts`. One field and one import — nothing else in the system changes.
- Its path is `<course>/<chapter>/milestone`, derived. `milestone` is a reserved lesson slug.
- **What it covers is derived too**: every chapter since the previous milestone. Insert a
  chapter and the exam widens with nothing to edit.
- **Every item must need more than one chapter.** An item a single chapter could have asked
  belongs in that chapter's test. This is the whole reason the level exists.
- Nothing may be recycled from a covered chapter's test or lessons — a gate enforces both
  the text and the ids. At a 100% bar a repeated question is a free pass.
- Its lab must set `cwd` to somewhere the learner has never been, and hold at least five
  goals that compose. Fifteen items minimum. Both are schema rules.

Both exams render through `ExamRunner`. Do not fork it; the caller supplies the progress
path, the titles and the links, and that is deliberately all the difference there is.

### Progression rules

These are implemented in `packages/curriculum/src/navigation.ts` and tested in
`tests/navigation.test.ts`. Do not reimplement them in a component.

1. The first course is open. Every later course needs the one before it.
2. The first chapter of an open course is open. Later chapters need the previous
   chapter's **test passed**.
3. Lessons unlock **one at a time**, in order.
4. A chapter test opens once every lesson in that chapter is finished.
5. A chapter test needs **every answer right and every terminal goal done**. Unlimited
   retakes, reshuffled each time.
6. Where a chapter carries a **milestone**, the exam opens once that chapter's test is
   passed, and the next chapter needs the exam passed as well. So passing Chapter 3's test
   finishes Chapter 3 and does **not** open Chapter 4.

Locked items stay **visible** with a plain-language reason. Never hide them.

## Non-negotiables

Break these and the product stops working as designed.

1. **The emulator never lies.** If real Linux behaves a certain way, so does `vsh`, or a
   comment explains why not. A learner who has to unlearn something is worse off than one
   who never learned it.
   - **It fails closed, and that is how the rule is enforced.** Every command declares
     `knownFlags`; anything else is refused with the real GNU message. The default is the
     empty list. Unimplemented shell grammar is named and refused, not misparsed. Never
     "accept and ignore" a flag — that is the exact shape of every lie this project has
     shipped: `ls -S` returned unsorted output, `grep -w is` matched "distribution",
     `find -mtime` returned everything, and all three exited 0.
   - Adding a flag to `knownFlags` is a promise to implement it. `tests/honesty.test.ts`
     walks the registry and fails the build if a synopsis documents a flag the command
     would refuse.
2. **No distribution names.** No Ubuntu, Debian, Fedora, Arch or Mint as "the one we use".
   Naming them as examples of what a distribution _is_ is fine. The sandbox hostname is
   `linux-box`; the shell factory is `createLabShell()`.
3. **A wrong answer never reveals the right one.** This was a real bug: one wrong click
   used to paint the correct option green and record the question as passed.
4. **Never trust content — validate it.** Every drill's own model answer must satisfy its
   own acceptance patterns, every lab must be completable by its own solution. Tests
   enforce both.
   - **A solution proves completability, not reachability.** An objective must accept every
     route its own wording allows. "Show your history and find the mistake" once required
     the literal string `pdw`, which nothing on the page ever asked anyone to type: the
     solution passed CI and no learner could finish the lab. If the goal says "any
     directory", check the shape, not one path.
   - **A command must be taught before it is required.** `cat` shipped as a drill answer
     through four lessons while the roadmap put its introduction a chapter later. A gate
     now walks the programme in order and fails the build on this.
5. **Plain language is a build gate, not a preference.** Sentences over 25 words fail the
   build. So do "obviously", "simply", "as you know", "of course".
6. **Anything derivable is never authored.** Lesson numbers come from array position, paths
   from parent slugs. If you find yourself typing an id, stop.
7. **Labs compose; drills enumerate.** A lab that is three unrelated commands in a row is
   testing recall the drills already covered. Make later goals depend on earlier ones.
8. **Help before destruction.** The roadmap teaches `man` in Chapter 5 and `rm` in Chapter 6
   for this reason. Never reorder them. Inside Chapter 6 the same rule applies again: `cp`
   is lesson 1 and `rm` is lesson 3, so the learner owns the only recovery they will get
   before they can destroy anything. Wildcards come after `rm`, not before — a pattern is
   a multiplier, and it should be met once the learner knows what it multiplies.
9. **Never defer an idea the learner could already understand.** A forward reference is only
   allowed to point at a _capability_ they do not need yet — deleting, editing, pipes. It may
   never point at an explanation of something already on their screen. `ls -l` was shown from
   Chapter 1 and promised "a later chapter" five times before Chapter 4 finally read it; that
   is the mistake this rule exists to stop. Reading a thing and changing it can be split
   across chapters — reading `rwx` is Chapter 4, `chmod` is Chapter 9 — but only when the
   reading stands on its own.

## Writing content

**Read [docs/authoring-chapters.md](docs/authoring-chapters.md) before writing a lesson.**
It contains the teaching model, the voice rules with worked examples, the anatomy of each
field, and the checklist. Chapter 1 (`courses/linux-basics/chapter-01-getting-started/`) is
the reference implementation — match its shape and its voice.

Adding a lesson is two steps: create the file, add one import to the chapter's `index.ts`.
A test walks the folder tree and fails the build if a lesson file was never registered.

## Things that will bite you

- **Objective checks receive `output` (stdout) and `errorOutput` (stderr) separately.**
  `command not found` is on stderr. A check written against `output` will never see it.
- **A lab whose solution is meant to fail must set `solutionMayFail: true`**, or CI rejects
  it for writing to stderr.
- **`test` and `milestone` are reserved lesson slugs** — they collide with the exam routes.
  The schema rejects both.
- **Never write a terminal transcript from memory.** Run the command against
  `createLabShell()` and paste what it actually prints. Five shipped transcripts were
  fiction: a `Tab` example claiming two matches where the sandbox has one, an `ls -l` with
  no `total` line or dates, a home directory full of files that do not exist, a `/var/log`
  listing written before `access.log` was added to the fixture, and a `wc` line off by one
  space. Each one teaches a learner something they then have to unlearn.
  - `tests/transcripts.test.ts` now **replays every transcript** in Chapter 6 and fails on
    any difference. Add each new chapter to it as you write it — that is cheap while the
    transcripts are fresh and it is how the rule above stops being aspirational. Widening
    it to Chapters 1–5 needs `ls` column wrapping first; the file says what else.
- **`-i` asks its question and the answer is always no.** A command here runs once and
  ends, so there is nothing to read an answer from — which is what real `rm -i`, `cp -i`
  and `mv -i` do at end of input. The question goes to **stderr**, so any lab using one
  needs `solutionMayFail: true`.
- **A destination ending in `/` must already be a directory.** `mv notes.txt backup/`
  fails when `backup` is missing, where `mv notes.txt backup` quietly renames the file.
  Chapter 6 teaches the slash as a habit, so the emulator has to enforce it or the habit
  would be pointless. Do not "simplify" this away.
- **The interrupt is reported as a command line of `^C`.** That is how a lab can have a goal
  for pressing `Ctrl-C`. A solution array may contain `^C`; the gate hands it to the
  objectives without executing it.
- **Storage is read after mount.** Any component seeding state from progress needs an effect
  to sync when hydration lands, or it renders blank on every return visit. Both the drill
  and quiz cards have one; there is an e2e test guarding it.
- **Exam results are keyed by the exam's own path** — `chapter.test.path` or
  `milestone.path`, never `chapter.path`. Recording against the chapter path writes to a key
  nothing reads, so passing a test unlocks nothing. This shipped once, which is why
  `ExamRunner` takes the path as a prop instead of working one out.
- **Anything asserting on locked/unlocked state must wait for hydration first.** Everything
  renders unlocked for one frame, so `toBeVisible()` can pass on that flash and prove
  nothing — which is how the bug above survived its first regression test. Use
  `waitForHydration()` in the e2e suite.
- **Never delete `apps/web/.next` while the dev server is running**, and do not run
  `pnpm build` against a live dev server — both overwrite its manifests and every page
  starts returning 500. Restarting the dev server is the fix; no code change is needed.
  `pnpm test:e2e` is safe to run alongside `pnpm dev`: it builds into `.next-e2e` via
  `NEXT_DIST_DIR`, precisely so it cannot do this.
- **Never write source files through a shell heredoc that interprets escapes.** A literal
  backslash-b written that way becomes a real backspace byte (0x08) in the file, producing a
  regex that silently never matches — that one cost an hour to find. Use the editing tools,
  or a raw string. To find one: `grep -rlP '[\x00-\x08]' --include=*.ts .`
- **The chapter test shuffles options as well as questions.** Authors write the correct
  option first by habit; without the shuffle every answer would be "a". A content test also
  fails the build if more than half the answers share a position.

## Docs map

| File                               | What it is                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `docs/authoring-chapters.md`       | **How to write a chapter.** Read before authoring.                                                   |
| `docs/curriculum/roadmap.md`       | The programme, in order, **plus what a learner can do after each chapter**. Read before authoring.   |
| `docs/curriculum/sql-from-zero.md` | The SQL track. Same lesson model as Linux.                                                           |
| `docs/curriculum/python/`          | **The Python track. Plan only, nothing built.** Its own lesson model — read its `README.md` first.   |
| `docs/architecture.md`             | How the pieces fit and why.                                                                          |
| `docs/curriculum/resources.md`     | Outside reading. Reference only.                                                                     |
| `docs/personal/`                   | The author's own study journal. **Not a spec.** Do not treat it as requirements, and do not edit it. |
