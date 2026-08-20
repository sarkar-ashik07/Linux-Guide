/**
 * Chapter 2's test.
 *
 * Ten questions and a program. The bar is every answer right and every goal
 * met, so nothing here may repeat a question the chapter already asked — a gate
 * checks the text and the ids of both.
 *
 * The lab is the first thing in the course that is a whole program rather than
 * an exercise: it asks, it converts, it works something out, and it reports.
 * Its goals compose, and the middle of the chain is where a chapter-2 mistake
 * shows up — leave the count as text and the multiplication stops.
 */

import { holds, holdsNearly, holdsType, printed, succeeded } from '../../../python-checks';
import type { PythonChapterTestInput } from '../../../python-types';

const test: PythonChapterTestInput = {
  questions: [
    {
      id: 'test-arrow-direction',
      question: 'In `total = price * 4`, which happens first?',
      options: [
        'The name `total` is created empty',
        'Python checks that both sides match',
        'Nothing, until `total` is used',
        'The multiplication is worked out',
      ],
      answer: 3,
      explain: 'Right-hand side first, then the name is pointed at the result.',
    },
    {
      id: 'test-reassign-loses-old',
      question: 'A name is pointed at 5, then at 9. What can you do to get the 5 back?',
      options: [
        'Nothing — it is gone unless another name was pointed at it',
        'Ask Python for the previous value',
        'Subtract the difference',
        'Point the name at itself',
      ],
      answer: 0,
      explain: 'There is no history. Keeping an old value means naming it before you replace it.',
    },
    {
      id: 'test-type-of-division',
      question: 'What does `print(type(9 / 3))` show?',
      options: ["`<class 'int'>`", "`<class 'str'>`", "`<class 'float'>`", 'An error'],
      answer: 2,
      explain: 'Division always produces a float, even when the answer divides evenly.',
    },
    {
      id: 'test-plus-on-text',
      question: 'What does `print("7" + "7")` show?',
      options: ['`14`', '`77`', 'An error', '`7 7`'],
      answer: 1,
      explain: 'Between two pieces of text, `+` joins rather than adds.',
    },
    {
      id: 'test-converter-returns',
      question: 'What does `str(4)` do to the number 4?',
      options: [
        'Changes it into text',
        'Deletes it',
        'Adds quotes to it in place',
        'Nothing — it makes a separate text value',
      ],
      answer: 3,
      explain: 'A converter produces a new value. The original is untouched.',
    },
    {
      id: 'test-int-of-float',
      question: 'What is `int(7.99)`?',
      options: ['`7`', '`8`', '`7.99`', 'A ValueError'],
      answer: 0,
      explain: 'It chops the dot part off. Rounding is a different tool.',
    },
    {
      id: 'test-which-error',
      question: 'Which error does `float("wide")` raise?',
      options: ['`NameError`', '`SyntaxError`', '`ValueError`', '`TypeError`'],
      answer: 2,
      explain: 'The type handed in was right and the contents were not, which is a ValueError.',
    },
    {
      id: 'test-input-arithmetic',
      question: 'A program does `n = input()` and then `print(n * 2)`. The person types 6.',
      options: ['It shows `12`', 'It shows `66`', 'It raises a TypeError', 'It shows `6`'],
      answer: 1,
      explain: 'The answer is text, and text multiplied by a number repeats.',
    },
    {
      id: 'test-name-rules',
      question: 'Which of these is a usable name?',
      options: ['`2nd_try`', '`item count`', '`total-so-far`', '`try_2`'],
      answer: 3,
      explain: 'Letters, digits and underscores, and never a digit first.',
    },
    {
      id: 'test-discarded-result',
      question: 'A line reads `int(reply)` and nothing else. What is the effect?',
      options: [
        '`reply` becomes a number',
        'A number is made and immediately discarded',
        'It raises an error',
        'The next line sees a number',
      ],
      answer: 1,
      explain: 'No arrow, no name, no keeping. The same thing happened to `total + 5` in lesson 2.',
    },
  ],
  lab: {
    brief: [
      {
        type: 'paragraph',
        text: 'Write the whole of a small program for a ticket desk. It asks who is buying, asks how many tickets, and reports what they owe.',
      },
      {
        type: 'paragraph',
        text: 'A ticket costs 9.5. The sandbox answers **Ada** and then **3**, so the total comes to 28.5.',
      },
      {
        type: 'paragraph',
        text: 'Use a name for the price rather than typing it into the sum, and let Python work the total out.',
      },
    ],
    stdin: ['Ada', '3'],
    objectives: [
      {
        id: 'lab-name-answer',
        text: 'A name called `name` holds who is buying.',
        check: (context) => holds(context, 'name', 'Ada'),
      },
      {
        id: 'lab-count-number',
        text: 'A name called `count` holds how many tickets, as a number rather than text.',
        check: (context) => holdsType(context, 'count', 'number') && holds(context, 'count', 3),
      },
      {
        id: 'lab-price-named',
        text: 'A name called `price` holds 9.5.',
        check: (context) => holds(context, 'price', 9.5),
      },
      {
        id: 'lab-total-worked-out',
        text: 'A name called `total` holds the cost of that many tickets.',
        check: (context) => holdsNearly(context, 'total', 28.5),
      },
      {
        id: 'lab-reports-one-line',
        text: 'The program prints one line naming the buyer and what they owe.',
        check: (context) =>
          succeeded(context) && printed(context, 'Ada') && printed(context, '28.5'),
      },
    ],
    solution: [
      'name = input("Name: ")',
      'count = int(input("How many tickets? "))',
      'price = 9.5',
      'total = count * price',
      'print(name, "owes", total)',
    ],
  },
};

export default test;
