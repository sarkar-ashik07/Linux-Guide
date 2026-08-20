/**
 * Chapter 3's test.
 *
 * Ten questions and a program. Nothing here repeats a question the chapter
 * already asked — a gate checks both the wording and the ids — so each one
 * comes at a familiar idea from a direction the lessons did not use.
 *
 * The lab is the chapter in one program: text arrives untidy from a person,
 * gets cleaned, gets a part taken out of it, and gets rebuilt into a sentence.
 * The goals compose, and the middle of the chain is where a Chapter 3 mistake
 * shows: slice before trimming and the positions are all wrong.
 */

import { holds, printed, succeeded } from '../../../python-checks';
import type { PythonChapterTestInput } from '../../../python-types';

const test: PythonChapterTestInput = {
  questions: [
    {
      id: 'test-newline-in-source',
      question: 'What stops you pressing Enter in the middle of a normal string?',
      options: [
        'Nothing — it works',
        'The string becomes two strings',
        'Python silently inserts a space',
        'Python reaches the end of the line with the string unclosed',
      ],
      answer: 3,
      explain: 'A normal string must open and close on one line, so it stops with a `SyntaxError`.',
    },
    {
      id: 'test-escape-count',
      question: 'How many characters are in `"a\\tb\\tc"`?',
      options: ['5', '7', '3', '9'],
      answer: 0,
      explain: 'Three letters and two tabs. Each escape is typed as two keys and stored as one.',
    },
    {
      id: 'test-literal-backslash',
      question: 'You want to print `C:\\Users`. What do you write between the quotes?',
      options: ['`C:\\Users`', '`C:/Users`', '`C:\\\\Users`', '`C:\\"Users`'],
      answer: 2,
      explain: 'A backslash that means itself is doubled. Otherwise `\\U` is read as an escape.',
    },
    {
      id: 'test-fstring-expression',
      question: 'What does `print(f"{2 + 3} items")` show?',
      options: ['`2 + 3 items`', '`{2 + 3} items`', '`5 items`', 'An error'],
      answer: 2,
      explain: 'The inside of a slot is worked out first, and the answer is what goes in.',
    },
    {
      id: 'test-decimal-places',
      question: 'You have `total = 7.5` and want the text `7.50`. Which slot does it?',
      options: ['`{total:.2f}`', '`{total.2}`', '`{total:2}`', '`{2f:total}`'],
      answer: 0,
      explain:
        'A colon, then the instruction. Two digits after the dot, shown as a number with a dot.',
    },
    {
      id: 'test-negative-slice',
      question: 'For `word = "printer"`, what is `word[-3:]`?',
      options: ['`ter`', '`pri`', '`nter`', '`t`'],
      answer: 0,
      explain: 'Start three from the right and run to the end.',
    },
    {
      id: 'test-slice-arithmetic',
      question: 'You want six characters starting at position 2. Which slice is it?',
      options: ['`text[2:6]`', '`text[2:8]`', '`text[2:7]`', '`text[6:2]`'],
      answer: 1,
      explain: 'The length is the second number minus the first, so 2 plus 6 is 8.',
    },
    {
      id: 'test-method-result',
      question: 'What does `"  Ada  ".strip().lower()` give?',
      options: ['`ada`', '`  ada  `', '`Ada`', 'An error'],
      answer: 0,
      explain: 'The first method hands back trimmed text and the second lowers that.',
    },
    {
      id: 'test-mutation-attempt',
      question: 'Which of these actually changes what `word` points at?',
      options: [
        '`word.upper()`',
        '`word[0] = "X"`',
        '`word.replace("a", "b")`',
        '`word = word.upper()`',
      ],
      answer: 3,
      explain:
        'Only an arrow moves a name. The other three either discard the result or are refused.',
    },
    {
      id: 'test-shared-value',
      question: 'Why can text handed to you never change under your feet?',
      options: [
        'Python copies it whenever it is passed',
        'Only one name may point at it',
        'Nothing can alter a piece of text once it exists',
        'It is checked every time it is read',
      ],
      answer: 2,
      explain: 'Immutability, not copying. A second name is another way to reach the same value.',
    },
  ],
  lab: {
    brief: [
      {
        type: 'paragraph',
        text: 'A booking reference arrives from a web form, and people type them however they like. Write the whole of a program that tidies one and reports on it.',
      },
      {
        type: 'paragraph',
        text: 'A reference looks like `PY-2026-13`, and the four digits in the middle are the year. The sandbox answers with `  py-2026-13  ` — two spaces at each end and all lower case.',
      },
      {
        type: 'paragraph',
        text: 'The line you print must read: `Booking PY-2026-13 was made in 2026`',
      },
    ],
    stdin: ['  py-2026-13  '],
    objectives: [
      {
        id: 'lab-keeps-the-raw-answer',
        text: '`raw` holds exactly what the person typed, spaces and all.',
        check: (context) => holds(context, 'raw', '  py-2026-13  '),
      },
      {
        id: 'lab-tidies-it',
        text: '`ref` holds the trimmed, upper-case version.',
        check: (context) => holds(context, 'ref', 'PY-2026-13'),
      },
      {
        id: 'lab-takes-the-year',
        text: '`year` holds the four year characters, taken out of `ref`.',
        check: (context) => holds(context, 'year', '2026'),
      },
      {
        id: 'lab-builds-the-sentence',
        text: '`label` holds the sentence, with both values in it.',
        check: (context) => holds(context, 'label', 'Booking PY-2026-13 was made in 2026'),
      },
      {
        id: 'lab-prints-it',
        text: 'The program prints that sentence.',
        check: (context) =>
          succeeded(context) && printed(context, 'Booking PY-2026-13 was made in 2026'),
      },
    ],
    solution: [
      'raw = input("Reference: ")',
      'ref = raw.strip().upper()',
      'year = ref[3:7]',
      'label = f"Booking {ref} was made in {year}"',
      'print(label)',
    ],
  },
};

export default test;
