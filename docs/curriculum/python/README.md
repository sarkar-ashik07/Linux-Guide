# Course — Python from Zero

The plan for the third course. Never written a line of code → can design, build, test and
ship a real Python program, and explain every choice in it.

This folder is the blueprint. It is to Python what
[sql-from-zero.md](../sql-from-zero.md) is to SQL, with one difference that shapes
everything: **Python does not fit the six-step lesson.** That is not a complaint about the
existing model. It is a fact about the subject, and this folder is mostly the consequence.

## Read in this order

| #   | File                                   | What it is                                                                  |
| --- | -------------------------------------- | --------------------------------------------------------------------------- |
| 1   | [teaching-model.md](teaching-model.md) | **The block model.** Why six fixed steps fail here, and what replaces them. |
| 2   | [roadmap.md](roadmap.md)               | **The programme.** 18 chapters, every lesson, in order, with the reasons.   |
| 3   | [projects.md](projects.md)             | The five products. What a project is, and how it is graded.                 |
| 4   | [engine.md](engine.md)                 | The runtime. Pyodide, what it can and cannot do, the traps.                 |
| 5   | [authoring.md](authoring.md)           | How to write one of these lessons. Read before writing content.             |

## Status

| Piece                 | State                                                                |
| --------------------- | -------------------------------------------------------------------- |
| Runtime spike         | **Done, 2026-08-19.** Results in [engine.md §6](engine.md).          |
| `packages/vpy` engine | **Done.** Real CPython 3.14 via Pyodide, with a divergence suite.    |
| Block-model schema    | **Done.** `python-types.ts`, `python-schema.ts`, `python-checks.ts`. |
| The web console       | **Done.** `PyConsole`, sibling of `SqlConsole`.                      |
| Chapter 1             | **Done.** Six lessons and a test.                                    |
| Chapter 2             | **Done.** Five lessons and a test.                                   |
| Chapter 3             | **Done.** Five lessons and a test.                                   |
| Chapters 4–18         | Outlined in [roadmap.md](roadmap.md).                                |
| Projects              | **Not started.** Design in [projects.md](projects.md).               |
| Project runner        | **Not started.** The one genuinely new component.                    |

Two things the course still owes itself:

- **The registry.** `COURSE_INPUTS` is typed against the six-step lesson, so Python is listed
  separately in three places — the learning index, the sidebar, and the course page. Each
  carries a comment saying it goes away when the registry can carry both lesson shapes.
- **COOP/COEP headers.** Without them `canInterruptRunningCode()` is false and a runaway loop
  hangs the tab. That has to land before Chapter 6 lesson 3, which teaches infinite loops on
  purpose.

## The shape of the decision

Python is added to **this** repository, not a new app. The repo already carries a second
track and a second engine, and the extension points are small:

- `LessonEnvironment` gains `'python'`.
- `LessonRunner` gains one branch, beside the two it has.
- `packages/curriculum` gains `python-checks.ts`, the sibling of `sql-checks.ts`.
- `packages/vpy` is a new engine package, beside `vsh` and `vsql`.
- One import and one array entry in `courses/index.ts`.

Everything else — progression, milestones, the shuffle, hydration, `ExamRunner` — is reused
without change.

The course sits on its own **track**, so it requires nothing. Someone who wants only Python
never has to open a terminal.

## The four rules this course adds

The [CLAUDE.md](../../../CLAUDE.md) non-negotiables all still apply. These are the extra ones
that Python needs, and they are argued for in the files above.

1. **The learner predicts before the computer runs.** A `predict` block precedes every
   significant new behaviour. Reading code you have already seen the output of teaches
   nothing.
2. **Boilerplate is never shown before it is explained.** No `if __name__ == "__main__"`,
   no `self`, no decorator appears on screen until the lesson that earns it.
3. **A hint is a ladder, not a door.** Every exercise carries hints that escalate, and the
   last rung is never the answer.
4. **Every project states what it cannot do yet.** The limitation is the hook for the next
   part. A tracker that forgets everything on exit is what makes Chapter 9 feel necessary.
