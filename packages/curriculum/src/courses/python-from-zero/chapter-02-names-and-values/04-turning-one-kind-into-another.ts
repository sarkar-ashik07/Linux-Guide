/**
 * Chapter 2, lesson 4 — conversion.
 *
 * Lesson 3 ended on a fix whose answer was to remove the quotes. That answer
 * runs out the moment a value arrives from somewhere the learner does not
 * control, which is exactly what lesson 5 does. So this lesson is the bridge:
 * the value is the wrong type and cannot be rewritten, so a new one is made
 * from it.
 *
 * Two things are taught that beginners routinely get wrong and are rarely
 * told: a converter **returns** a new value rather than changing the old one,
 * and `int()` on a float chops rather than rounds. Both are demonstrated, not
 * asserted.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'turning-one-kind-into-another',
  title: 'Turning one kind into another',
  summary: 'Make a number out of text and text out of a number, and find out when Python refuses.',
  minutes: 13,
  weight: 'standard',
  objectives: [
    'Convert a value from one type to another',
    'Explain why the original value is untouched',
    'Read a ValueError and say what it means',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'When you cannot just retype it',
      body: [
        {
          type: 'paragraph',
          text: 'Lesson 3 finished with `price = "12"` and a `TypeError`. The repair was to delete two quote marks, which worked because you had written the line yourself.',
        },
        {
          type: 'paragraph',
          text: 'Most values in a real program do not come from you. They arrive from a person typing, a file, or another machine, and they arrive as text whether or not that is what you wanted.',
        },
        {
          type: 'paragraph',
          text: 'So you need the other repair: leave the value alone and make a new one of the type you need.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Text in, number out',
      code: 'age = "12"\nprint(int(age) + 1)\nprint(type(age))',
      output: "13\n<class 'str'>\n",
      note: [
        {
          type: 'paragraph',
          text: '`int(age)` handed back the number twelve, and the sum worked. Line 3 is the part worth staring at: `age` is still text.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'A converter makes, it does not change',
      body: [
        {
          type: 'paragraph',
          text: 'This is the point people miss. `int(age)` does not reach into `age` and rewrite it. It looks at the value, works out the matching number, and hands that back as a separate value.',
        },
        {
          type: 'table',
          headers: ['Written', 'What comes back', '`age` afterwards'],
          rows: [
            ['`int(age)`', 'A new `int`', 'Still the text `"12"`'],
            ['`age = int(age)`', 'A new `int`', 'Now the number `12`'],
          ],
        },
        {
          type: 'paragraph',
          text: 'The second row is lesson 1 doing its job. The arrow is what changes a name, and a converter on its own contains no arrow.',
        },
        {
          type: 'note',
          text: 'You will meet this shape again and again. Chapter 3 has a whole lesson on it, because text behaves the same way: things hand back a new value rather than editing the one you had.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'text-to-number',
      prompt: 'Point `count` at the text 40. Then show what twice that many is, as a number.',
      solution: 'count = "40"\nprint(int(count) * 2)',
      check: (context) =>
        succeeded(context) && holds(context, 'count', '40') && printedExactly(context, '80'),
      hints: [
        'The 40 keeps its quotes. Changing line 1 is not the exercise.',
        'Something has to turn the text into a number before the multiplying.',
        'The converter goes around the name, and the sum happens to what comes back.',
      ],
      explain:
        'If the quotes had come off, `count * 2` would have given `4040`. Lesson 3 explains why, and it is the bug this conversion avoids.',
    },
    {
      kind: 'example',
      title: 'Number in, text out',
      code: 'print("Total: " + str(12))',
      output: 'Total: 12\n',
      note: [
        {
          type: 'paragraph',
          text: 'It works the other way too. `str` takes any value and hands back the text version, which can then be joined to other text.',
        },
        {
          type: 'paragraph',
          text: 'You have not needed this much yet, because `print` accepts several values separated by commas. It matters as soon as you want one piece of text built out of parts.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'number-to-text',
      prompt:
        'Point `price` at 4.5. Then print one joined piece of text reading: It costs 4.5 — without using a comma inside `print`.',
      solution: 'price = 4.5\nprint("It costs " + str(price))',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'price', 4.5) &&
        printedExactly(context, 'It costs 4.5'),
      hints: [
        'Joining text to text is the `+` from lesson 3.',
        '`price` is a number, so one side of the `+` is the wrong type.',
        'Mind the space. "It costs" and the number need one between them.',
      ],
      explain:
        'Building a sentence by joining is workable and clumsy. Chapter 3 lesson 2 shows the way Python programmers actually do it, and this is the problem it solves.',
    },
    {
      kind: 'read',
      title: 'When Python refuses',
      body: [
        {
          type: 'paragraph',
          text: '`int` is not a general-purpose translator. It converts text that spells a whole number, and it stops at anything else.',
        },
        {
          type: 'paragraph',
          text: 'Before the next screen, decide what you think this does.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print(int("3.9"))',
      question: 'The text spells a number. What happens?',
      options: ['It gives `3`', 'It gives `4`', 'It gives `3.9`', 'It stops with an error'],
      answer: 3,
      whenRight:
        'The text spells a number with a dot in it, and `int` is not the converter for that.',
      whenWrong: 'Run it and read the message. Then look at what type the text is spelling out.',
    },
    {
      kind: 'example',
      title: 'What refusing looks like',
      code: 'print(int("hello"))',
      output: '',
      raises: {
        type: 'ValueError',
        traceback:
          'Traceback (most recent call last):\n  File "<lesson>", line 1, in <module>\nValueError: invalid literal for int() with base 10: \'hello\'\n',
      },
      note: [
        {
          type: 'paragraph',
          text: 'A new error name. `TypeError` means the type was wrong for the job; **`ValueError` means the type was right and the value inside it was not.**',
        },
        {
          type: 'paragraph',
          text: 'Here `int` was handed text, which is what it takes. The complaint is about what the text said. `int("3.9")` fails for the same reason.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The other direction, and a trap in it',
      body: [
        {
          type: 'paragraph',
          text: 'Going from a number with a dot to a whole one always works, and what it does may not be what you expect.',
        },
        {
          type: 'paragraph',
          text: '`int` **chops the dot part off**. It does not round. So `int(3.9)` is 3, and so is `int(3.4)`.',
        },
        {
          type: 'paragraph',
          text: 'Getting this wrong is how a program quietly under-reports something by one for years. There is a separate tool for rounding, and Chapter 5 introduces it.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Chopping, and widening',
      code: 'print(int(3.9))\nprint(float(7))',
      output: '3\n7.0\n',
      note: [
        {
          type: 'paragraph',
          text: '`float` going the other way is uneventful: 7 becomes 7.0, the same amount with room for a dot part it does not use.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'float-from-text',
      prompt: 'Show what you get by adding 0.5 to the number that the text 2.5 spells.',
      solution: 'print(float("2.5") + 0.5)',
      check: (context) => succeeded(context) && printedExactly(context, '3.0'),
      hints: [
        'The text has a dot in it, so one of the two converters is out.',
        'Convert first, then add. The converter goes around the text.',
        'The answer will have a dot in it, because one of the values did.',
      ],
      explain:
        'A dot in the text means `float` and not `int`. Choosing the converter is you telling Python what kind of thing the text was meant to be.',
    },
    {
      kind: 'reference',
      title: 'The three converters',
      rows: [
        {
          syntax: '`int(value)`',
          meaning: 'A whole number. Chops the dot part; refuses text that is not whole digits.',
        },
        {
          syntax: '`float(value)`',
          meaning: 'A number with a dot. Takes whole numbers and text that spells either.',
        },
        { syntax: '`str(value)`', meaning: 'The text version. Takes anything and never refuses.' },
      ],
    },
    {
      kind: 'fix',
      id: 'total-as-text',
      broken: 'total = "10"\nprint(total + 5)',
      traceback:
        'Traceback (most recent call last):\n  File "<lesson>", line 2, in <module>\nTypeError: can only concatenate str (not "int") to str\n',
      goal: 'Make it show 15, leaving line 1 exactly as it is.',
      solution: 'total = "10"\nprint(int(total) + 5)',
      check: (context) =>
        succeeded(context) && holds(context, 'total', '10') && printedExactly(context, '15'),
      hints: [
        'Line 1 is fixed in place, so the repair belongs on line 2.',
        'One of the two values on line 2 is text. It has to become a number before the `+` runs.',
        'The converter wraps the name, and the adding happens to the result.',
      ],
      explain:
        'This is the shape of nearly every real fix. The value arrives as text and you cannot change where it came from, so you convert it where you use it.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'converter-does-not-change',
          question: 'After `age = "12"` and then `int(age)` on its own line, what is `age`?',
          options: ['The number 12', 'Still the text `"12"`', 'Undefined', 'Both at once'],
          answer: 1,
          explain:
            'The new value was made and thrown away, because no arrow pointed a name at it. Lesson 2 met the same idea with `total + 5`.',
        },
        {
          id: 'value-versus-type-error',
          question: 'What is a `ValueError` telling you?',
          options: [
            'You used a name that does not exist',
            'The type was right and the contents were wrong',
            'The type was wrong for the operation',
            'The value was too large',
          ],
          answer: 1,
          explain:
            '`int("hello")` was given text, which is the right type. The letters inside are the problem.',
        },
        {
          id: 'int-chops',
          question: 'What does `int(9.8)` give?',
          options: ['`10`', '`9.8`', '`9`', 'A ValueError'],
          answer: 2,
          explain: 'It chops rather than rounds, so anything after the dot is discarded.',
        },
        {
          id: 'str-never-refuses',
          question: 'Which of these will Python refuse?',
          options: ['`str(4.5)`', '`float("6")`', '`int("6")`', '`int("six")`'],
          answer: 3,
          explain: 'Only the last one asks for a number from text that does not spell one.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          '`int()`, `float()` and `str()` make a **new** value of that type.',
          'The original is untouched. To replace it, point the name at the result.',
          '`int()` chops the dot part off. It does not round.',
          '`ValueError` means the type was right and the contents were not.',
          '`TypeError` means the type itself was wrong for what you asked.',
          '`str()` accepts anything, which is why joining a number to text always has a way through.',
        ],
        homework:
          'On your own machine, write a file that starts with a price and a quantity both written as text. Convert each one, work out the total, and print a single joined line describing it. Then print the two original names again and check that neither one changed.',
      },
    },
  ],
});
