/**
 * Chapter 3, lesson 3 — `len`, indexing and slicing.
 *
 * The heaviest lesson in the chapter, and the roadmap says why: counting from
 * zero and an excluded end are two separate counter-intuitions arriving in the
 * same twenty minutes.
 *
 * One picture carries both. Numbering the **gaps between** characters rather
 * than the characters themselves makes `word[0]` and `word[1:4]` two readings
 * of the same diagram, instead of two rules to remember separately. That is
 * the model taught here and every explanation refers back to it.
 *
 * **No trace, though the roadmap asked for one.** A trace shows values
 * changing under names, and nothing here changes: `word` is pointed once and
 * read six ways. The weight is earned with five exercises instead, which is
 * exactly the alternative the schema allows.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'reaching-into-text',
  title: 'Reaching into text',
  summary:
    'Take one character, or a run of them, out of a piece of text without disturbing the rest.',
  minutes: 19,
  weight: 'heavy',
  objectives: [
    'Find out how long a piece of text is',
    'Take a single character by its position',
    'Take a run of characters, from either end',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Part of a piece of text',
      body: [
        {
          type: 'paragraph',
          text: 'Until now a piece of text has been one thing. You made it, joined it, printed it, and never looked inside.',
        },
        {
          type: 'paragraph',
          text: 'Most real work with text is about a part of it. The initial of a name. The three letters after the dot in a filename. The year inside a reference code.',
        },
        {
          type: 'paragraph',
          text: 'A string is characters **in order**, and order is what makes this possible: every character has a position, and you can ask for one.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'How long, and what is where',
      code: 'word = "Python"\nprint(len(word))\nprint(word[0])\nprint(word[1])',
      output: '6\nP\ny\n',
      note: [
        {
          type: 'paragraph',
          text: '`len` gives the number of characters. Square brackets after a value ask for one of them by position.',
        },
        {
          type: 'paragraph',
          text: 'Read the last two lines again. Position `0` gave `P`, the **first** character. Position `1` gave the second.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Numbering the gaps',
      body: [
        {
          type: 'paragraph',
          text: 'Counting from zero looks like an off-by-one waiting to happen. It stops looking that way once you number the right thing.',
        },
        {
          type: 'paragraph',
          text: 'The numbers do not label the characters. They label the **gaps between** them, starting at the gap before the first character.',
        },
        {
          type: 'terminal',
          lines: [' P  y  t  h  o  n', '0  1  2  3  4  5  6'],
        },
        {
          type: 'paragraph',
          text: 'Now `word[0]` reads as: the character just after gap 0. That is `P`, and nothing about it is surprising.',
        },
        {
          type: 'paragraph',
          text: 'Six characters, seven gaps. Hold on to that picture — the second half of this lesson is the same diagram read a different way.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'two-initials',
      prompt:
        'Point `first` at Ada and `last` at Lovelace. Print the two initials joined into one word: `AL`',
      solution: 'first = "Ada"\nlast = "Lovelace"\nprint(first[0] + last[0])',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'first', 'Ada') &&
        holds(context, 'last', 'Lovelace') &&
        printedExactly(context, 'AL'),
      hints: [
        'One character out of each name, and the two joined together.',
        'Joining text is the `+` from Chapter 2. The brackets do the taking.',
        'The first character is at the gap before it, which is numbered 0.',
      ],
      explain:
        'Change either name and the initials follow. Typing `AL` yourself would have been shorter and would have stopped working the moment the names did.',
    },
    {
      kind: 'predict',
      code: 'word = "Python"\nprint(word[6])',
      question: 'The word has six characters and the diagram had a gap numbered 6. What happens?',
      options: [
        'It shows `n`',
        'It shows nothing',
        'It stops with an error',
        'It starts again at `P`',
      ],
      answer: 2,
      whenRight:
        'The last gap has no character after it, and there is nothing sensible to hand back.',
      whenWrong: 'Run it, then count the characters after gap 6 in the diagram two screens back.',
    },
    {
      kind: 'read',
      title: 'The last one is not the last number',
      body: [
        {
          type: 'paragraph',
          text: 'The message is `string index out of range`. Gap 6 exists — it is the one at the very end — but no character follows it.',
        },
        {
          type: 'paragraph',
          text: 'So for a word of six characters, the positions that work are 0 to 5. **The last position is always `len` minus one**, and that subtraction is where a great many bugs come from.',
        },
        {
          type: 'paragraph',
          text: 'Python offers a way out. A negative position counts from the right instead, so `-1` is the last character however long the text is.',
        },
        {
          type: 'terminal',
          lines: [' P   y   t   h   o   n', '-6  -5  -4  -3  -2  -1'],
        },
      ],
    },
    {
      kind: 'example',
      title: 'Two ways to reach the end',
      code: 'word = "Python"\nprint(word[len(word) - 1])\nprint(word[-1])\nprint(word[-2])',
      output: 'n\nn\no\n',
      note: [
        {
          type: 'paragraph',
          text: 'The first two lines do the same thing. The second says what it means, and cannot be got wrong by one.',
        },
        {
          type: 'paragraph',
          text: 'There is no `-0`, because `0` already means the first character. Counting from the right starts at `-1`.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'last-character',
      prompt: 'Point `word` at Lovelace and print its last character.',
      solution: 'word = "Lovelace"\nprint(word[-1])',
      check: (context) =>
        succeeded(context) && holds(context, 'word', 'Lovelace') && printedExactly(context, 'e'),
      hints: [
        'Either route works: count from the right, or work the position out from the length.',
        'Counting from the right is shorter and does not need the length at all.',
        'Do not type 7. The answer should still work if the name gets longer.',
      ],
      explain:
        'Both spellings are correct. The negative one is preferred because it says "the last one" rather than describing where the last one happens to be.',
    },
    {
      kind: 'read',
      title: 'Asking for a run of characters',
      body: [
        {
          type: 'paragraph',
          text: 'One character at a time is rarely what you want. A **slice** takes a run of them, and it is written with two numbers and a colon.',
        },
        {
          type: 'paragraph',
          text: 'Here is where the gap picture pays for itself. A slice is everything **between two gaps**.',
        },
        {
          type: 'terminal',
          lines: [' P  y  t  h  o  n', '0  1  2  3  4  5  6'],
        },
        {
          type: 'paragraph',
          text: '`word[1:4]` is everything between gap 1 and gap 4. Read it straight off the diagram: `y`, `t`, `h`.',
        },
        {
          type: 'paragraph',
          text: 'Leave a number out and Python uses the end it is nearest. `word[2:]` runs from gap 2 to the end, and `word[:2]` runs from the start to gap 2.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Slices, four ways',
      code: 'word = "Python"\nprint(word[0:3])\nprint(word[2:])\nprint(word[:2])\nprint(word[:])',
      output: 'Pyt\nthon\nPy\nPython\n',
      note: [
        {
          type: 'paragraph',
          text: 'Notice the arithmetic: gap 0 to gap 3 gave three characters, and gap 2 to gap 6 gave four. **The length of a slice is the difference between the two numbers.**',
        },
        {
          type: 'paragraph',
          text: 'That is only true because the numbers count gaps. It is the most useful thing on this screen.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'word = "Python"\nprint(word[1:4])',
      question: 'How many characters does this print?',
      options: ['4', '3', '2', '6'],
      answer: 1,
      whenRight: 'Gap 4 minus gap 1 is three, and the subtraction is the whole rule.',
      whenWrong:
        'Run it and count what comes out. Then find gap 1 and gap 4 on the diagram and count what sits between them.',
    },
    {
      kind: 'read',
      title: 'Why the second number feels wrong',
      body: [
        {
          type: 'paragraph',
          text: 'Almost everyone reads `word[1:4]` as "characters 1 to 4" and expects four of them. Under the gap reading there is nothing to explain: it is the span from gap 1 to gap 4.',
        },
        {
          type: 'paragraph',
          text: 'Two things fall out of it for free, and both are worth having.',
        },
        {
          type: 'list',
          items: [
            'The length of a slice is the second number minus the first.',
            '`word[:3]` and `word[3:]` split the text in two with nothing lost and nothing repeated.',
          ],
        },
        {
          type: 'note',
          text: 'A slice that asks for more than exists does not fail. `word[2:99]` gives everything from gap 2 onwards, unlike a single position, which stops with an `IndexError`.',
        },
      ],
    },
    {
      kind: 'reference',
      title: 'Reaching in',
      rows: [
        { syntax: '`len(text)`', meaning: 'How many characters there are.' },
        { syntax: '`text[0]`', meaning: 'The first character. The one after gap 0.' },
        { syntax: '`text[-1]`', meaning: 'The last character, counting from the right.' },
        { syntax: '`text[1:4]`', meaning: 'Between gap 1 and gap 4. Three characters.' },
        { syntax: '`text[2:]`', meaning: 'From gap 2 to the end.' },
        { syntax: '`text[:2]`', meaning: 'From the start to gap 2.' },
        { syntax: '`text[-3:]`', meaning: 'The last three characters.' },
      ],
    },
    {
      kind: 'drill',
      id: 'file-extension',
      prompt: 'Point `filename` at `report.txt` and print only the three-letter extension: `txt`',
      solution: 'filename = "report.txt"\nprint(filename[-3:])',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'filename', 'report.txt') &&
        printedExactly(context, 'txt'),
      hints: [
        'A slice with one of its two numbers left out.',
        'You want the end of the text, so the number you give is where it starts.',
        'Counting from the right needs no knowledge of how long the name is.',
      ],
      explain:
        'Counting from the right means this works for `notes.txt` and `a.txt` alike. Counting from the left would have needed a different number for each.',
    },
    {
      kind: 'drill',
      id: 'year-from-code',
      prompt: 'Point `code` at `PY-2026-13` and print only the year: `2026`',
      solution: 'code = "PY-2026-13"\nprint(code[3:7])',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'code', 'PY-2026-13') &&
        printedExactly(context, '2026'),
      hints: [
        'Both numbers are needed this time, because the year is in the middle.',
        'Count the gaps from the left: `P`, `Y` and the dash come before the year starts.',
        'Four characters means the two numbers differ by four.',
      ],
      explain:
        'You worked out the second number by adding the length to the first, rather than by counting to the last character. That is the gap reading doing its job.',
    },
    {
      kind: 'fix',
      id: 'off-by-one-slice',
      broken: 'name = "Lovelace"\nprint(name[0:3])',
      // Runs, and is short by one. The classic slice mistake.
      wrongOutput: 'Lov\n',
      goal: 'Make it show: Love',
      solution: 'name = "Lovelace"\nprint(name[0:4])',
      check: (context) =>
        succeeded(context) && holds(context, 'name', 'Lovelace') && printedExactly(context, 'Love'),
      hints: [
        'Three characters came out and four were wanted.',
        'The length of a slice is the difference between its two numbers.',
        'Only one of the two numbers is wrong, and it is not the first.',
      ],
      explain:
        'This is the off-by-one the gap picture exists to prevent. Ask "how many do I want" and add it to the first number, rather than counting to the last character you can see.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'first-position',
          question: 'Which position holds the first character of a string?',
          options: ['`1`', '`0`', '`-1`', 'It depends on the length'],
          answer: 1,
          explain: 'It is the character after gap 0.',
        },
        {
          id: 'last-position-number',
          question: 'A word has 9 characters. Which is the highest position that works?',
          options: ['`9`', '`10`', '`8`', '`-9`'],
          answer: 2,
          explain: 'Positions run from 0, so the last one is always the length minus one.',
        },
        {
          id: 'slice-length',
          question: 'How many characters does `text[4:9]` give?',
          options: ['5', '6', '4', '9'],
          answer: 0,
          explain: 'The second number minus the first. That is what counting gaps buys you.',
        },
        {
          id: 'slice-vs-index-overrun',
          question: 'What is the difference between `text[99]` and `text[99:]` on short text?',
          options: [
            'They both stop with an IndexError',
            'They both give empty text',
            'The first stops with an error, the second gives empty text',
            'The first gives empty text, the second stops with an error',
          ],
          answer: 2,
          explain:
            'A single position must exist. A slice takes whatever part of the range is really there.',
        },
        {
          id: 'split-in-two',
          question: 'Which pair splits `text` in two with nothing lost and nothing repeated?',
          options: [
            '`text[:3]` and `text[4:]`',
            '`text[:3]` and `text[3:]`',
            '`text[:4]` and `text[3:]`',
            '`text[0:3]` and `text[0:]`',
          ],
          answer: 1,
          explain: 'Both meet at gap 3, so every character is on exactly one side of it.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          '`len(text)` is how many characters there are.',
          'Positions number the **gaps between** characters, starting at 0 before the first.',
          '`text[0]` is the character after gap 0, so the last one is at `len - 1`.',
          'A negative position counts from the right. `-1` is the last character.',
          '`text[1:4]` is everything between gap 1 and gap 4, so its length is `4 - 1`.',
          'Leave a number out and Python uses the nearest end.',
          'A position that does not exist raises `IndexError`; a slice past the end does not.',
        ],
        homework:
          'On your own machine, point a name at your own full name and print, on separate lines: its length, its first character, its last character, and everything up to the space. Then work out what the position of the space is and check you were right.',
      },
    },
  ],
});
