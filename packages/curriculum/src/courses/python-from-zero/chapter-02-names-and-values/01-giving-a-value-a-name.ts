/**
 * Chapter 2, lesson 1 — assignment.
 *
 * This lesson exists because of Chapter 1 lesson 2. There the learner was told
 * that a bare word is a **name**, and that Python goes looking for something
 * with that name and stops when it finds nothing. That was the whole mechanism
 * behind `NameError`, and it left an obvious question hanging: how do you make
 * one exist?
 *
 * So the anchor is already in place and this lesson only has to answer it. The
 * one idea is that `=` is an arrow, not a claim of equality — the mental model
 * that decides whether Chapter 2 lesson 2 makes sense or not.
 *
 * First lesson in the course with a `trace`, and the first that could have used
 * one: a trace shows variables changing, and until now there were none.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'giving-a-value-a-name',
  title: 'Giving a value a name',
  summary: 'Make a name of your own, so Python has something to find when it goes looking.',
  minutes: 12,
  weight: 'standard',
  objectives: [
    'Create a name and use it later in the program',
    'Explain what the equals sign actually does',
    'Choose names that tell the next reader something',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'The question left over from Chapter 1',
      body: [
        {
          type: 'paragraph',
          text: 'In Chapter 1 you learned that a word with no quotes is a **name**, and that Python goes looking for something called that. When it found nothing, it stopped with a `NameError`.',
        },
        {
          type: 'paragraph',
          text: 'That leaves a question. If Python is always looking things up, how does anything get there for it to find?',
        },
        {
          type: 'paragraph',
          text: 'Here is why it matters. Every program you have written so far forgets everything instantly. You worked out the seconds in three hours, showed the answer, and it was gone — there was no way to use it again on the next line.',
        },
        {
          type: 'paragraph',
          text: 'A program that cannot keep anything can only ever do one thing. So you need a way to put a value somewhere and point a name at it.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Making a name',
      code: 'age = 12\nprint(age)',
      output: '12\n',
      note: [
        {
          type: 'paragraph',
          text: 'Two lines. The first made a name. The second used it — with no quotes, because you now want Python to look it up.',
        },
        {
          type: 'paragraph',
          text: 'That second line would have failed before this lesson. It works now because line 1 put something there to find.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The equals sign is an arrow',
      body: [
        {
          type: 'paragraph',
          text: 'This is the part to get right, and it is where school maths will actively mislead you.',
        },
        {
          type: 'paragraph',
          text: 'In maths, `age = 12` is a **statement about the world**. It claims the two sides are the same, and it is either true or false. It reads in both directions.',
        },
        {
          type: 'paragraph',
          text: 'In Python it is an **instruction**, and it runs in one direction only. Python works out what is on the right, then points the name on the left at the result.',
        },
        {
          type: 'table',
          headers: ['Order', 'What Python does'],
          rows: [
            ['First', 'Work out the right-hand side'],
            ['Then', 'Point the name on the left at that result'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Read it as "age **becomes** 12", or "point age at 12". Never read it as "age equals 12". The equality reading is the source of nearly every confusion in the next lesson.',
        },
        {
          type: 'paragraph',
          text: 'A name pointed at a value like this is called a **variable**.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'make-a-name',
      prompt: 'Point a name called `city` at the text London, then show it on its own line.',
      solution: 'city = "London"\nprint(city)',
      check: (context) =>
        succeeded(context) && holds(context, 'city', 'London') && printedExactly(context, 'London'),
      hints: [
        'Two lines: one to make the name, one to use it.',
        'The name goes on the left of the equals sign and the value on the right.',
        'London is text, so it needs quotes. The name does not.',
      ],
      explain:
        'Quotes on the value, none on the name. That is the same rule from Chapter 1 — the name is for looking up, the text is taken as written.',
    },
    {
      kind: 'trace',
      intro: [
        {
          type: 'paragraph',
          text: 'Step through this and watch the names appear. The panel shows what exists **before** each line runs, so the first row is empty — nothing has happened yet.',
        },
      ],
      code: 'price = 4\ntotal = price * 3\nprint(total)',
      steps: [
        { line: 1, state: {}, note: 'Nothing exists yet. Python has not run anything.' },
        {
          line: 2,
          state: { price: '4' },
          note: 'Line 1 has run. The name price now points at 4.',
        },
        {
          line: 3,
          state: { price: '4', total: '12' },
          note: 'Line 2 worked out price * 3 first, then pointed total at the answer.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'What the trace showed',
      body: [
        {
          type: 'paragraph',
          text: 'Look at line 2 again: `total = price * 3`. Python did not store the phrase "price times three". It worked the sum out immediately and stored `12`.',
        },
        {
          type: 'paragraph',
          text: 'That matters. If you changed `price` afterwards, `total` would still be 12. It was never connected to `price` — it was pointed at a number that `price` happened to help produce.',
        },
        {
          type: 'note',
          text: 'A name on the right of the arrow is looked up. A name on the left is pointed. The same word does two different jobs depending on which side it is.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'use-a-name-twice',
      prompt:
        'Point a name called `price` at 25. Then show the price, and on the next line show three times the price. Do not type 75.',
      solution: 'price = 25\nprint(price)\nprint(price * 3)',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          holds(context, 'price', 25) &&
          lines.length === 2 &&
          lines[0] === '25' &&
          lines[1] === '75'
        );
      },
      hints: [
        'Make the name once, then use it as many times as you like.',
        'A name can go anywhere a value could go, including inside a sum.',
        'The second line needs the name multiplied by three, not the answer typed out.',
      ],
      explain:
        'This is the point of naming things. Change the 25 in one place and both lines follow. Type 75 by hand and it does not.',
    },
    {
      kind: 'example',
      title: 'Names and text together',
      code: 'name = "Sam"\nprint("Hello,", name)',
      output: 'Hello, Sam\n',
      note: [
        {
          type: 'paragraph',
          text: 'The comma from Chapter 1 is doing the work. `"Hello,"` is text taken as written; `name` is looked up. Both go to `print`, which shows them with a space between.',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'quoted-name',
      broken: 'name = "Sam"\nprint("Hello, name")',
      // Runs, and is wrong — the whole thing was taken as text.
      wrongOutput: 'Hello, name\n',
      goal: 'Make it show: Hello, Sam',
      solution: 'name = "Sam"\nprint("Hello,", name)',
      check: (context) => succeeded(context) && printedExactly(context, 'Hello, Sam'),
      hints: [
        'It ran without complaint, so read the output and compare it with what you wanted.',
        'Everything inside a pair of quotes is taken exactly as written, including the word name.',
        'You need the name looked up, which means it has to sit outside the quotes.',
      ],
      explain:
        'This is the most common early mistake with variables, and nothing warns you about it. A name inside quotes is just letters.',
    },
    {
      kind: 'read',
      title: 'Choosing a name',
      body: [
        {
          type: 'paragraph',
          text: 'Python barely cares what you call things. It has three rules and no opinions beyond them.',
        },
        {
          type: 'list',
          items: [
            'Letters, digits and underscores only. No spaces, no dashes.',
            'It cannot start with a digit.',
            'Capitals matter. `age` and `Age` are two different names.',
          ],
        },
        {
          type: 'paragraph',
          text: 'You should care more than Python does. The name is the only place you can record what a value **means**, and you will read it far more often than you wrote it.',
        },
        {
          type: 'table',
          headers: ['Avoid', 'Prefer'],
          rows: [
            ['`x`', '`price`'],
            ['`n`', '`item_count`'],
            ['`temp2`', '`celsius`'],
          ],
        },
        {
          type: 'paragraph',
          text: "Where a name needs two words, join them with an underscore: `item_count`, not `itemcount` or `itemCount`. Python programmers write it that way, and matching that makes your code look like everyone else's.",
        },
      ],
    },
    {
      kind: 'drill',
      id: 'name-a-total',
      prompt:
        'A cinema ticket costs 9 and you are buying 4. Point a well-chosen name at the total, work it out with a sum, and show it.',
      solution: 'ticket_total = 9 * 4\nprint(ticket_total)',
      check: (context) => succeeded(context) && printedExactly(context, '36'),
      hints: [
        'The right-hand side can be a sum. Python works it out before pointing the name at it.',
        'Do not type 36 — let Python multiply.',
        'Two words in a name are joined with an underscore.',
      ],
      explain:
        'Someone reading `ticket_total` knows what the 36 is. Someone reading `t` has to work it out from the surrounding lines.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-equals-does',
          question: 'What does `total = 5 * 3` actually do?',
          options: [
            'Claims that total and 5 * 3 are the same thing',
            'Stores the phrase "5 times 3" under the name total',
            'Works out 15, then points the name total at it',
            'Checks whether total is already 15',
          ],
          answer: 2,
          explain:
            'Right side first, then the name is pointed at the result. It is an instruction, not a statement about the world.',
        },
        {
          id: 'name-in-quotes',
          question: 'You wrote `city = "Rome"` and then `print("city")`. What appears?',
          options: ['Rome', 'city', 'An error', '"city"'],
          answer: 1,
          explain:
            'Quotes switch off the lookup. Inside them, `city` is four letters and nothing more.',
        },
        {
          id: 'valid-name',
          question: 'Which of these cannot be used as a name?',
          options: ['`item_count`', '`total2`', '`2nd_total`', '`Price`'],
          answer: 2,
          explain: 'A name cannot begin with a digit. The other three are all allowed.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          '`name = value` points a name at a value. A name used this way is a **variable**.',
          'The right-hand side is worked out first, then the name is pointed at the result.',
          'Read `=` as "becomes", never as "equals".',
          'A name inside quotes is not looked up. It is just letters.',
          'Names use letters, digits and underscores, never start with a digit, and capitals matter.',
          'Choose names that say what the value means. You will read them far more than you typed them.',
        ],
        homework:
          'On your own machine, write a file that names three things about a purchase — the item, the price, and how many you are buying — and then shows a line with the item and the total cost. Change only the quantity and run it again. Nothing else in the file should need touching.',
      },
    },
  ],
});
