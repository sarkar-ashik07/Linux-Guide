/**
 * Chapter 1 test.
 *
 * Questions **and** a terminal stage. The lab is required, and the reason is
 * the one CLAUDE.md already gives for the other courses: without it the test
 * grades recall, and recall is not what this chapter claims to teach. A learner
 * who can pick the right answer about `print` and cannot write one has not
 * finished Chapter 1.
 *
 * The bar is every answer right and every goal done, with unlimited retakes,
 * reshuffled each time.
 *
 * **Nothing here is copied from a lesson.** The questions ask the same ideas
 * from a different angle, because a repeated question at a hundred percent bar
 * is a free pass. The lab composes: goal three needs the comment habit from
 * lesson 3 and the arithmetic from lesson 4 in the same program.
 */

import { codeUses, printedLines, succeeded } from '../../../python-checks';
import type { PythonChapterTestInput } from '../../../python-types';

const test: PythonChapterTestInput = {
  questions: [
    {
      id: 'order-of-lines',
      question: 'A file has `print("b")` on line 1 and `print("a")` on line 2. What appears first?',
      options: ['a', 'b', 'Both at once', 'Neither, it is an error'],
      answer: 1,
      explain: 'Python works from the top down. The order on screen is the order in the file.',
    },
    {
      id: 'quotes-make-text',
      question: 'What is the difference between `print(day)` and `print("day")`?',
      options: [
        'The first looks up a name, the second prints the word',
        'They do the same thing',
        'The first is faster',
        'The second is not valid Python',
      ],
      answer: 0,
      explain:
        'Quotes are what make something text. Without them Python goes looking for something by that name.',
    },
    {
      id: 'traceback-order',
      question:
        'You have a traceback five lines long. Where is the plain description of the problem?',
      options: ['On the first line', 'On the middle line', 'On the last line', 'It is not there'],
      answer: 2,
      explain: 'The last line names the problem. The lines above it say where it happened.',
    },
    {
      id: 'identify-the-error',
      question: 'You run `print("total: " + 5)` and Python stops. Which error is it?',
      options: ['NameError', 'SyntaxError', 'ValueError', 'TypeError'],
      answer: 3,
      explain: 'You asked Python to join text to a number, which is not something it will do.',
    },
    {
      id: 'syntax-runs-nothing-test',
      question: 'Which error means that none of your program ran at all?',
      options: ['NameError', 'TypeError', 'SyntaxError', 'They all do'],
      answer: 2,
      explain:
        'A `SyntaxError` is found before the program starts. The other two happen partway through.',
    },
    {
      id: 'comment-effect',
      question: 'What happens to `print("hi")` if you put a `#` in front of it?',
      options: [
        'It prints a `#`',
        'Nothing runs on that line',
        'It prints twice',
        'It is an error',
      ],
      answer: 1,
      explain:
        'Everything after a `#` is ignored, which makes it a quick way to switch a line off.',
    },
    {
      id: 'division-result',
      question: 'What does `print(12 / 4)` show?',
      options: ['3.0', '3', '4', '48'],
      answer: 0,
      explain: 'Division always produces a number with a decimal point, even when it is exact.',
    },
    {
      id: 'whole-and-remainder',
      question: 'Which pair of symbols gives you the whole part and then the leftover?',
      options: ['`/` and `*`', '`%` and `**`', '`**` and `//`', '`//` and `%`'],
      answer: 3,
      explain: '`//` throws away the fraction and `%` gives what was left over.',
    },
    {
      id: 'brackets-order',
      question: 'What does `print(1 + 2 * 3)` show?',
      options: ['9', '7', '6', '123'],
      answer: 1,
      explain: 'Multiplication happens before addition, so it is 1 plus 6.',
    },
    {
      id: 'float-trust',
      question: 'Why should you avoid decimal arithmetic for money?',
      options: [
        'Python cannot show a currency symbol',
        'It is too slow',
        'The last digits are slightly inexact',
        'Money must be text',
      ],
      answer: 2,
      explain:
        'Fractions are stored in binary, and most decimals have no exact binary form. Small errors accumulate.',
    },
  ],
  lab: {
    brief: [
      {
        type: 'paragraph',
        text: 'One program, built up in three steps. Everything you need is from this chapter.',
      },
      {
        type: 'paragraph',
        text: 'Write it in the console beside this page. Each goal builds on the one before it, so keep what you have written and add to it.',
      },
    ],
    objectives: [
      {
        id: 'prints-a-heading',
        text: 'Print a line that says exactly: Shopping',
        check: (context) => succeeded(context) && printedLines(context)[0] === 'Shopping',
      },
      {
        id: 'prints-the-total',
        text: 'On the next line, print the total cost of 3 items at 4 each. Let Python do the sum.',
        check: (context) => succeeded(context) && printedLines(context)[1] === '12',
      },
      {
        id: 'prints-the-share',
        text: 'On the third line, print that total split between 8 people.',
        check: (context) => succeeded(context) && printedLines(context)[2] === '1.5',
      },
      {
        id: 'explains-itself',
        text: 'Add a comment somewhere in the program saying what it works out.',
        check: (context) => codeUses(context, /#/),
      },
      {
        id: 'runs-clean',
        text: 'The whole program runs with no error, and prints exactly three lines.',
        check: (context) => succeeded(context) && printedLines(context).length === 3,
      },
    ],
    solution: [
      '# Works out what each person owes for the shopping.',
      'print("Shopping")',
      'print(3 * 4)',
      'print(3 * 4 / 8)',
    ],
  },
};

export default test;
