/**
 * Chapter 3, lesson 2 — f-strings.
 *
 * Chapter 2 lesson 4 set this up on purpose. Its second drill made the learner
 * build "It costs 4.5" by joining, and its explain called that "workable and
 * clumsy" and promised this lesson. The problem is already felt; this lesson
 * only has to solve it.
 *
 * `%` and `.format()` are named once, in a note, as things the learner will
 * meet in old code. They are never taught. That is the roadmap's decision and
 * it holds: a beginner who can read one of the three and write one of the three
 * is better off than one who half-knows all three.
 *
 * `:.2f` is taught here rather than deferred. The learner has been printing
 * `10.0` where they meant money since Chapter 2 lesson 5, so the idea is
 * already on their screen — and non-negotiable 9 says a forward reference may
 * not point at an explanation of something already in front of them.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'putting-values-into-text',
  title: 'Putting values into text',
  summary:
    'Drop a name straight into a sentence, instead of gluing the sentence together in pieces.',
  minutes: 12,
  weight: 'standard',
  objectives: [
    'Write a sentence with values dropped into it',
    'Work something out inside the sentence itself',
    'Show a number to a fixed number of decimal places',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Sentences built out of pieces',
      body: [
        {
          type: 'paragraph',
          text: 'In Chapter 2 you built a sentence by joining: some text, a `+`, a converted number, another `+`, more text. It worked, and it was called clumsy at the time.',
        },
        {
          type: 'paragraph',
          text: 'Here is why that word was earned. Every value needs `str()` around it or the line stops. Every gap between the pieces needs a space you have to remember to type. And the sentence you are writing is scattered across five fragments.',
        },
        {
          type: 'paragraph',
          text: 'For one value it is untidy. For four it is unreadable, and it is where a missing space hides.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'The same sentence, twice',
      code: 'price = 4.5\nprint("It costs " + str(price) + " pounds")\nprint(f"It costs {price} pounds")',
      output: 'It costs 4.5 pounds\nIt costs 4.5 pounds\n',
      note: [
        {
          type: 'paragraph',
          text: 'Identical output. The second line is the sentence you wanted, written as a sentence, with the value dropped into the place it belongs.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The f, and the braces',
      body: [
        {
          type: 'paragraph',
          text: 'Two things make that second line work, and neither is complicated.',
        },
        {
          type: 'list',
          items: [
            'An **`f`** immediately before the opening quote. It tells Python this string has slots in it.',
            'A pair of **braces** around a name. Python looks the name up and drops its value in.',
          ],
        },
        {
          type: 'paragraph',
          text: 'The `f` stands for **formatted**, and a string written this way is called an **f-string**. It is the way values are put into text in modern Python, and this course uses it from here on.',
        },
        {
          type: 'paragraph',
          text: 'No `str()` is needed. Whatever the value is, Python turns it into text for you at the moment it goes in.',
        },
        {
          type: 'note',
          text: 'Older code does this with `%` or with `.format()`. You will see both, and you never have to write either. They are named here so they are not a mystery when you meet them.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'first-f-string',
      prompt:
        'Point `name` at Sam and `town` at London. Then print, with one f-string: `Sam lives in London`',
      solution: 'name = "Sam"\ntown = "London"\nprint(f"{name} lives in {town}")',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'name', 'Sam') &&
        holds(context, 'town', 'London') &&
        printedExactly(context, 'Sam lives in London'),
      hints: [
        'The `f` goes outside the quote, and the braces go inside.',
        'Two names, so two pairs of braces, with the words of the sentence between them.',
        'Write the sentence first and then replace the two values with braces.',
      ],
      explain:
        'Read that line and you can see the sentence it produces. That is the whole argument for f-strings, and it gets stronger with every value added.',
    },
    {
      kind: 'read',
      title: 'A slot holds more than a name',
      body: [
        {
          type: 'paragraph',
          text: 'What goes between the braces is not restricted to a name. It can be anything Python can work out.',
        },
        {
          type: 'paragraph',
          text: 'The rule is the same one from Chapter 2 lesson 1: the inside is worked out first, and the answer is what goes into the sentence.',
        },
        {
          type: 'paragraph',
          text: 'So a sum can live in the slot, and there is no need for a name to hold the result if nothing else will use it.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Working it out on the spot',
      code: 'count = 3\nprice = 4.5\nprint(f"{count} tickets at {price} each is {count * price}")',
      output: '3 tickets at 4.5 each is 13.5\n',
      note: [
        {
          type: 'paragraph',
          text: 'Three slots, and the third one did arithmetic. Nothing was stored, because nothing needed to be.',
        },
        {
          type: 'paragraph',
          text: 'Keep the work in a slot small. If it takes a moment to read, give it a name on the line above and put the name in the slot instead.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'sum-in-a-slot',
      prompt:
        'Point `count` at 3 and `price` at 4.5. Print exactly: `3 tickets cost 13.5` — and do the multiplying inside the sentence.',
      solution: 'count = 3\nprice = 4.5\nprint(f"{count} tickets cost {count * price}")',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'count', 3) &&
        holds(context, 'price', 4.5) &&
        printedExactly(context, '3 tickets cost 13.5'),
      hints: [
        'Two slots. The second one is not a name.',
        'Whatever you would have written on the right of an arrow can go in a slot.',
        'Typing 13.5 yourself would pass nothing here — change the price and the line must follow.',
      ],
      explain:
        'The total is now worked out where it is shown. There is no name holding a value that only ever appeared once.',
    },
    {
      kind: 'predict',
      code: 'name = "Sam"\nprint("Hello, {name}")',
      question: 'The braces are there and the name exists. What appears?',
      options: ['`Hello, Sam`', '`Hello, {name}`', 'An error', '`Hello, name`'],
      answer: 1,
      whenRight:
        'One character short of an f-string is an ordinary string, and an ordinary string keeps every character you typed.',
      whenWrong:
        'Run it, then compare that line character by character with the f-string in the example two screens back.',
    },
    {
      kind: 'read',
      title: 'The missing f',
      body: [
        {
          type: 'paragraph',
          text: 'Without the `f`, that is an ordinary string. Braces have no special meaning in one, so they were kept exactly as typed — along with the word inside them.',
        },
        {
          type: 'paragraph',
          text: 'No error is possible here. Python cannot tell the difference between a slot you forgot to mark and a brace you meant to print.',
        },
        {
          type: 'paragraph',
          text: 'This is the only mistake f-strings really invite, and the symptom names the cause: braces in your output mean a missing `f`.',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'forgot-the-f',
      broken: 'name = "Sam"\nprint("Hello, {name}")',
      // Runs, and is wrong. Nothing marks the string as having slots.
      wrongOutput: 'Hello, {name}\n',
      goal: 'Make it show: Hello, Sam',
      solution: 'name = "Sam"\nprint(f"Hello, {name}")',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'name', 'Sam') &&
        printedExactly(context, 'Hello, Sam'),
      hints: [
        'The braces are already right. Something before the string is missing.',
        'One character, and it goes outside the quotes rather than inside them.',
        'It is the letter the whole feature is named after.',
      ],
      explain:
        'One character between a working sentence and a broken one, with no warning either way. Now you know what the symptom looks like, it is a five-second fix forever.',
    },
    {
      kind: 'read',
      title: 'Deciding how a number looks',
      body: [
        {
          type: 'paragraph',
          text: 'Since Chapter 2 you have been printing totals like `10.0` and `13.5` where you meant money. A price with one digit after the dot looks wrong, because it is.',
        },
        {
          type: 'paragraph',
          text: 'A slot can carry an instruction about **how to show** the value. Put a colon after the value, then the instruction.',
        },
        {
          type: 'paragraph',
          text: '`:.2f` means: show this as a number with a dot, and give it two digits after it. The value itself is untouched — only the text produced changes.',
        },
      ],
    },
    {
      kind: 'reference',
      title: 'What goes in a slot',
      rows: [
        { syntax: '`{name}`', meaning: 'The value that name points at.' },
        {
          syntax: '`{count * price}`',
          meaning: 'Anything Python can work out. The answer goes in.',
        },
        { syntax: '`{total:.2f}`', meaning: 'Two digits after the dot. Rounds for display only.' },
        { syntax: '`{{`', meaning: 'A brace that is not a slot. Doubled, the way a backslash is.' },
      ],
    },
    {
      kind: 'drill',
      id: 'money-format',
      prompt:
        'Point `count` at 3 and `price` at 4.5. Print exactly: `3 tickets cost 13.50` — with the total worked out in the sentence and shown to two decimal places.',
      solution: 'count = 3\nprice = 4.5\nprint(f"{count} tickets cost {count * price:.2f}")',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          holds(context, 'price', 4.5) &&
          lines.length === 1 &&
          lines[0] === '3 tickets cost 13.50'
        );
      },
      hints: [
        'Start from the previous drill. Only the second slot changes.',
        'The instruction goes after the value, separated by a colon.',
        'Two digits after the dot, and the letter that means a number with a dot in it.',
      ],
      explain:
        'The value is still 13.5. You changed only what the sentence says about it, which is the right place to decide how something looks.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-f-means',
          question: 'What does the `f` before the opening quote do?',
          options: [
            'Makes the text a different type',
            'Forces the value to be a float',
            'Marks the string as having slots in it',
            'Stands for "fast"',
          ],
          answer: 2,
          explain: 'Without it the braces are ordinary characters and are printed as typed.',
        },
        {
          id: 'no-str-needed',
          question: 'Does a number in a slot need `str()` around it?',
          options: [
            'No — Python turns it into text as it goes in',
            'Yes, always',
            'Only if it is a float',
            'Only inside a print',
          ],
          answer: 0,
          explain:
            'That conversion is part of what the slot does, and it is one of the reasons to use one.',
        },
        {
          id: 'braces-in-output',
          question: 'Your program printed `Total: {amount}`. What went wrong?',
          options: [
            '`amount` does not exist',
            'The `f` is missing before the quote',
            'The braces are the wrong kind',
            '`amount` holds text rather than a number',
          ],
          answer: 1,
          explain: 'Braces reaching the output untouched is the one symptom this mistake has.',
        },
        {
          id: 'format-spec-effect',
          question: 'After `print(f"{total:.2f}")`, what has happened to `total`?',
          options: [
            'It was rounded to two decimal places',
            'It became text',
            'Nothing — only the printed text was affected',
            'It was multiplied by 100',
          ],
          answer: 2,
          explain:
            'The instruction shapes what the sentence says. The value it read is exactly as it was.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'An `f` before the opening quote marks a string as having slots.',
          'A pair of braces holds a name, and its value is dropped in.',
          'No `str()` is needed — the slot converts whatever it is given.',
          'A slot can hold anything Python can work out, not only a name.',
          '`{total:.2f}` shows two digits after the dot, changing the text and not the value.',
          'Braces appearing in your output mean the `f` is missing.',
        ],
        homework:
          'On your own machine, take the purchase program from Chapter 2 and rewrite every printed line as an f-string. Then show the total to two decimal places and check that the name still holds the unrounded number.',
      },
    },
  ],
});
