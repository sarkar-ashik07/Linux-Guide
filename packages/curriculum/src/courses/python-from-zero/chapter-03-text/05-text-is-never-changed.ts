/**
 * Chapter 3, lesson 5 — immutability.
 *
 * The first appearance of a theme the course returns to twice more: some
 * values can be changed in place and some cannot. It is planted here, paid off
 * in Chapter 5 when lists turn out to behave the opposite way, and completed in
 * Chapter 7.
 *
 * Lesson 4 already showed that `.upper()` leaves its text alone. That is the
 * symptom. This lesson gives the cause, and the cause matters because it is
 * the difference between "methods are written oddly" and "a string cannot be
 * edited, so everything that looks like editing is really building".
 *
 * The trace here is the one place in Chapter 3 a trace earns its keep: two
 * names pointing at one value, and only one of them moving.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'text-is-never-changed',
  title: 'Text is never changed',
  summary: 'Find out why every way of changing text builds a new one, and what that buys you.',
  minutes: 17,
  weight: 'heavy',
  objectives: [
    'Explain why a character cannot be replaced in place',
    'Build a changed version out of the parts you want',
    'Say what happens when two names point at one piece of text',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Reading worked. Does writing?',
      body: [
        {
          type: 'paragraph',
          text: 'Lesson 3 gave you `word[0]` to read the first character. That looks like half of something.',
        },
        {
          type: 'paragraph',
          text: 'Chapter 2 taught that a name on the left of an arrow is an instruction and a name on the right is a question. `word[0]` on the right asked a question and got an answer.',
        },
        {
          type: 'paragraph',
          text: 'So the obvious next move is to put it on the left. Decide what you think that does.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'word = "cat"\nword[0] = "b"\nprint(word)',
      question: 'Position 0 exists and `"b"` is a perfectly good character. What happens?',
      options: ['It shows `bat`', 'It shows `cat`', 'It stops with an error', 'It shows `b`'],
      answer: 2,
      whenRight:
        'Reading a position and writing to one are not two halves of the same thing, and the next screen says why.',
      whenWrong: 'Run it and read the message. The word after `object` is the one to notice.',
    },
    {
      kind: 'example',
      title: 'What Python says',
      code: 'word = "cat"\nword[0] = "b"\nprint(word)',
      output: '',
      raises: {
        type: 'TypeError',
        traceback:
          'Traceback (most recent call last):\n  File "<lesson>", line 2, in <module>\nTypeError: \'str\' object does not support item assignment\n',
      },
      note: [
        {
          type: 'paragraph',
          text: '**item assignment** is the name for putting something at a position. A `str` does not support it, and no `str` ever will.',
        },
        {
          type: 'paragraph',
          text: 'This is not a missing feature. It is a decision about what a piece of text is.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Made once, and never altered',
      body: [
        {
          type: 'paragraph',
          text: 'A piece of text in Python is **immutable**: once it exists, nothing can change it. Not a method, not a position, not anything.',
        },
        {
          type: 'paragraph',
          text: 'That explains everything lesson 4 showed. `name.upper()` did not refuse to change `name` out of politeness. It could not, so it built a new piece of text and handed that back instead.',
        },
        {
          type: 'table',
          headers: ['What it looks like', 'What really happens'],
          rows: [
            ['`name.upper()` changes the text', 'A new piece of text is made'],
            ['`replace` edits in place', 'A new piece of text is made'],
            ['`word[0] = "b"` edits one character', 'Refused. Nothing can edit a string'],
          ],
        },
        {
          type: 'paragraph',
          text: 'So the question is never "how do I change this text". It is always "what do I want the new text to be made of".',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'build-instead-of-edit',
      broken: 'word = "cat"\nword[0] = "b"\nprint(word)',
      traceback:
        'Traceback (most recent call last):\n  File "<lesson>", line 2, in <module>\nTypeError: \'str\' object does not support item assignment\n',
      goal: 'Make it show: bat',
      solution: 'word = "cat"\nword = "b" + word[1:]\nprint(word)',
      check: (context) =>
        succeeded(context) && holds(context, 'word', 'bat') && printedExactly(context, 'bat'),
      hints: [
        'Nothing can edit the text, so line 2 has to build a different one.',
        'The new text is a `b` followed by everything after the first character.',
        'Lesson 3 gave you a way to say "everything from position 1 onwards".',
      ],
      explain:
        'You did not change `cat`. You built `bat` out of a new letter and a slice of the old one, and then pointed the name at it. Every edit to text in Python is that shape underneath.',
    },
    {
      kind: 'read',
      title: 'Building instead of editing',
      body: [
        {
          type: 'paragraph',
          text: 'The pattern is worth naming, because you will use it constantly: **take the parts you want, join them to the parts you are adding, point a name at the result.**',
        },
        {
          type: 'paragraph',
          text: 'Slices are what take the parts. Joining or an f-string puts them together. The arrow keeps the answer.',
        },
        {
          type: 'note',
          text: 'When a method does what you want, use the method. `word.replace("c", "b")` is clearer than a slice. The slice is for the times nothing fits.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'mask-a-code',
      prompt:
        'Point `code` at `AB-1234`. Point `masked` at a version whose last four characters are `****`, and print it. `code` must be untouched at the end.',
      solution: 'code = "AB-1234"\nmasked = code[:3] + "****"\nprint(masked)',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'code', 'AB-1234') &&
        holds(context, 'masked', 'AB-****') &&
        printedExactly(context, 'AB-****'),
      hints: [
        'Keep the first three characters and add four stars.',
        'A slice takes the part you are keeping, and `+` joins the stars on.',
        'Two names at the end, both usable. Nothing you write should point `code` anywhere new.',
      ],
      explain:
        'This is how any masking, redacting or trimming is done. The original stays available, which is what lets you show one version and store another.',
    },
    {
      kind: 'read',
      title: 'Two names, one piece of text',
      body: [
        {
          type: 'paragraph',
          text: 'Now the part that makes immutability worth having rather than merely true.',
        },
        {
          type: 'paragraph',
          text: 'Nothing stops two names pointing at the same value. `b = a` does not copy anything — it points a second name at the thing `a` is already pointing at.',
        },
        {
          type: 'paragraph',
          text: 'In a language where text can be edited, that is a trap: change it through one name and the other name sees the change, because there was only ever one piece of text.',
        },
        {
          type: 'paragraph',
          text: 'Step through this and watch which name moves.',
        },
      ],
    },
    {
      kind: 'trace',
      intro: [
        {
          type: 'paragraph',
          text: 'The panel shows what exists **before** each line runs. Watch `b` from the moment it appears.',
        },
      ],
      code: 'a = "hi"\nb = a\na = a.upper()\nprint(b)',
      steps: [
        { line: 1, state: {}, note: 'Nothing yet.' },
        { line: 2, state: { a: "'hi'" }, note: 'a points at the text hi.' },
        {
          line: 3,
          state: { a: "'hi'", b: "'hi'" },
          note: 'b was pointed at the same value. Nothing was copied.',
        },
        {
          line: 4,
          state: { a: "'HI'", b: "'hi'" },
          note: 'Line 3 built a new piece of text and re-pointed a. b never moved.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'What the trace showed',
      body: [
        {
          type: 'paragraph',
          text: 'Line 3 did two things, and neither was editing. It built `HI`, and it pointed `a` at the new value. `b` was never mentioned, so `b` did not move.',
        },
        {
          type: 'paragraph',
          text: 'That is the guarantee. **A piece of text handed to you cannot change under your feet.** Whoever else holds a name for it, whatever they do with it, the value you were given stays what it was.',
        },
        {
          type: 'paragraph',
          text: 'You will meet the other kind in Chapter 5. Lists can be edited in place, and everything on this screen stops being true for them — which is exactly why it is worth understanding now, while there is only one rule.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'prove-it-yourself',
      prompt:
        'Point `a` at hello. Point `b` at `a`. Then point `a` at its upper-case version. Print `a` on one line and `b` on the next.',
      solution: 'a = "hello"\nb = a\na = a.upper()\nprint(a)\nprint(b)',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          holds(context, 'a', 'HELLO') &&
          holds(context, 'b', 'hello') &&
          lines.length === 2 &&
          lines[0] === 'HELLO' &&
          lines[1] === 'hello'
        );
      },
      hints: [
        'Five lines, and the third is the one that changes something.',
        '`b = a` is a second name for one value, not a second value.',
        'Do not point `b` at anything after line 2. It should end up untouched.',
      ],
      explain:
        'You have just proved the guarantee for yourself rather than taking it on trust. Try the same shape again in Chapter 5 with a list and watch it come out differently.',
    },
    {
      kind: 'read',
      title: 'Why give up editing at all',
      body: [
        {
          type: 'paragraph',
          text: 'Giving something up usually buys something. Here it buys three things.',
        },
        {
          type: 'list',
          items: [
            'Text can be shared freely. Passing it somewhere cannot come back changed.',
            'A name only changes when **you** point it somewhere, so a value never surprises you.',
            'Python can reuse identical text behind the scenes, because nothing can tell the difference.',
          ],
        },
        {
          type: 'paragraph',
          text: 'The cost is that building a changed version makes a new value each time. For the sizes in this course that is free, and Chapter 7 shows what to do when it is not.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'tidy-a-filename',
      prompt:
        'Point `raw` at `  report.TXT  ` — two spaces at each end. Point `clean` at a trimmed, lower-case version with `.txt` swapped for `.md`, and print it. `raw` must be untouched.',
      solution:
        'raw = "  report.TXT  "\nclean = raw.strip().lower().replace(".txt", ".md")\nprint(clean)',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'raw', '  report.TXT  ') &&
        holds(context, 'clean', 'report.md') &&
        printedExactly(context, 'report.md'),
      hints: [
        'Three jobs, and each one hands back a new piece of text for the next to work on.',
        'The order matters: the extension is upper case until something lowers it.',
        'You can write it as one line of dots, or as three lines each pointing a name. Both are correct.',
      ],
      explain:
        'Each method handed its answer straight to the next. Nothing was edited at any point, and `raw` came through unchanged — which is what lets you keep the original for a log or an error message.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'why-item-assignment-fails',
          question: 'Why does `word[0] = "b"` raise a `TypeError`?',
          options: [
            'Position 0 does not exist',
            '`"b"` is the wrong type',
            'A string cannot be changed once it exists',
            'The name must be on the right of the arrow',
          ],
          answer: 2,
          explain: 'Nothing can edit a string, so there is no such thing as setting one character.',
        },
        {
          id: 'immutable-meaning',
          question: 'What does it mean that text is immutable?',
          options: [
            'It cannot be printed twice',
            'Once made, nothing can alter it',
            'It cannot be given a name',
            'It must be written in capitals',
          ],
          answer: 1,
          explain: 'Every method that appears to change text is really building a new piece of it.',
        },
        {
          id: 'two-names-one-value',
          question: 'After `a = "hi"` and `b = a` and `a = a.upper()`, what does `b` hold?',
          options: ['`HI`', '`hi`', 'Nothing', 'Both'],
          answer: 1,
          explain:
            'The third line re-pointed `a` only. `b` still points at the value it was given.',
        },
        {
          id: 'how-to-change',
          question: 'You want `"cat"` to become `"cot"`. What actually happens?',
          options: [
            'The middle character is overwritten',
            'A new piece of text is built and a name is pointed at it',
            'Python edits it and returns nothing',
            'It cannot be done',
          ],
          answer: 1,
          explain:
            'Whether you use `replace` or slices, the result is a new value that a name is then pointed at.',
        },
        {
          id: 'what-immutability-buys',
          question: 'What does immutability guarantee you?',
          options: [
            'Text is faster to print',
            'Text uses less memory',
            'Text handed to you cannot change under your feet',
            'Text is always in order',
          ],
          answer: 2,
          explain: 'A value only ever changes because you pointed a name somewhere new.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A piece of text is **immutable** — once made, nothing can alter it.',
          '`word[0] = "b"` raises a `TypeError`, because a string has no item assignment.',
          'Every method that looks like editing is building a new piece of text.',
          'To change text: take the parts you want, join what you are adding, point a name at it.',
          '`b = a` gives one value two names. Nothing is copied.',
          'Re-pointing one name never moves the other, so a value cannot change under your feet.',
          'Chapter 5 introduces the other kind, where this stops being true.',
        ],
        homework:
          'On your own machine, point a name at a sentence and point a second name at the first. Change the first to upper case, print both, and confirm the second is untouched. Then write a line that replaces only the last character of the sentence with a full stop, using a slice.',
      },
    },
  ],
});
