/**
 * Chapter 1, lesson 4 — comments.
 *
 * Light, and placed as the breather after the heaviest lesson in the chapter.
 * Pacing is a design decision here: a chapter may not be all one weight and a
 * gate checks it.
 *
 * The first draft of this lesson had **one** exercise. It now has three, and it
 * opens with the problem rather than the definition — a learner who has not yet
 * felt the pain of unreadable code has no reason to care what a comment is.
 *
 * It also carries the course's one legitimate form-based check. A comment
 * produces no output, so there is nothing behavioural to assert.
 */

import { definePythonLesson } from '../../../authoring';
import { codeUses, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'notes-to-yourself',
  title: 'Notes to yourself',
  summary:
    'Leave notes in your code that Python ignores, and switch lines off without deleting them.',
  minutes: 7,
  weight: 'light',
  objectives: [
    'Write a note that Python skips over',
    'Switch a line off without deleting it',
    'Know what belongs in a note and what is wasted words',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'The problem: code does not explain itself',
      body: [
        {
          type: 'paragraph',
          text: 'Here is a line from a real program.',
        },
        {
          type: 'terminal',
          lines: ['print(365 * 24 * 60)'],
        },
        {
          type: 'paragraph',
          text: 'You can see exactly what it does — it multiplies three numbers. What you cannot see is what it is **for**, or why those three numbers.',
        },
        {
          type: 'paragraph',
          text: 'You will come back to your own code in a month with no memory of writing it. That happens to everybody, and it is not a failure of memory. The code records what, and never why.',
        },
        {
          type: 'paragraph',
          text: 'So Python gives you somewhere to write the why, in the file, next to the code it explains.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'A note Python skips',
      code: '# How many minutes are in a year.\nprint(365 * 24 * 60)',
      output: '525600\n',
      note: [
        {
          type: 'paragraph',
          text: 'The first line did nothing. Python read it, saw the `#`, and moved straight to the next line.',
        },
        {
          type: 'paragraph',
          text: 'Anything after a `#` on a line is a **comment**. It is there for people, and Python never looks at it.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'write-a-comment',
      prompt:
        'Show the word Ready, with a note above it saying what the program does. The note can say anything.',
      solution: '# Tells the user we are ready to start.\nprint("Ready")',
      check: (context) =>
        succeeded(context) && printedExactly(context, 'Ready') && codeUses(context, /#/),
      hints: [
        'Two lines. Python will only act on one of them.',
        'A comment begins with a single character.',
        'That character is `#`. Everything after it on the line is ignored.',
      ],
      explain:
        'Notice the output did not change. Comments cost nothing at run time — there is no reason to be sparing with them.',
    },
    {
      kind: 'read',
      title: 'A note at the end of a line',
      body: [
        {
          type: 'paragraph',
          text: 'A `#` does not have to start the line. It can sit at the end of one, and only the part after it is ignored.',
        },
        {
          type: 'paragraph',
          text: 'That gives you a second, very practical use. Put a `#` in **front** of a working line and Python stops doing it — without you having to delete it and type it again later.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Both uses at once',
      code: 'print("kept")  # this still runs\n# print("skipped")',
      output: 'kept\n',
      note: [
        {
          type: 'paragraph',
          text: 'The first line ran, and the note after it was ignored. The second line did not run at all.',
        },
        {
          type: 'paragraph',
          text: 'Switching a line off like this is how you narrow down a problem: turn things off until it stops happening, and the last thing you turned off is where to look.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'switch-a-line-off',
      prompt:
        'Three lines print one, two and three. Stop the middle one from running, without deleting it.',
      starter: 'print("one")\nprint("two")\nprint("three")',
      solution: 'print("one")\n# print("two")\nprint("three")',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) && lines.length === 2 && lines[0] === 'one' && lines[1] === 'three'
        );
      },
      hints: [
        'You are not removing anything. The line stays in the file.',
        'You want Python to skip it, the way it skips a note.',
        'One character, added at the very start of that line.',
      ],
      explain:
        'This is the single most used debugging trick there is, and you now know it on day one.',
    },
    {
      kind: 'read',
      title: 'What is worth writing',
      body: [
        {
          type: 'paragraph',
          text: 'A comment earns its place by saying **why**. The code already says what.',
        },
        {
          type: 'table',
          headers: ['Wasted', 'Worth it'],
          rows: [
            ['`# print the total`', '`# Shown before the total so the user can check it.`'],
            ['`# multiply by 60`', '`# Sixty minutes in an hour.`'],
          ],
        },
        {
          type: 'paragraph',
          text: 'A comment that repeats the code is worse than none at all. It is one more thing to keep up to date, and when the code changes and the comment does not, it starts telling lies.',
        },
        {
          type: 'note',
          text: 'A stale comment is a real hazard. If you change a line, read the note above it.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'explain-the-numbers',
      prompt:
        'This works out the seconds in a day and shows the answer. Add a comment above it that explains what the numbers are, not what the line does.',
      starter: 'print(24 * 60 * 60)',
      solution: '# Hours in a day, times minutes, times seconds.\nprint(24 * 60 * 60)',
      check: (context) =>
        succeeded(context) && printedExactly(context, '86400') && codeUses(context, /#/),
      hints: [
        'The comment goes on its own line, above the code.',
        'Do not write "multiply three numbers" — that is visible already.',
        'Say what 24, 60 and 60 each are.',
      ],
      explain:
        'Someone reading `24 * 60 * 60` has to decode it. Someone reading your note does not, and that someone is usually you.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-runs',
          question: 'What does Python do with text after a `#`?',
          options: ['Shows it', 'Nothing at all', 'Runs it more slowly', 'Saves it to a file'],
          answer: 1,
          explain: 'It skips it. Comments exist entirely for people reading the code.',
        },
        {
          id: 'good-comment',
          question: 'Which comment is worth writing?',
          options: [
            '`# add one`',
            '`# this is a line of code`',
            '`# Ages are stored from zero, so shift by one.`',
            '`# print`',
          ],
          answer: 2,
          explain: 'The code already shows what happens. A comment earns its place by saying why.',
        },
        {
          id: 'comment-out',
          question: 'Why put a `#` in front of a working line?',
          options: [
            'To make it run faster',
            'To stop it running, without deleting it',
            'To mark it as important',
            'To show it twice',
          ],
          answer: 1,
          explain: 'Switching lines off one at a time is how you narrow down where a problem is.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'Anything after `#` on a line is a comment, and Python ignores it.',
          'A comment can be on its own line or at the end of one.',
          'Put a `#` in front of a line to switch it off without deleting it.',
          'Write why, not what. The code already says what.',
          'A comment that no longer matches its code is worse than no comment.',
        ],
        homework:
          'Open the file you wrote in lesson 1 and add a comment at the top saying what it is for. Then put a `#` in front of one of the print lines, run it, and watch that line stop happening. Take it off again.',
      },
    },
  ],
});
