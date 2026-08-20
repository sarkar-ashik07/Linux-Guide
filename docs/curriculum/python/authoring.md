# Authoring a Python lesson

Read before writing content. Read [teaching-model.md](teaching-model.md) first, and
[authoring-chapters.md](../../authoring-chapters.md) before that — **every voice rule there
applies here unchanged**. This file only covers what is different.

The reference chapter will be
`packages/curriculum/src/courses/python-from-zero/chapter-01-your-first-program/`. Until it
exists, Linux Chapter 1 is the voice reference.

---

## 1. What is different, in one table

| Existing courses                 | This course                                   |
| -------------------------------- | --------------------------------------------- |
| Six fixed steps, empties skipped | An authored array of blocks                   |
| One `hint` per drill             | A hint ladder, 3–4 rungs                      |
| `minutes` is a number            | `minutes` plus a `weight` the gate checks     |
| Drills accept a command string   | Drills accept **behaviour**, not source text  |
| Transcripts pasted from `vsh`    | Transcripts **and traces** generated at build |

---

## 2. Anatomy

```ts
import { definePythonLesson } from '../../../authoring';

export default definePythonLesson({
  slug: 'two-names-one-list',
  title: 'Two names, one list',
  summary: '…', // 50–160 chars. Also the meta description.
  minutes: 14,
  weight: 'heavy',
  objectives: ['…'], // "What you will learn" — 3 plain lines, max 5
  blocks: [/* … */],
});
```

No id, no lesson number, no path. All derived from position, exactly as today.

`weight` is a promise, and the gate holds you to it. A `heavy` lesson must have a `trace` and
at least four exercise blocks. Do not label a lesson `heavy` to justify its length.

---

## 3. The rule that matters most: check behaviour, not text

A Linux drill matches the command typed, because `ls -a` and `ls -A` are genuinely different
commands and there is one right answer.

**Python has no such thing.** These are all correct:

```python
total = 0
for n in numbers:
    total = total + n
```

```python
total = sum(numbers)
```

```python
total = 0
for n in numbers: total += n
```

A drill that matches source text accepts one and rejects two. So drills run the code and
check what happened:

```ts
{
  kind: 'drill',
  prompt: 'Add up every number in `prices` and put the answer in `total`.',
  starter: 'prices = [4, 9, 2]\n',
  check: ({ globals, error }) => !error && globals.total === 15,
  hints: [ /* the ladder */ ],
  explain: 'Any route here is fine. A loop and `sum()` are both right answers.',
}
```

`starter` gives the learner the data so the drill tests one idea. Making them retype the
list tests typing.

**The exception, and it is narrow.** Some lessons are genuinely about form — "write this as
a comprehension", "use a `with` block". Those may inspect source, through one documented
helper, exactly as `sql-checks.ts` carries one form-based helper at the bottom of the file.
If more than one drill per chapter needs it, the chapter is being written wrong.

---

## 4. Writing a hint ladder

Four rungs, and none of them is the answer. Section 4 of
[teaching-model.md](teaching-model.md) has the shape. In practice:

- **Rung 1 names the category.** "This needs a loop." Not which loop.
- **Rung 2 narrows.** "You want to look at every item, so a `for` loop."
- **Rung 3 gives the tool.** "`for price in prices:` — now what goes inside?"
- **Rung 4 gives the shape with a hole.** "You need a name that starts at 0 before the loop."

Write rung 4 first, then work backwards. Writing forwards produces four rungs that all say
the same thing at different volumes.

**Never let the last rung contain the answer.** A gate checks this by running the drill's own
accepted solution against the last hint's text. Getting stuck is a real outcome, and the app
must be able to say "reveal the solution" and record the drill as unsolved.

---

## 5. Code in lessons

### Never write output from memory

The transcript rule from `CLAUDE.md`, and it binds harder here. Every `example`, `predict`,
`fix` and `trace` block carries output produced by **running the code**. The build regenerates
all of it and fails on any difference.

That covers a trap specific to Python: `0.1 + 0.2` prints `0.30000000000000004`, and an
author writing from memory writes `0.3`. Chapter 1 lesson 4 depends on that exact digit
sequence being right.

### Snippets are short and complete

- Under 12 lines. A longer one is teaching two things.
- It must run on its own. A snippet referring to a variable defined three blocks earlier
  fails the syntax gate and confuses the reader.
- Use `snake_case`, four spaces, and names a beginner can read. `total`, not `t`. `price`,
  not `p`.

### Never show syntax before its lesson

The most important gate in the course. It walks the programme in order and fails the build
when any block uses syntax no earlier lesson introduced.

This is what stops the failure `CLAUDE.md` names, where `cat` shipped as a drill answer four
lessons before it was taught. In Python it is easier to do by accident, because idiomatic
code is dense. Writing a Chapter 4 example, an f-string feels free — it is, since Chapter 3
taught it. A list comprehension does not, and Chapter 13 is a long way off.

**When the gate fires, rewrite the snippet.** Do not move the lesson.

### Boilerplate is earned, not shown

Rule 2 from the [README](README.md). Until its lesson:

| Not before     | Thing                       |
| -------------- | --------------------------- |
| Ch 8 lesson 1  | `def`                       |
| Ch 11 lesson 3 | `if __name__ == "__main__"` |
| Ch 12 lesson 2 | `self`, `class`             |
| Ch 13 lesson 1 | Comprehensions              |
| Ch 16 lesson 4 | Any `@decorator`            |
| Ch 17 lesson 1 | Type hints                  |

The dataclass in Chapter 12 lesson 6 is the single allowed exception, and it is allowed
because it is explicitly flagged on screen as a forward reference to Chapter 16.

---

## 5a. How to teach one idea

**The most important section in this file.** Chapter 1 was written once without it and
had to be rewritten.

The failure is easy to make and hard to see in review: you write the sentence a teacher
would put on the board **after** the lesson, and ship it as the lesson. It reads well. It
is accurate. It is short. And it teaches nothing, because a conclusion is the part the
learner is supposed to arrive at, not the part they are handed.

Real examples from the first draft of Chapter 1:

> **Don't:** The quotes tell Python that the bit inside is text to be shown, not an
> instruction to be carried out.

Accurate, and useless. Why does Python need telling? What does it do without them? The
mechanism is simple, teachable, and was thrown away.

> **Don't:** `//` answers how many whole times it goes in. `%` answers what is left over.

Two definitions and no mechanism, for one of the harder ideas in the chapter.

### The shape every new idea gets

1. **A problem they feel.** Show the thing going wrong, or the tedium, _before_ the
   solution exists. An answer to a question nobody asked is a fact to memorise.
2. **An anchor.** Something they already have. A shopping list, a recipe, splitting a
   bill. Reach for their life, not for computing.
3. **The mechanism.** What Python actually _does_, step by step. Not the conclusion —
   the reason the conclusion is true. This is the part that gets skipped, and it is the
   part that makes the idea reusable.
4. **A contrast.** With and without, side by side, both run. An idea has no edges until
   the learner sees what it is not. `print(hello)` beside `print("hello")` teaches more
   than either alone.
5. **The name, last.** They now have the thing; give it its label so it can be talked
   about.
6. **Reps.** Several, varied, and at least one where the learner has to _choose_ which
   tool applies rather than being told.

### What this costs

About three times the words per idea, and roughly twice the exercises. That is the
correct price. A chapter that covers less and is understood beats one that covers the
syllabus and is not.

If a lesson feels long, split it. Never compress by deleting steps 1, 3 or 4 — those are
the teaching. Steps 2 and 5 are cheap. Step 6 is the evidence.

### The test

Read a `read` block and ask: **could a learner have written this sentence themselves,
from what came before?** If yes, it is a fair summary. If no, and nothing on the page
builds to it, it is an assertion and the idea has not been taught.

---

## 6. The voice, and the beginner standard

Everything in [authoring-chapters.md](../../authoring-chapters.md) section 2 holds: sentences
under 25 words, no `obviously`, `simply`, `as you know`, `of course`. Those fail the build.

Four additions for this course.

### Name the thing after you show it

> **Don't:** A variable is a named reference to a value in memory.
> **Do:** Type `age = 12`. Now the name `age` points at the number 12. That name is called a
> **variable**.

### Never explain code with more code

If a sentence explaining a snippet contains a second snippet, the first one was too big.

### Say what will go wrong before it does

> **Do:** `input()` always gives you text, even when the person types a number. Add 1 to it
> and Python stops with a `TypeError`. You will see that error in a moment, on purpose.

The learner hits it anyway. Predicting it turns panic into recognition.

### Write to someone who has never programmed, not to a child

The standard is that a total beginner follows every screen. That means short sentences,
concrete examples and no assumed vocabulary. **It does not mean a cute tone.** No mascots, no
"don't worry!", no exclamation marks. Adults learning something hard want to be treated as
capable. Reassurance belongs in a `note` block, said once, plainly.

> **Don't:** Don't panic! Errors are your friend! 🎉
> **Do:** An error is not a failure. It is Python telling you where it stopped and why.
> Every programmer reads these all day.

---

## 7. Checklist

Before opening a pull request with a lesson:

- [ ] `pnpm verify` passes.
- [ ] The lesson teaches **one** thing, and the title says what it is.
- [ ] `weight` matches the block list, and `minutes` is honest.
- [ ] Every `predict` comes before the `example` showing the same behaviour.
- [ ] Every snippet runs, and every output was generated, not typed.
- [ ] Every trace was generated and is under 60 rows.
- [ ] Every `fix` block carries a real traceback.
- [ ] No syntax appears before the lesson that teaches it.
- [ ] Every drill checks behaviour, not source text — or is the documented exception.
- [ ] Every hint ladder has 3–4 rungs and the last one is not the answer.
- [ ] No more than three non-interactive blocks in a row.
- [ ] The recap names one thing to do on the learner's own machine.
- [ ] The lesson file is imported in the chapter's `index.ts`.
