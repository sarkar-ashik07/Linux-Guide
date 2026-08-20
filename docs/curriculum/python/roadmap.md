# The programme — Python from Zero

Eighteen chapters, five parts, four milestones, five products. Never written code → can
design, build, test and ship a Python program and defend every choice in it.

Read [teaching-model.md](teaching-model.md) first. This document names blocks and weights
that only mean something there.

---

## The rule that fixes the order

**Order by dependency, then by fear.** You cannot loop over a list before you have a list.
That is dependency, and it is not negotiable. Where two orders are both possible, the one
that removes fear earlier wins — which is why reading an error message is Chapter 1 lesson 2,
before the learner has anything to be wrong about.

Three ordering decisions in this course are deliberate and easy to get wrong. Each is argued
where it happens:

| Decision                                   | Where        | Short reason                                     |
| ------------------------------------------ | ------------ | ------------------------------------------------ |
| Lists come **before** loops                | Ch 5 → Ch 6  | `for item in shopping` reads like English        |
| Reading errors is split from handling them | Ch 1 / Ch 10 | Reading is survival. Handling is a design choice |
| Environments come **before** installing    | Ch 11        | The same rule as help before destruction         |

---

## The whole programme

| #   | Chapter                           | By the end they can                                        |
| --- | --------------------------------- | ---------------------------------------------------------- |
|     | **Part I — Thinking in code**     |                                                            |
| 1   | Your first program                | Run code, read output, and read an error without panic     |
| 2   | Names and values                  | Store a value, name it, and know what type it is           |
| 3   | Text                              | Build, slice and reshape any piece of text                 |
| 4   | Making decisions                  | Make a program take one path or another                    |
| 5   | Lists                             | Hold many values, and know what a name really points at    |
| 6   | Repeating                         | Do something for every item, and build a result as they go |
| ★   | **Milestone 1**                   | Use Chapters 1–6 at once, days later                       |
| ▲   | **Project 1 — Habit tracker**     | Ship a working interactive tool                            |
|     | **Part II — Structure**           |                                                            |
| 7   | Dictionaries and friends          | Look a value up by name, and pick the right container      |
| 8   | Functions                         | Name a piece of work and reuse it                          |
| 9   | Files and the outside world       | Read and write real files, CSV and JSON                    |
| ★   | **Milestone 2**                   | Use Chapters 7–9 at once, days later                       |
| ▲   | **Project 2 — Expense tracker**   | Ship a tool that remembers                                 |
|     | **Part III — Programs that last** |                                                            |
| 10  | When things go wrong              | Handle failure on purpose, and debug methodically          |
| 11  | Code in more than one file        | Split a program up, and manage its dependencies            |
| 12  | Objects of your own               | Model a thing with a class, and know when not to           |
| ★   | **Milestone 3**                   | Use Chapters 10–12 at once, days later                     |
| ▲   | **Project 3 — Task manager**      | Ship an installable, multi-file program                    |
|     | **Part IV — Writing Python**      |                                                            |
| 13  | The Pythonic toolkit              | Write code a Python programmer recognises as Python        |
| 14  | The standard library              | Reach for what is already there instead of writing it      |
| 15  | Testing                           | Prove their code works, and keep it working                |
| ▲   | **Project 4 — Log analyser**      | Ship a tested tool built test-first                        |
|     | **Part V — Advanced**             |                                                            |
| 16  | Functions as values               | Read and write decorators without fear                     |
| 17  | Types and contracts               | Catch a class of bug before the program runs               |
| 18  | Concurrency and speed             | Know why a program is slow, and choose the right fix       |
| ★   | **Milestone 4**                   | Use Chapters 16–18 at once, days later                     |
| ▲   | **Capstone — Link shortener**     | Ship a typed, tested, async, packaged service              |

103 lessons, four milestones and five products. A learner doing three lessons a week finishes
in about eight months.

---

# Part I — Thinking in code

The goal of Part I is not knowledge. It is the belief that the computer is predictable and
that being wrong is survivable. Every chapter here is short and heavily practised.

## Chapter 1 — Your first program

_By the end: run code, read output, and read an error without panic._

**Written.** Six lessons, 27 exercises, and the reference chapter for the course.

| #   | Lesson                    | The one thing                                         | Weight   |
| --- | ------------------------- | ----------------------------------------------------- | -------- |
| 1   | Making the computer speak | Every instruction has a shape: name, brackets, target | standard |
| 2   | Words and names           | A bare word is a **name**, and Python looks it up     | heavy    |
| 3   | When Python says no       | Read the last line first. Reading versus running      | heavy    |
| 4   | Notes to yourself         | Comments, and switching a line off                    | light    |
| 5   | Python as a calculator    | Arithmetic, and why division always has a dot         | standard |
| 6   | Sharing things out        | Whole groups and the leftover                         | standard |

**It was four lessons first, and that draft was thrown away.** It covered the same ground in
half the words and a third of the exercises, by stating conclusions instead of teaching them.
Section 5a of [authoring.md](authoring.md) records the failure and the shape that replaced
it. Three things changed:

- **Quotes earned a lesson of their own.** The mechanism — a bare word is a name Python goes
  looking for — explains `NameError`, explains typos, and explains why `print` itself works.
  It had been one sentence.
- **Errors moved from second to third.** Twelve screens of tracebacks after a single lesson
  on `print` is a cliff. Lesson 2 now makes `NameError` familiar first, so lesson 3 teaches
  reading rather than teaching the error and the reading at once.
- **Arithmetic split in two.** Whole-number division and remainder had shared a lesson with
  four other operators and one exercise between them.

Lesson 3 is the one that decides whether a learner continues. Every other course teaches
errors near the end. A beginner meets one in their third minute, and if nobody has said that
an error is ordinary information, they conclude they are not the kind of person who can do
this.

Lesson 5 explains float division **where it happens** rather than deferring it. An earlier
draft said "Chapter 2 gives it a proper introduction" while `5.0` sat on the learner's
screen — exactly the forward reference non-negotiable 9 forbids.

Lesson 2 also seeds types without naming them, through the contrast between joining two
quoted digits and adding two bare ones. A learner arrives at Chapter 2 having already seen
that the difference matters.

## Chapter 2 — Names and values

_By the end: store a value, name it, and know what type it is._

| #   | Lesson                         | The one thing                                     | Weight   |
| --- | ------------------------------ | ------------------------------------------------- | -------- |
| 1   | Giving a value a name          | Assignment. `=` means "point this name at that"   | standard |
| 2   | Changing what a name points at | Reassignment, and `x = x + 1`                     | heavy    |
| 3   | What kind of thing a value is  | `type()`. int, float, str                         | standard |
| 4   | Turning one kind into another  | `int()`, `str()`, `float()`, and when they refuse | standard |
| 5   | Asking a person something      | `input()` always gives text back                  | heavy    |

Lesson 1 fights the strongest wrong model a beginner brings: that `=` means equality. It is
taught as an arrow, drawn left to right, and the phrase used everywhere after is **"points
at"**. Never "equals". Never "contains".

Lesson 2 opens with a `predict` on `x = 5; x = x + 1; print(x)`. In algebra that line has no
solution. That collision is the lesson, and predicting is what makes the learner feel it. It is
heavy rather than standard because the wrong model has to be dismantled before the right one
will stick, and that needs two traces and four exercises.

**`bool` is not taught here**, though an earlier draft of this table listed it. `True` and
`False` have nothing to do until comparisons exist, and comparisons are Chapter 4 lesson 1.
Naming a type the learner cannot use is a name with nothing behind it.

Lessons 3 to 5 are one argument in three parts and the order is not negotiable: 3 explains why
`"12" + 1` fails, 4 gives the repair for a value you cannot retype, and 5 hands over a value the
learner did not write and could not have retyped.

Lesson 5 is heavy because `input()` returning text is the cause of the single most common
beginner bug in existence. `age = input(...)` then `age + 1` raises `TypeError`. The learner
already knows how to read that traceback, from Chapter 1 lesson 2. **This is the payoff for
putting errors early**, and the lesson says so out loud.

## Chapter 3 — Text

_By the end: build, slice and reshape any piece of text._

| #   | Lesson                             | The one thing                                                | Weight   |
| --- | ---------------------------------- | ------------------------------------------------------------ | -------- |
| 1   | Text that will not fit on one line | Escapes. A backslash changes the character after it          | standard |
| 2   | Putting values into text           | f-strings                                                    | standard |
| 3   | Reaching into text                 | `len`, indexing from 0, slicing, negative indexes            | heavy    |
| 4   | Asking text to do work             | `.strip()`, `.upper()`, `.lower()`, `.title()`, `.replace()` | standard |
| 5   | Text is never changed              | Strings are immutable. Methods return, they do not edit      | heavy    |

**This chapter was five lessons, not six, and the first two are not what this table
originally said.** The old plan opened with "strings and quotes" and followed with "joining
and repeating". Both were written before Chapter 1 grew from four lessons to six, and before
Chapter 2 existed. Between them those chapters now teach what quotes mean, the word `str`,
single versus double quotes, the apostrophe trick, `+` joining text, `*` repeating it, the
`TypeError` from mixing text with a number, and `str()`. Reteaching any of it would be a free
pass on a chapter's opening screens, so what remained — the characters that cannot be typed
between quotes at all — became lesson 1 and the rest moved up.

Lesson 2 puts f-strings early and uses them everywhere afterwards. `%` and `.format()` are
named once, in a `note`, as things they will see in old code. They are never taught. `:.2f`
**is** taught here rather than deferred: the learner has been printing `10.0` where they meant
money since Chapter 2, so the idea is already on screen.

Lesson 3 is heavy because zero-based indexing and half-open slices are two separate
counter-intuitions arriving together. The rule taught is **"the numbers label the gaps between
characters"**, which makes `word[0]` and `word[1:4]` two readings of one diagram rather than
two rules. It has no `trace` — nothing changes under a name there, and the weight is earned
with five exercises instead.

**`.split()` is not in lesson 4.** It hands back a list, and lists are Chapter 5. Putting one
on screen here would mean deferring an explanation of something already in front of the
learner, which non-negotiable 9 forbids. It moves to Chapter 5, where a list made by splitting
text motivates lists better than an authored one.

Lesson 5 is the first appearance of a theme the course returns to twice: some values can be
changed and some cannot. It is planted here, paid off in Chapter 5, and completed in Chapter 7.
A learner who meets `name.upper()` and expects `name` to change has the wrong model, and it
will bite them in every chapter after this. Its `trace` is the one in this chapter that earns
its place: two names on one value, and only one of them moving.

Lesson 4 is where the learner first calls a method on an object. The word "object" is not
used. The phrasing is **"a piece of text knows how to do things to itself"**, which is both
true and enough until Chapter 12.

## Chapter 4 — Making decisions

_By the end: make a program take one path or another._

| #   | Lesson               | The one thing                                         | Weight   |
| --- | -------------------- | ----------------------------------------------------- | -------- |
| 1   | True and False       | Booleans, and the comparison operators                | standard |
| 2   | Doing something if   | `if`, and why indentation is the syntax               | heavy    |
| 3   | Doing something else | `else`, then `elif`                                   | standard |
| 4   | More than one test   | `and`, `or`, `not`, and the parentheses that save you | standard |
| 5   | Almost true          | Truthiness. Empty things are False                    | standard |

Lesson 2 is heavy for one reason: **indentation is not style in Python, it is grammar**. A
beginner coming from a text editor with no idea what whitespace means will lose hours here.
It gets its own `trace`, an `IndentationError` `fix` block, and a `predict` on which lines
run when the condition is false.

Lesson 1 must cover `==` versus `=` explicitly, immediately, because Chapter 2 lesson 1 spent
a whole lesson saying `=` is an arrow. This is the other half of that sentence.

Lesson 5 is last because it explains lessons 1 through 4 rather than adding to them. Same
structural choice as SQL Chapter 3 lesson 5. Teaching truthiness first makes it a rule to
memorise; teaching it last makes it the reason the earlier rules worked.

## Chapter 5 — Lists

_By the end: hold many values, and know what a name really points at._

| #   | Lesson                | The one thing                                           | Weight   |
| --- | --------------------- | ------------------------------------------------------- | -------- |
| 1   | Many values, one name | Making a list. A shopping list, before it is a sequence | standard |
| 2   | Reaching in           | Index, slice, `IndexError`, and `len()`                 | standard |
| 3   | Changing a list       | `.append()`, `.insert()`, `.remove()`, `.pop()`         | standard |
| 4   | Two names, one list   | **References and mutation.** The trap lesson            | heavy    |
| 5   | Order and membership  | `sorted()` vs `.sort()`, `in`, `.count()`               | standard |

**Lesson 4 is the single most important heavy lesson in Part I.** This is Python's equivalent
of the SQL course's `NULL` lesson: the place where a self-taught programmer forms a wrong
model and keeps it for years, producing confident wrong answers the whole time.

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)        # [1, 2, 3, 4]
```

It opens with a `predict` on exactly that, which most learners get wrong. It then runs a
`trace` showing two names and one list. The mental model taught is **"the name is a label
stuck on a box, and `b = a` sticks a second label on the same box"**. It ends with
`b = a.copy()` and `list(a)`.

It goes here, not later, because Chapter 6 builds lists in loops, Chapter 8 passes lists to
functions, and Chapter 8 lesson 7 (mutable default arguments) is incomprehensible without it.

Lesson 5 teaches `sorted()` before `.sort()`, and the reason is lesson 4: `.sort()` mutates,
`sorted()` returns. The learner has just been given the model that explains the difference.

## Chapter 6 — Repeating

_By the end: do something for every item, and build a result as they go._

| #   | Lesson                  | The one thing                         | Weight   |
| --- | ----------------------- | ------------------------------------- | -------- |
| 1   | Once for every item     | `for item in things`                  | heavy    |
| 2   | Counting without a list | `range()`, and why it stops one early | standard |
| 3   | Repeating while         | `while`, and the loop that never ends | heavy    |
| 4   | Leaving early, skipping | `break` and `continue`                | standard |
| 5   | Building a result       | The accumulator pattern               | heavy    |
| 6   | A loop inside a loop    | Nesting, and the grid it draws        | standard |

**Lists before loops.** Lesson 1 is `for item in shopping:` — which a beginner can read aloud
in English and understand. The alternative order teaches `while i < len(x)` first, which needs
a counter, a comparison, a manual increment and an index, all before the learner has looped
once. Three of those four are places to make a mistake.

Every lesson in this chapter carries a `trace`. This is the chapter where the block earns its
build cost. A loop is invisible in prose and obvious in a state table.

Lesson 3 covers the infinite loop deliberately, including how to stop it. The console needs a
working interrupt for this lesson to exist — see [engine.md](engine.md).

Lesson 5 is the pivot of Part I. `total = 0` before the loop, `total = total + n` inside it,
`print(total)` after it. Three lines, and the shape of most programs a beginner will ever
write. It teaches the same pattern three ways: summing a number, building a list, and
building a string. The recap names it as a pattern, so it can be referred to by name later.

### ★ Milestone 1 — Chapters 1–6

Covers everything so far. Its lab starts in a context the learner has not seen, and every
item needs at least two chapters: a loop over a list that builds a filtered result, with a
condition and formatted output, is four chapters in one goal.

### ▲ Project 1 — Habit tracker

See [projects.md](projects.md). Built from Chapters 1–6 only, which means **it forgets
everything when it closes**. That limitation is stated in the brief and it is the hook for
Part II.

---

# Part II — Structure

Part I taught statements. Part II teaches how to organise them and the data they work on.
This is where a learner stops writing scripts and starts writing programs.

## Chapter 7 — Dictionaries and friends

_By the end: look a value up by name, and pick the right container._

| #   | Lesson                     | The one thing                                      | Weight   |
| --- | -------------------------- | -------------------------------------------------- | -------- |
| 1   | Looking up by name         | Dictionaries. A phone book, before it is a mapping | standard |
| 2   | When the key is not there  | `KeyError`, `.get()`, and `in`                     | standard |
| 3   | Going through a dict       | `.items()`, `.keys()`, `.values()`                 | standard |
| 4   | Only one of each           | Sets, and the membership test that is fast         | standard |
| 5   | The one that cannot change | Tuples, and unpacking                              | heavy    |
| 6   | Choosing a container       | A decision table for list, dict, set, tuple        | light    |

Lesson 1 motivates the dictionary from a real failure: in Project 1 the learner used two
parallel lists and had to keep the indexes lined up. This chapter opens by showing that code
and asking what happens when one list gets an extra item. **A container is introduced by the
pain it removes**, never by its definition.

Lesson 5 closes the mutability theme opened in Chapter 3 lesson 6 and developed in Chapter 5
lesson 4. Tuple unpacking also makes `for key, value in d.items()` readable, which is why the
lesson sits after lesson 3 rather than before it.

Lesson 6 is the only `light` lesson that is pure reference, and it exists because "which one
do I use" is the question a learner actually has at this point.

## Chapter 8 — Functions

_By the end: name a piece of work and reuse it._

| #   | Lesson                      | The one thing                       | Weight   |
| --- | --------------------------- | ----------------------------------- | -------- |
| 1   | Naming a piece of work      | `def`, and calling what you defined | standard |
| 2   | Giving a function something | Parameters and arguments            | standard |
| 3   | Getting something back      | **`return` is not `print`**         | heavy    |
| 4   | Arguments by name           | Defaults, and keyword arguments     | standard |
| 5   | What a function can see     | Scope, local and global             | heavy    |
| 6   | A function someone can use  | Docstrings, naming, doing one thing | standard |
| 7   | The default that remembers  | The mutable default argument trap   | heavy    |

**This is the pivot chapter of the whole course.** Seven lessons, three of them heavy. Every
chapter after this assumes functions completely.

Lesson 3 is heavy and it is the most misunderstood idea in beginner Python. A function that
prints looks identical to a function that returns, until the learner tries to use the result.
It opens with a `predict` on `x = greet("Sam")` where `greet` only prints, so `x` is `None`.
The lesson teaches: **printing is for people, returning is for the rest of the program**. The
recap makes the learner rewrite one printing function into a returning one and use its result.

Lesson 5 gets a `trace` with two variable tables side by side, one for the function and one
for outside it. Scope is invisible in prose. `global` is shown, named as something they will
see, and discouraged with a reason rather than a rule.

Lesson 7 could not exist before Chapter 5 lesson 4, and it is the reason that lesson is heavy.

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket
```

The learner predicts the result of calling it twice. Almost everyone gets it wrong. The
explanation is one sentence built entirely from things they already know: the default is one
list, made once, and every call sticks another label on the same box.

## Chapter 9 — Files and the outside world

_By the end: read and write real files, CSV and JSON._

| #   | Lesson           | The one thing                                        | Weight   |
| --- | ---------------- | ---------------------------------------------------- | -------- |
| 1   | Reading a file   | `open()`, and `with` as the way to do it             | standard |
| 2   | Writing a file   | Write versus append, and the mode that destroys data | heavy    |
| 3   | Where a file is  | `pathlib`, and why string paths break                | standard |
| 4   | Rows and columns | CSV, and the comma inside the field                  | standard |
| 5   | Structured data  | JSON, and how it maps to dicts and lists             | standard |

Lesson 1 teaches `with` from the first line. The bare `open()`/`close()` pair is never shown
as the way to do it, only named in a `note`. Teaching a worse habit first and correcting it
later wastes the learner's time twice.

Lesson 2 is heavy for the same reason `rm` is late in the Linux course: **`open(path, "w")`
destroys a file with no warning and no undo**. It carries a `warning` block, and its lab
works on a copy. This is the first genuinely destructive thing the course teaches, and it
arrives only now that the learner can read a file back to check.

Lesson 5 lands JSON immediately after CSV so the comparison is live: CSV is a grid, JSON is a
shape. Project 2 uses JSON, and the reason it does is taught here.

### ★ Milestone 2 — Chapters 7–9

### ▲ Project 2 — Expense tracker

Now it remembers. The explicit answer to Project 1's stated limitation.

---

# Part III — Programs that last

Part II produced programs that work. Part III produces programs that survive being used by
someone else, on another machine, next year.

## Chapter 10 — When things go wrong

_By the end: handle failure on purpose, and debug methodically._

| #   | Lesson                     | The one thing                                      | Weight   |
| --- | -------------------------- | -------------------------------------------------- | -------- |
| 1   | Reading a traceback, again | Call stacks, and errors from inside functions      | standard |
| 2   | Catching an error          | `try` / `except`                                   | standard |
| 3   | Catching the right one     | Naming the exception, and why bare `except` is bad | heavy    |
| 4   | Cleaning up                | `else`, `finally`                                  | standard |
| 5   | Raising your own           | `raise`, and failing early with a clear message    | standard |
| 6   | Finding a bug on purpose   | Print, then `breakpoint()`, then bisecting         | heavy    |

**Reading errors was Chapter 1. Handling them is here.** This is the same split the Linux
course makes between reading `rwx` in Chapter 4 and `chmod` in Chapter 9, and for the same
reason: reading is survival and needed immediately, changing is a design decision that needs
judgement the learner does not have on day one.

Lesson 1 is the second pass on tracebacks and it adds the part Chapter 1 deliberately left
out: what the middle lines mean once functions exist. Chapter 1 could not teach the call
stack because Chapter 1 had no functions.

Lesson 3 is heavy because `except:` swallowing everything is how a beginner turns a visible
bug into an invisible one. The lesson shows a program made worse by a bare except, then
better by a named one.

Lesson 6 teaches debugging as a **method**, not a tool: reproduce it, narrow it, check your
assumption, fix one thing. Most learners at this point debug by changing things at random.
This is the lesson that stops that, and it is the most valuable lesson in Part III.

## Chapter 11 — Code in more than one file

_By the end: split a program up, and manage its dependencies._

| #   | Lesson                   | The one thing                                  | Weight   |
| --- | ------------------------ | ---------------------------------------------- | -------- |
| 1   | Using code someone wrote | `import`, from the standard library            | standard |
| 2   | Your own module          | A second file, and importing from it           | standard |
| 3   | The line in every script | `if __name__ == "__main__"`, finally explained | heavy    |
| 4   | A folder of modules      | Packages, and `__init__.py`                    | standard |
| 5   | A room of its own        | Virtual environments                           | heavy    |
| 6   | Installing something     | `pip`, requirements, and pinning               | standard |

**Lesson 3 is why rule 2 exists.** `if __name__ == "__main__":` appears in the first example
of nearly every Python tutorial, unexplained, and learners copy it for years as a magic
incantation. It has not appeared anywhere in this course before this lesson. It cannot be
explained before modules exist, so it waits until modules exist. The lesson is heavy because
it must explain `__name__`, imports running code, and why the guard matters.

**Lesson 5 comes before lesson 6.** Environments before installing is the same rule as help
before destruction: `pip install` into a system Python is the mistake, and the learner should
own the fix before they can make it.

## Chapter 12 — Objects of your own

_By the end: model a thing with a class, and know when not to._

| #   | Lesson                    | The one thing                                      | Weight   |
| --- | ------------------------- | -------------------------------------------------- | -------- |
| 1   | When a dict is not enough | The motivation, from their own Project 2 code      | standard |
| 2   | A class and an instance   | `class`, `__init__`, and what `self` is            | heavy    |
| 3   | Things it can do          | Methods, and why they take `self`                  | standard |
| 4   | Playing well with Python  | `__repr__`, `__eq__`, and `__len__`                | standard |
| 5   | Building on another class | Inheritance, and why composition is usually better | heavy    |
| 6   | The short way             | `dataclasses`                                      | standard |

Lesson 1 refuses to define OOP. It shows the learner's own Project 2 code — a dict passed as
the first argument to six functions — and points out that the dict and the functions always
travel together. **A class is what you get when you staple them.** That is the honest
motivation, and it is reachable from what they have already built.

Lesson 2 is heavy because `self` is the wall. It is taught by showing the same call two ways:
`total(account)` and `account.total()`, which do the same thing, and `self` is just the name
the method uses for whatever was on the left of the dot.

Lesson 5 teaches inheritance and then argues against reaching for it. The rule given is:
inherit when the new thing genuinely **is** the old thing and needs no exceptions. Otherwise
hold one object inside another. A beginner taught inheritance without that sentence builds a
five-level hierarchy in Project 3.

Lesson 6 lands `@dataclass` last. It is the first decorator the learner sees, and it is
presented as a label that writes code for you, with a forward reference to Chapter 16. That
is a legal forward reference under non-negotiable 9 — it points at a capability, not at an
explanation of something on screen.

### ★ Milestone 3 — Chapters 10–12

### ▲ Project 3 — Task manager

---

# Part IV — Writing Python

The learner can now build things. Part IV is about building them the way the language wants,
and proving they work.

## Chapter 13 — The Pythonic toolkit

_By the end: write code a Python programmer recognises as Python._

| #   | Lesson                        | The one thing                             | Weight   |
| --- | ----------------------------- | ----------------------------------------- | -------- |
| 1   | The loop that makes a list    | List comprehensions                       | heavy    |
| 2   | Comprehensions that filter    | The `if` on the end, and when to stop     | standard |
| 3   | Dicts and sets, the same way  | Dict and set comprehensions               | standard |
| 4   | Taking things apart           | Unpacking, `*args`, `**kwargs`            | heavy    |
| 5   | What a `for` loop really does | Iterators, `iter()`, `next()`             | heavy    |
| 6   | Values made on demand         | Generators and `yield`                    | heavy    |
| 7   | A function with no name       | `lambda`, `sorted(key=)`, and when not to | standard |

Lesson 1 teaches the comprehension **as a rewrite of the accumulator pattern from Chapter 6
lesson 5**, side by side, three lines becoming one. It is never introduced as new syntax. It
is introduced as a shorter spelling of something they have written twenty times.

It also teaches when not to: a comprehension with two conditions and a nested loop is worse
than the loop it replaced. The rule given is that it should fit on one line and read as one
thought.

Lesson 5 explains a mechanism the learner has used since Chapter 6 without seeing it. This is
allowed and good — it is the reading-before-writing split again. Lesson 6 then makes it
useful, and Project 4 uses generators on a file too large to hold in memory, which is the
motivation that makes them stick.

## Chapter 14 — The standard library

_By the end: reach for what is already there instead of writing it._

| #   | Lesson               | The one thing                                     | Weight   |
| --- | -------------------- | ------------------------------------------------- | -------- |
| 1   | Dates and times      | `datetime`, and why timezones ruin everything     | heavy    |
| 2   | Better containers    | `collections` — `Counter`, `defaultdict`, `deque` | standard |
| 3   | Looping tools        | `itertools`, and the four worth knowing           | standard |
| 4   | Patterns in text     | `re`, and when a regex is the wrong answer        | heavy    |
| 5   | A real command line  | `argparse`                                        | standard |
| 6   | Print is not logging | `logging`, levels, and output that survives       | standard |

Lesson 1 is heavy because dates are genuinely hard, not because the syntax is. Naive versus
aware datetimes gets its own section, since it is the one that silently produces wrong
answers.

Lesson 4 teaches enough regex to be useful and then spends a section on when to use
`.split()` instead. A learner who leaves this lesson reaching for a regex to parse every
string has been made worse.

## Chapter 15 — Testing

_By the end: prove their code works, and keep it working._

| #   | Lesson                   | The one thing                                 | Weight   |
| --- | ------------------------ | --------------------------------------------- | -------- |
| 1   | Checking it yourself     | `assert`, and the test you already do by hand | standard |
| 2   | A real test runner       | `pytest`, and one file of tests               | standard |
| 3   | What is worth testing    | Edges, empties, and the bug you just fixed    | heavy    |
| 4   | Not repeating yourself   | Fixtures and `parametrize`                    | standard |
| 5   | Faking the outside world | Mocking files, time and randomness            | heavy    |
| 6   | Test first               | Writing the test before the code              | heavy    |

Lesson 1 starts from what the learner already does: run the program, look at the output,
decide it is right. A test is that, written down so the computer does it. **No new idea, just
automation of an old one.**

Lesson 3 is heavy because "what to test" is judgement, not syntax, and it is where testing
courses usually stop being useful. The rule taught: test the edges, test the empty case, and
write a test for every bug at the moment you fix it.

Lesson 6 teaches TDD as a tool rather than a religion, and Project 4 is built with it.

### ▲ Project 4 — Log analyser

---

# Part V — Advanced

Everything here is optional for employment and necessary for mastery. The tone shifts: the
learner is no longer a beginner and the lessons stop over-explaining.

## Chapter 16 — Functions as values

_By the end: read and write decorators without fear._

| #   | Lesson                         | The one thing                                      | Weight   |
| --- | ------------------------------ | -------------------------------------------------- | -------- |
| 1   | A function is a value          | Passing and returning functions                    | standard |
| 2   | A function that remembers      | Closures, and the variable that outlives its scope | heavy    |
| 3   | Wrapping a function            | Writing a decorator by hand                        | heavy    |
| 4   | The `@` is shorthand           | Decorator syntax, and `functools.wraps`            | standard |
| 5   | Decorators that take arguments | The third layer                                    | heavy    |
| 6   | Ready-made ones                | `cache`, `partial`, `reduce`                       | standard |

**Lesson 3 builds a decorator with no `@` in sight.** The learner writes a function that
takes a function and returns a new one, uses it manually, and only then is shown that `@` is
a shorter way to write the line they already wrote. A decorator taught syntax-first is magic.
Taught this way it is three things they already know, stacked.

Lesson 2 must come before lesson 3, because a decorator is a closure. Its `trace` shows the
enclosing variable still alive after the outer function returned.

## Chapter 17 — Types and contracts

_By the end: catch a class of bug before the program runs._

| #   | Lesson                    | The one thing                                     | Weight   |
| --- | ------------------------- | ------------------------------------------------- | -------- |
| 1   | Saying what you mean      | Type hints, and that Python ignores them          | standard |
| 2   | Typing containers         | `list[str]`, `dict[str, int]`, `Optional`, unions | standard |
| 3   | A checker that reads them | `mypy`, and reading its output                    | standard |
| 4   | Duck typing, written down | `Protocol`                                        | heavy    |
| 5   | Trusting the edges        | Validating data as it enters the program          | heavy    |

Lesson 1 must say plainly that hints do nothing at runtime. A learner who believes Python
enforces them has a dangerous wrong model. The value is the checker and the reader, and the
lesson says so.

Lesson 5 is the practical one and it connects to Chapter 10: types catch what you got wrong,
validation catches what the world got wrong. Both are needed and they are not the same job.

## Chapter 18 — Concurrency and speed

_By the end: know why a program is slow, and choose the right fix._

| #   | Lesson                   | The one thing                                       | Weight   |
| --- | ------------------------ | --------------------------------------------------- | -------- |
| 1   | Why programs wait        | I/O-bound versus CPU-bound. **The diagnosis**       | heavy    |
| 2   | Doing other work waiting | `async` / `await`                                   | heavy    |
| 3   | Many things at once      | `asyncio.gather`, and the limits                    | standard |
| 4   | Threads and the GIL      | What threads help with, and what they do not        | heavy    |
| 5   | Using every core         | `multiprocessing`, and the cost of moving data      | standard |
| 6   | Measure, then change     | Profiling, and the optimisation that made it slower | heavy    |

**Lesson 1 is the whole chapter.** Every wrong concurrency decision comes from skipping the
diagnosis. The lesson teaches one question — is this program waiting, or working? — and the
rest of the chapter is the two answers. A learner who leaves with only this lesson is still
better off than one who leaves knowing `async` syntax and nothing about when to use it.

Lesson 6 is last on purpose and it is the chapter's conscience. It shows a "faster" rewrite
that is measurably slower, which is the most useful thing a performance chapter can do.

### ★ Milestone 4 — Chapters 16–18

### ▲ Capstone — Link shortener

---

## What a learner can do, chapter by chapter

The same section the Linux roadmap carries. It is what stops a project or an exam from
assuming something not yet taught.

| After | They can                                                             |
| ----- | -------------------------------------------------------------------- |
| 1     | Run a script, print things, do arithmetic, read three kinds of error |
| 2     | Store values, convert types, ask the user a question                 |
| 3     | Do anything with text                                                |
| 4     | Branch. Programs stop being straight lines                           |
| 5     | Hold a collection, and reason about references                       |
| 6     | Loop. **This is the first point a real program is possible**         |
| 7     | Structure data properly, not with parallel lists                     |
| 8     | Factor a program into reusable pieces                                |
| 9     | Persist data. Programs stop forgetting                               |
| 10    | Fail gracefully and debug deliberately                               |
| 11    | Ship more than one file, with dependencies                           |
| 12    | Model a domain                                                       |
| 13    | Write idiomatic Python, and stream data too big for memory           |
| 14    | Stop reinventing what ships with the language                        |
| 15    | Prove it works, and refactor without fear                            |
| 16    | Read the library code they depend on                                 |
| 17    | Catch bugs before running, and defend program boundaries             |
| 18    | Diagnose slowness and fix the right thing                            |

### What they still cannot do after Chapter 18

Stated so nobody assumes the course covers it:

- Web frameworks. Django and Flask are named in the recap, never taught.
- Data science. NumPy, pandas and notebooks are a different course.
- Machine learning.
- Databases from Python. The SQL course teaches SQL; the `sqlite3` module is one lesson in
  Chapter 14 and not a substitute.
- Deployment beyond a package. No Docker, no cloud.

Each is a candidate for a later course on the `python` track.

---

## What the gates must enforce

Beyond everything in `CLAUDE.md`, which all still applies:

1. **No syntax before its lesson.** A gate walks the programme in order and fails the build
   when any code in any block uses syntax no earlier lesson introduced. This is the Python
   version of the existing command gate, and it is the most valuable gate in the course.
2. **Every `predict` precedes its `example`.** Checked within a lesson.
3. **Every trace is generated.** The build regenerates every `trace` from its snippet and
   fails on any difference from what is committed.
4. **Every `fix` block's traceback is real.** Run the broken code, compare the traceback.
5. **Every drill's own answer passes its own checks**, and every lab is completable by its
   own solution. Same as the existing courses.
6. **Weight matches shape.** A `heavy` lesson without a trace or with fewer than four
   exercises fails the build.
7. **Hint ladders never end in the answer.** The last hint of every ladder is checked against
   the accepted answer and must not contain it.
8. **No chapter is all one weight.**

---

## Build order

Content is worthless without the runtime, and the runtime is unverifiable without content.
Build in this order:

1. `packages/vpy` — Pyodide wrapper, synchronous `run()`, the tracer. See [engine.md](engine.md).
2. The block schema and `python-checks.ts` in `packages/curriculum`.
3. `PyConsole` and the block renderers in `apps/web`.
4. **Chapter 1, complete.** It is the reference chapter, exactly as Linux Chapter 1 is. Every
   later chapter is written against its voice.
5. The gates above, before Chapter 2. Gates written after the content always find work.
6. Chapters 2–6, then Milestone 1.
7. The project runner, then Project 1. Do not build the project runner earlier — Project 1 is
   the only thing that can tell you what it needs.
8. Everything else, in order.
