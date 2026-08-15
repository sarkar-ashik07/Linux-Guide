# Authoring chapters

How to write a chapter that matches the standard set by Chapter 1. Read this before
writing content. When something here disagrees with a lesson you are copying from, this
document wins.

The reference implementation is
`packages/curriculum/src/courses/linux-basics/chapter-01-getting-started/`. Read all five
lessons and the test before starting; the voice is easier to absorb than to describe.

---

## 1. The teaching model

You are teaching someone who has never typed a command and is slightly afraid of the
terminal. Every decision follows from that.

| Rule                                                | Why                                                           |
| --------------------------------------------------- | ------------------------------------------------------------- |
| A lesson teaches **one** thing in 5–8 minutes       | If you cannot name the one thing, it is two lessons.          |
| A chapter is 4–5 lessons plus a test                | Small enough to finish in one or two sittings.                |
| Every new word is defined the first time it appears | The learner cannot look it up; they do not know the word yet. |
| Nothing destructive before it can be recovered from | Confidence first, power later.                                |
| Every lesson ends on the learner's real machine     | The sandbox is a rehearsal, not the performance.              |

**Order chapters by dependency, not by difficulty.** You cannot read a file before you can
find it, so moving around comes before reading. Put "getting help yourself" early — the
sooner someone can read a `man` page, the sooner they stop needing this app.

---

## 2. The voice

This is the part most likely to drift. It is also enforced: sentences over **25 words**
fail the build, as do `obviously`, `simply`, `as you know`, `of course`.

### Rules

- Short sentences. Most should be under fifteen words.
- One idea per paragraph.
- No metaphors, and no jokes that carry meaning. A joke that decorates is fine; a joke the
  reader must decode to understand the point is not.
- Write "you". Say "type this".
- Never imply the reader should already know something.
- Prefer the concrete: "the folder you are standing in", not "the current working context".

### Before and after

> **Don't:** Stop being afraid of the terminal.
> **Do:** The terminal is a window where you type commands. This chapter shows you how to
> open it and use it.

> **Don't:** Before anything else: what is that blinking line actually asking you?
> **Do:** Before the blinking cursor, the shell prints some text. That text is called the
> **prompt**. It answers three questions before you ask them.

> **Don't:** Roughly half of Linux privilege escalation lives here.
> **Do:** Most break-ins on Linux use a mistake in this chapter. That is why it goes deep.

Long sentences are usually two sentences wearing a coat. Split at the "and", or at the
comma before "which".

### What the length gate does not check

Terminal transcript blocks are exempt — they are output, not prose. Everything else in a
lesson is checked, including table cells, drill explanations and recap points.

---

## 3. Anatomy of a lesson

One file, one default export, `defineLesson({...})`. No id, no lesson number, no
prerequisite list — all derived from where the file sits in its chapter's array.

```ts
import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

export default defineLesson({
  slug: 'reading-the-prompt',
  title: 'Reading the prompt',
  summary: '…',      // 50–160 chars. Doubles as the meta description.
  minutes: 7,
  objectives: ['…'], // "What you will learn" — 3 plain lines, max 5
  read: [...],       // Step 1: typed prose blocks
  commands: [...],   // Step 2: the reference table
  drills: [...],     // Step 3
  lab: {...},        // Step 4 — optional
  quiz: [...],       // Step 5
  recap: {...},      // Step 6
});
```

### `summary`

One sentence, 50–160 characters. It appears in the lesson list **and** becomes the search
meta description, so write it once and well. Do not write a separate `seo` block unless the
lesson genuinely deserves different wording.

### `read`

Typed blocks, not markup: `paragraph`, `heading`, `list`, `note`, `warning`, `terminal`,
`table`. Inline you may use `` `code` `` and `**bold**`. Nothing else is interpreted.

Use `warning` for things that lose data or cannot be undone. Use `note` for reassurance and
asides. Do not use `warning` for emphasis — it stops meaning anything.

Show output in a `terminal` block whenever the learner will see output. They need to know
what success looks like before they type.

**Never write a transcript from memory.** Run the command against `createLabShell()` and
paste what it actually prints, `total` lines and all. Three transcripts shipped as fiction:
a `Tab` example claiming two matches in a directory that has one, an `ls -l` missing its
`total` line and its dates, and a home directory listing full of files that do not exist.
A learner types the same command beside the lesson and sees something else — which is the
one thing the emulator exists to prevent.

### `commands`

Every command the lesson introduces, with a one-line description. If this array is
non-empty, the lesson **must** drill at least one of them — the schema enforces it.

### `drills`

```ts
{
  id: 'list-hidden',
  prompt: 'List everything here, including hidden files.',
  answer: 'ls -a',
  accept: ['^ls -a$'],
  reject: ['ls', 'ls -l', 'ls -A', 'la'],
  hint: 'Same command, plus one option. The option is a dash and a letter.',
  explain: 'Without `-a` you cannot see `.bashrc` or any other dotfile.',
}
```

- Matching is **case-sensitive**, because Linux is. `ls -a` and `ls -A` are different
  commands, and a drill accepting either teaches something to be unlearned.
- Every pattern must be anchored `^…$`. Unanchored, an `ls -a` drill would accept
  `rm -rf / ; ls -a`.
- `reject` is mandatory and must contain at least one entry. Without a negative case an
  over-broad pattern passes every other test.
- `explain` is shown **after** a correct answer. Use it to say why the command matters, not
  to restate what it does.

### `lab`

The goals for the docked terminal. The terminal itself is rendered by the lesson runner, not
by the lab.

```ts
lab: {
  brief: '…',
  objectives: [
    {
      id: 'make-executable',
      text: 'Make deploy.sh executable by its owner',
      check: ({ shell }) => isExecutableAt(shell, '/home/ash/lab/deploy.sh'),
    },
  ],
  solution: ['chmod u+x /home/ash/lab/deploy.sh'],
}
```

- **A lab must compose, not enumerate.** A flat list of independent commands — "run A, run
  B, run C" — tests recall, which the drills already did. A good lab makes the learner reach
  a place, then act from there, so later goals depend on earlier ones. Compare the two:

  ```ts
  // Weak: three unrelated commands in a row.
  solution: ['ls /var', 'cat /var/log/auth.log', 'ls /tmp'],

  // Strong: arriving is part of the task, and the path is relative because of it.
  solution: ['cd /var/log', 'ls -l', 'cat auth.log'],
  ```

- **Assert on state, not on typing.** Matching a command string teaches copying; matching an
  outcome teaches Linux and lets a learner arrive by a route you did not imagine. Reach for
  `commandMatches` only when the idiom itself is the point.
- **An objective must accept every route its own wording allows.** The solution proves the
  lab is completable; it says nothing about whether it is _reachable_. "Show your history
  and find the mistake in it" once required the literal string `pdw` — a typo the solution
  contained and the page never mentioned. CI was green and no learner could finish. If the
  goal says "a directory inside your home", match the shape (`^ls ~/\S+$`), not one path;
  if it says "read the file", check the output, not the command.
- The `check` receives `{ line, output, errorOutput, shell }`. `output` is stdout;
  `errorOutput` is stderr. **`command not found` and `Permission denied` are on stderr** —
  use `errorContains`, not `outputContains`.
- `solution` is run by CI against a fresh sandbox and must satisfy every objective. It is
  never shown to the learner.
- If a solution command is _meant_ to fail — a lesson about error messages — set
  `solutionMayFail: true`, or CI rejects it for writing to stderr.
- No objective may already be satisfied by an untouched sandbox.

### `quiz`

For the concepts a command cannot test. 2–4 options, all distinct.

Vary which option is correct. A content test fails the build when more than half the correct
answers in a chapter sit in the same position.

### `recap`

```ts
recap: {
  points: ['…', '…'],  // at least two
  homework: '…',       // 40+ characters, a real instruction
}
```

`points` are what the learner can now do, one line each, in the same plain voice.
`homework` is a specific task for their own machine — "run `pwd` and check it matches the
`~` in your prompt", not "try it yourself".

---

## 4. The chapter test

`test.ts`, exporting a `ChapterTestInput`. This is the gate that opens the next chapter, and
it needs **every answer right**.

### Rules

- At least five items, and at least as many items as the chapter has lessons.
- At least one `command` item. Recognising an answer and producing one are different skills,
  and only the second is the point of the course.
- **Never copy a question from a lesson.** A test built from questions already answered
  measures memory of this app, not knowledge of Linux — and with a 100% bar, a recycled
  question is a free pass. A test enforces this by comparing prompt text.
- Ask the same _ideas_ a different way. The lesson drilled `whoami` by name; the test shows
  a prompt and asks what it says.
- Because the bar is 100%, keep every item inside what the chapter actually taught. A trick
  question plus a perfect-score requirement is a wall, not a gate.

Item shapes are the same `Drill` and `QuizQuestion` types as in a lesson, tagged with
`kind: 'command'` or `kind: 'quiz'`.

### Every test has a terminal stage

`ChapterTestInput.lab` is **required**. After the questions, the learner is dropped into a
terminal and must complete every goal before the test can be submitted; an unmet goal counts
against the score exactly like a wrong answer.

This is not decoration. Without it a learner can pass every chapter in the course having
answered questions and never once successfully run a command — which is the difference
between a course that teaches knowing and one that teaches doing.

Test-lab goals are stated without method. The lesson labs say what to do and roughly how;
here you say only what must be true when they are finished.

---

## 5. The milestone exam

Rare. Most chapters do not have one. A milestone sits after a run of chapters and gates the
next one, so adding it is a decision about the programme, not about a chapter.

Written as `milestone.ts` beside `test.ts`, exporting a `MilestoneInput`, and added as one
`milestone:` field in the chapter's `index.ts`. Its path and the chapters it covers are both
derived — insert a chapter and the exam widens to include it with nothing to edit.

### What makes it different from a chapter test

A chapter test asks whether a chapter landed. A milestone asks whether any of it is still
there a few hours later, and whether two chapters can be used **at once**. That is the whole
design rule:

> **Every item must need more than one chapter to answer.** If a single chapter could have
> asked it, it belongs in that chapter's test.

Worked examples from the Chapters 1–3 exam:

| Item                                                          | Needs                                       |
| ------------------------------------------------------------- | ------------------------------------------- |
| The prompt reads `root@web-01:/var/log#` — what is true?      | Chapter 1's prompt, Chapter 3's directories |
| You are in `/var/log` and run `cd ../tmp`. Where do you land? | Chapter 2's `..`, Chapter 3's `/var` vs `/` |
| You type a password by mistake, then run `clear`. Is it gone? | Chapter 1's `history`, Chapter 3's dotfiles |
| Which message is about the command rather than a file?        | An error message from each of the three     |

### Rules the schema and gates enforce

- At least **fifteen** items, and at least five per chapter covered.
- At least **five** lab goals, and `lab.cwd` must be set to somewhere the learner has never
  been. A milestone lab that opens at home is a chapter-test lab with more goals.
- **Nothing recycled** from a covered chapter's lessons or test — question text _and_ item
  ids are both checked. At a 100% bar a repeated question is a free pass.
- The same plain-language limits as a lesson, including on `intro` and on goal text.

### The terminal stage

One investigation, not a list of errands. The Chapters 1–3 exam drops the learner into
`/usr/share/doc` — a directory nothing has ever mentioned, which is also empty — so "where
am I" is a real question. From there: identify yourself, reach `/etc`, read the hostname
**from inside it** with a relative path, read the auth log, and name the attacker.

Note the last one. Chapter 3's lesson discusses `203.0.113.44`; the exam asks for the
_second_ address in the same log. A goal that can be answered from memory of the lesson is
not testing anything.

---

## 6. Wiring it up

```
courses/linux-basics/
  course.ts                              ← one import + one array entry per chapter
  chapter-02-finding-your-way/
    index.ts                             ← one import + one array entry per lesson
    01-the-filesystem-is-a-tree.ts
    02-looking-around-with-ls.ts
    …
    test.ts
    milestone.ts                         ← only where a run of chapters ends
```

1. Create the folder `chapter-NN-<slug>/`.
2. Write the lessons as `NN-<slug>.ts`. **The file's number prefix sets the order and the
   slug must match the file name** — a test asserts both.
3. Write `test.ts`.
4. Write `index.ts` with `defineChapter({...})`, importing the lessons in order.
5. Add one import and one array entry to `course.ts`.
6. Run `pnpm verify`.

Numbering comes from array position, so inserting a lesson in the middle renumbers
everything after it automatically. Slugs are permanent — they are public URLs _and_ the keys
progress is stored under, so renaming one orphans that lesson's saved progress.

---

## 7. Before you call it done

Run `pnpm verify`. It checks most of this. Then check the rest by hand:

- [ ] Every lesson teaches one thing, and you can say what it is in a sentence.
- [ ] At least one lab per chapter composes several ideas rather than listing commands.
- [ ] Every terminal transcript was pasted from a real `createLabShell()` run.
- [ ] Every lab goal can be reached by any route its own wording allows.
- [ ] The chapter test's terminal goals cannot be met by luck or by one command.
- [ ] A total beginner could follow it without looking anything up.
- [ ] Every new word is defined where it first appears.
- [ ] The chapter test asks fresh questions, not lesson questions reworded.
- [ ] Correct answers are spread across positions, not clustered on `a`.
- [ ] Every `homework` is a specific instruction, not "have a go".
- [ ] Nothing names a distribution as the one this course uses.
- [ ] Nothing destructive appears before the learner has been taught how to recover.

What `pnpm verify` already guarantees, so you need not check by hand: schema shape, sentence
length, banned words, drill answers passing their own patterns, rejects genuinely rejecting,
anchored patterns, labs completable by their own solutions, objectives not pre-satisfied,
test items not copied from lessons, answer positions not clustered, every command being
introduced before it is required, milestone coverage and freshness, and every lesson file on
disk being registered.
