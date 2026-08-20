# Projects

The one genuinely new level in this course. Read [teaching-model.md](teaching-model.md)
first.

---

## 1. Why a project is not a lab

A lab is a set of goals checked against real state, inside one lesson, in a docked console.
It is the right shape for "prove you can do this one thing".

A product is a different claim. It says: **you can decide what to build, split it into
pieces, get the pieces working together, and finish.** None of that is testable in a
single-screen console with five objectives, because the hard parts are sequencing and
judgement rather than syntax.

Squeezing a product into a `lab` would be the first dishonest thing in this codebase. So a
project gets its own level.

## 2. Where it sits

A project is a **sibling of the milestone exam**, not a child of a chapter. It uses exactly
the shape milestones already proved:

```ts
// On ChapterInput, beside the existing optional milestone.
project?: ProjectInput;
```

- Its path is `<course>/<chapter>/project`, derived. `project` joins `test` and `milestone`
  as a reserved lesson slug, and the schema rejects it as a lesson.
- It opens when that chapter's milestone is passed, or the chapter test if there is no
  milestone.
- The next part does **not** require it. This is the one place the course is deliberately
  soft, and section 6 says why.

## 3. What a project is made of

```ts
export interface ProjectInput {
  slug: string;
  title: string;
  /** What the learner will have when they finish. Written to them, not about them. */
  brief: RichText;
  /** The one sentence naming what this product cannot do yet. Required. */
  limitation: string;
  /** Chapters this may draw on. Derived from position; stated for the syntax gate. */
  covers: { from: number; to: number };
  stages: ProjectStage[];
  /** The complete working program, every file. Proves the project is buildable. */
  reference: ProjectFile[];
  /** Ideas for going further. Never checked. */
  extensions: RichText;
}

export interface ProjectStage {
  slug: string;
  title: string;
  /** What this stage adds, and why the last stage made it necessary. */
  brief: RichText;
  /** Checked against the program actually running. Never against source text. */
  objectives: Objective<PythonProjectContext>[];
  hints: string[];
  /** Files as they should look after this stage. Revealed deliberately. */
  solution: ProjectFile[];
}
```

**Stages are the whole design.** A learner told "build an expense tracker" freezes. A learner
told "make it store one expense in a list, then print them all" starts typing. Each stage is
20–40 minutes and ends with something that runs.

Every stage brief opens by naming the problem the previous stage left behind. That is the
same technique the chapters use, applied one level up.

## 4. How a project is checked

**Objectives assert on behaviour, never on source text.** This is `sql-checks.ts` doctrine
applied to Python, and it matters more here: there are a hundred ways to write an expense
tracker and the course must accept all of them.

The context a project objective receives:

```ts
export interface PythonProjectContext {
  /** Run the learner's program with this stdin, get stdout, stderr and exit code. */
  run: (stdin: string[]) => ProgramResult;
  /** Import their module and call something in it directly. */
  call: (module: string, fn: string, args: unknown[]) => CallResult;
  /** The sandbox filesystem after the run. */
  files: ProjectFileSystem;
}
```

So an objective is written like this:

```ts
{
  id: 'expense-survives-restart',
  text: 'An expense added in one run is still there in the next.',
  check: ({ run }) => {
    run(['add', 'Coffee', '3.50', 'quit']);
    const second = run(['list', 'quit']);
    return second.stdout.includes('Coffee') && second.stdout.includes('3.50');
  },
}
```

That check passes for a JSON file, a CSV file, or a pickle. It fails for a program that
forgets. **It tests the promise, not the implementation**, which is the only way a project
can be both graded and open-ended.

Three rules the gates enforce:

1. **The reference program passes every objective.** Same rule as lab solutions today.
2. **The reference program uses no syntax from a later chapter.** The `covers` range feeds
   the same gate that guards lessons.
3. **No objective inspects source code.** Grepping the learner's file for `json.dump` is
   banned. It grades one route and rejects every other correct one — the exact mistake
   `CLAUDE.md` names under "a solution proves completability, not reachability".

## 5. The five products

Each one is chosen to make the next part feel necessary. The `limitation` field is not a
disclaimer, it is the hook.

### ▲ Project 1 — Habit tracker _(after Chapter 6)_

Chapters 1–6 only. No functions, no files, no dictionaries.

An interactive loop: add a habit, mark it done, see today's list, quit. Parallel lists,
`if`/`elif`, a `while` loop, f-string output.

| Stage | What it adds                                     |
| ----- | ------------------------------------------------ |
| 1     | A menu that loops until the learner types `quit` |
| 2     | Adding a habit to a list                         |
| 3     | Showing the list, numbered                       |
| 4     | Marking one done, using a second parallel list   |
| 5     | A streak count, and tidy output                  |

**Limitation:** _"Close it and every habit is gone. Part II fixes that."_

Stage 4 is the important one, and it is deliberately slightly painful. Two lists that must
stay index-aligned is exactly the problem Chapter 7 lesson 1 opens with. **The learner must
feel the problem before the solution is worth anything.**

### ▲ Project 2 — Expense tracker _(after Chapter 9)_

Chapters 1–9. Now with dicts, functions and files.

| Stage | What it adds                                  |
| ----- | --------------------------------------------- |
| 1     | An expense as a dict, and a list of them      |
| 2     | Every action becomes a function               |
| 3     | Saving to JSON on change                      |
| 4     | Loading at startup, handling the missing file |
| 5     | Totals by category                            |
| 6     | Exporting a CSV report                        |

**Limitation:** _"One file, one big script, and any bad input crashes it. Part III fixes
both."_

Stage 4 is where the learner first meets a file that is not there yet. They solve it with
`if path.exists()`, and Chapter 10 will show them the other way.

### ▲ Project 3 — Task manager _(after Chapter 12)_

Chapters 1–12. A real installable program.

| Stage | What it adds                                           |
| ----- | ------------------------------------------------------ |
| 1     | A `Task` class replacing the dict                      |
| 2     | A `TaskList` class holding them                        |
| 3     | Splitting into modules, with the `__main__` guard      |
| 4     | Real error handling, and a program that will not crash |
| 5     | Due dates, and sorting by them                         |
| 6     | A package layout, installable in a virtual environment |

**Limitation:** _"Nothing proves it works except you trying it. Part IV fixes that."_

### ▲ Project 4 — Log analyser _(after Chapter 15)_

Chapters 1–15. Built **test-first** — every stage writes the test before the code.

A tool that reads a large web-server log and reports on it. The log file shipped with the
project is deliberately too big to hold in memory comfortably, which is what makes the
generator in Chapter 13 lesson 6 the right answer rather than a clever one.

| Stage | What it adds                            |
| ----- | --------------------------------------- |
| 1     | A parser for one log line, and its test |
| 2     | Streaming the file with a generator     |
| 3     | Counting with `Counter`, and a report   |
| 4     | A real CLI with `argparse`              |
| 5     | Handling malformed lines without dying  |
| 6     | Filtering by date range                 |

**Limitation:** _"It runs on one core and blocks on every read. Part V fixes that."_

### ▲ Capstone — Link shortener _(after Chapter 18)_

Everything. Typed, tested, async, packaged, with a real README.

| Stage | What it adds                                      |
| ----- | ------------------------------------------------- |
| 1     | The shortening logic, typed and tested            |
| 2     | Storage behind a `Protocol`, so it can be swapped |
| 3     | An async HTTP layer                               |
| 4     | Concurrent request handling                       |
| 5     | Logging, configuration and error handling         |
| 6     | Packaging, a README, and a profiling pass         |

There is no `limitation` line. The capstone is the end of the course, and the recap points at
what a later course would add.

## 6. The soft-gate decision, and the argument against it

**A project does not block the next part.** A learner who skips Project 2 can still start
Chapter 10.

The case for blocking is real: projects are where the learning consolidates, and an unblocked
project is one most people will skip. The case against is that a project takes three to six
hours and cannot be graded to the 100% bar an exam uses, so blocking on it would strand
learners on a gate the system cannot fairly enforce. Milestones already carry the hard gate,
and they are cheap to retake.

So the compromise: projects are **strongly surfaced and never required**. The chapter list
shows an unfinished project as outstanding rather than locked, the next part's first lesson
opens by referring to the project, and the certificate at the end of the course names which
projects were completed.

**If this proves wrong in practice, the fix is one line** — the same `requires` mechanism
milestones already use. Ship it soft, watch the completion rate, and change it with data
rather than guessing now.

## 7. What the project runner needs

The one genuinely new component. It is not `ExamRunner` and must not be forked from it.

- **A file tree.** Multiple files, created and renamed by the learner.
- **An editor,** not a console. Projects are written, not typed at a prompt.
- **A run button,** with stdin supplied per objective.
- **A stage rail** showing progress, with the current stage's brief always reachable.
- **Persistence.** A project spans sessions. Files are saved under the project path, keyed
  the way exam results are — by the **project's own path**, never the chapter's. That bug has
  shipped once in this repo already.
- **A reset per stage,** so a learner who breaks everything can take the previous stage's
  solution and continue.

Build it when Project 1 is written, not before. Project 1 is the only thing that can say what
this component actually needs.
