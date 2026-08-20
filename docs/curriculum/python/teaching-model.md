# The teaching model

Read this before [roadmap.md](roadmap.md). The programme only makes sense once the lesson
shape does.

---

## 1. Why the six-step lesson fails here

The existing model is `learn → commands → drill → lab → quiz → recap`, one screen each,
skipping empty steps. It is a good model. It fits Linux and SQL because those two subjects
share a shape Python does not have.

**A shell command is atomic.** `ls` works on its own, on day one, with nothing learned
before it. **A SQL statement is atomic too** — `SELECT * FROM customers` is a complete,
useful thing that depends on no earlier query.

Python has almost no atomic units. A function needs parameters, which need values, which
need types, which need expressions. By Chapter 8 a single line of code can hold six concepts
from six chapters. The subject is a tower, not a toolbox.

Four consequences follow, and each one breaks a step:

| What Python needs                            | What the six-step model does                   |
| -------------------------------------------- | ---------------------------------------------- |
| Wildly different practice-to-prose ratios    | Fixes the ratio at one drill step and one lab  |
| Execution shown as it happens, not after     | Has no way to show state changing line by line |
| Broken code as first-class teaching material | Has only "type the right answer"               |
| Escalating help on hard ideas                | Gives one `hint` string per drill              |

A lesson on `print()` needs two minutes of prose and ten small exercises. A lesson on
mutable references needs six minutes of prose, a traced example, and three exercises that
each take five minutes. Forcing both through the same six screens makes the first one padded
and the second one rushed.

**So the lesson stops being a fixed sequence and becomes an ordered list of blocks.**

---

## 2. The block model

A Python lesson is `blocks: Block[]`. The author chooses which blocks, in which order, and
how many. There is no required block and no fixed count.

```ts
export type PythonBlock =
  | ReadBlock // explanation
  | ExampleBlock // worked code, annotated, with real output
  | PredictBlock // "what will this print?" — asked before it runs
  | TraceBlock // execution shown line by line, with variable state
  | ReferenceBlock // the syntax table
  | DrillBlock // write a small piece of code
  | FixBlock // broken code plus its real traceback — repair it
  | LabBlock // free-form goals in the console
  | QuizBlock // multiple choice
  | CheckpointBlock // spaced retrieval from earlier chapters
  | RecapBlock; // what was learned, homework, one way onward
```

Each block is one screen, exactly as a step is today. The runner walks the array. Everything
the current runner does — progress, gating, the "Next" label, blocked hints — works
unchanged, because it already walks an array of screens and asks each one whether it is
complete.

`stepsFor()` is replaced by nothing. The author's array **is** the answer, so the derived
step list stops being derived. That is the one place this course spends complexity, and it
buys the pacing the subject needs.

### The rule that keeps it honest

Freedom to choose blocks is freedom to write a lesson with no practice in it. So the schema
enforces a floor:

- Every lesson has at least one `read` and one `recap`.
- Every lesson that introduces runnable syntax has **at least one block the learner must
  produce code in** — `drill`, `fix` or `lab`. Reading and choosing are not producing.
- A lesson may not run more than **three** consecutive non-interactive blocks. Four screens
  of prose in a row is a document, not a lesson.
- A `predict` block must come **before** the first `example` that shows the same behaviour.

These are build gates, in the spirit of the 25-word rule. They are checked by walking the
array, and they are cheap.

---

## 3. The blocks that are new, and why each exists

### `predict` — the highest-value block in the course

Show code. Ask what it prints. **Then** run it.

```ts
{
  kind: 'predict',
  code: 'x = 5\nx = x + 1\nprint(x)',
  question: 'What does this print?',
  options: ['5', '6', 'x + 1', 'An error'],
  answer: 1,
  whenRight: 'Yes. The right side runs first, then the name is pointed at the result.',
  whenWrong: 'Run it and watch. The part after the equals sign is worked out first.',
}
```

The point is not the question. The point is that the learner **commits** before seeing the
answer. A prediction that turns out wrong is the moment a wrong mental model becomes
visible, and it is the only moment it can be corrected. Reading correct code teaches
recognition, which learners mistake for understanding until the exam.

This is why rule 1 in the [README](README.md) exists. Every significant new behaviour is
predicted before it is demonstrated.

A wrong prediction never reveals the answer as text. `whenWrong` says what to run and what
to watch. That is non-negotiable 3 from `CLAUDE.md`, applied to a new block.

### `trace` — for anything where state changes

Prose cannot teach a loop. A table of what every variable holds after every line can.

This is real output from `sys.settrace` under Pyodide, not an illustration:

```ts
{
  kind: 'trace',
  code: 'total = 0\nfor n in [2, 4, 6]:\n    total = total + n',
  rows: [
    { line: 1, state: {},                  note: 'Nothing exists yet.' },
    { line: 2, state: { total: 0 },        note: 'total was made, and holds 0.' },
    { line: 3, state: { total: 0, n: 2 },  note: 'n took the first value.' },
    { line: 2, state: { total: 2, n: 2 },  note: 'total is now 0 + 2.' },
    { line: 3, state: { total: 2, n: 4 },  note: 'n took the next value.' },
    { line: 2, state: { total: 6, n: 4 },  note: 'total is now 2 + 4.' },
    { line: 3, state: { total: 6, n: 6 },  note: 'n took the last value.' },
    { line: 2, state: { total: 12, n: 6 }, note: 'total is now 6 + 6. The list is done.' },
  ],
}
```

**Read the rows carefully, because this is the trap.** The state shown on a row is the state
**before that line runs**, not after. Row one is line 1 with nothing defined, and the final
row is line 2 holding the finished total of 12. An author who assumes "after" will write
`note` strings that are off by one row, and every trace in the course will quietly teach the
wrong thing.

The renderer must therefore label the panel **"before this line runs"** and highlight the
line as the next one to execute. That is how a debugger behaves, so it is also what the
learner will see when they meet a real one.

The learner steps through it. The line highlights, the variable table updates. This is the
single component that makes loops, recursion and scope teachable to a beginner.

**The trace is generated, never authored.** An author who hand-writes a trace will get one
wrong, and a wrong trace is the same failure as a fictional terminal transcript — the
mistake `CLAUDE.md` already names. The runtime executes the snippet under a line-level
tracer and produces the rows. The author writes the `note` strings only.

Measured: 8 rows in 1ms, and a 2,000-iteration loop in 12ms. Tracing is fast enough that the
build cost is irrelevant, and it steps into the learner's own functions correctly.

### `fix` — debugging as a taught skill

```ts
{
  kind: 'fix',
  broken: 'age = input("Your age: ")\nprint(age + 1)',
  traceback: 'TypeError: can only concatenate str (not "int") to str',
  goal: 'Make it print the age next year.',
  hints: [
    'Read the last line of the traceback. It names two types.',
    'What type does `input()` always give back?',
    'You need to turn the text into a number before adding.',
  ],
}
```

Beginners spend most of their time with broken code, and almost every course only ever shows
them working code. This block closes that gap. The `traceback` field holds the **real**
traceback, produced by running the broken snippet — never written from memory. That is the
transcript rule from `CLAUDE.md`, and it applies here word for word.

### `checkpoint` — spaced retrieval

A short recall of something from two or three chapters back, dropped into a later lesson.
Not graded, not gating, and never more than three questions.

The milestone exam asks whether a part survived. A checkpoint is the cheap, frequent version
of the same idea, and it is what makes the milestone passable. Forgetting is the default;
this is the only block that fights it continuously.

---

## 4. Hints are ladders

Rule 3 from the [README](README.md). Every `drill`, `fix` and `lab` objective carries
`hints: string[]`, revealed one at a time, on request.

The ladder has a shape:

| Rung | What it does                 | Example, for a lesson on splitting text          |
| ---- | ---------------------------- | ------------------------------------------------ |
| 1    | Points at where to look      | 'The answer is a string method.'                 |
| 2    | Narrows it                   | 'It turns one string into a list of strings.'    |
| 3    | Names the tool, not the use  | 'The method is `.split()`. What goes inside it?' |
| 4    | Gives the shape, with a hole | '`parts = line.split(?)` — what separates them?' |

**The last rung is never the answer.** A learner who reaches the bottom of the ladder and
still cannot do it should reveal the worked solution deliberately, through a separate
control that records the drill as unsolved. Getting stuck is allowed. Being handed the
answer while the app calls it a pass is not.

---

## 5. Pacing is authored, and it is the point

Every lesson declares what it is:

```ts
{
  slug: 'two-names-one-list',
  weight: 'heavy',        // 'light' | 'standard' | 'heavy'
  minutes: 14,
}
```

`weight` is a promise about the block list, and a gate checks it:

| Weight     | Minutes | Shape                                                                  |
| ---------- | ------- | ---------------------------------------------------------------------- |
| `light`    | 4–8     | Mostly prose and reference. Few exercises. Introduces one small thing. |
| `standard` | 8–14    | Balanced. The common case.                                             |
| `heavy`    | 14–25   | A trap or a pivot. Needs a `trace`, and at least four exercises.       |

A chapter may not be all one weight. Three heavy lessons in a row exhausts a beginner, and
five light ones in a row teaches nothing. The gate requires a mix.

**Heavy lessons are named in the roadmap.** They are the lessons where self-taught
programmers carry a wrong model for years: mutable references, `return` versus `print`,
scope, the mutable default argument, the GIL. Each one gets its own lesson and its own
trace, because each one is cheaper to teach once than to unlearn later.

---

## 6. Teaching someone who has never programmed

The brief for this course is that a total beginner understands every screen. Six habits
carry most of that weight, and they apply to every block above.

1. **Concrete before abstract, always.** A list is a shopping list before it is a sequence.
   A dictionary is a phone book before it is a mapping. The abstract name arrives after the
   learner already has the thing.
2. **The thing, then its name.** Show the behaviour working. Name it in the next sentence.
   A name given first is a word to memorise; a name given second is a label for something
   they already hold.
3. **One new idea per screen.** If a block introduces two, it is two blocks.
4. **Never explain with something not yet taught.** This is enforceable and it will be
   enforced: a gate walks the programme in order and fails the build when a lesson uses
   syntax no earlier lesson introduced. The Linux course already has this gate for commands.
5. **Say what will go wrong, before it does.** The learner will hit the error anyway. A
   lesson that predicts it converts a moment of panic into a moment of recognition.
6. **Every lesson ends on their own machine.** Same rule the Linux course has. The sandbox
   is a rehearsal. The recap always names what to type in a real editor.

---

## 7. What does not change

Everything above is about the inside of a lesson. Outside it, nothing moves:

- `Course → Chapter → Lesson` is unchanged. Blocks replace steps, one level down.
- Chapter tests are unchanged, including the required terminal stage.
- Milestone exams are unchanged, including the derived coverage and the 100% bar.
- Progression, unlocking, the reshuffle, storage keys, hydration — all unchanged.
- `ExamRunner` is reused. Do not fork it.

**Projects are the one new level**, and they sit beside milestones rather than inside
chapters. See [projects.md](projects.md).
