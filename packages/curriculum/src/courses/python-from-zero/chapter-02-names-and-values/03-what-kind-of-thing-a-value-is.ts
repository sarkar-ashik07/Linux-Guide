/**
 * Chapter 2, lesson 3 — types.
 *
 * The lesson Chapter 1 kept promising. `10 / 2` gave `5.0` in lesson 5 and the
 * text said the kinds have names and Chapter 2 explains them; `"10" / "2"`
 * failed in the same lesson with a message naming `str`. Both are collected
 * here.
 *
 * The one idea: a value's kind decides **what an operator means**, not whether
 * it works. That phrasing matters. An earlier draft of Chapter 1 claimed you
 * cannot do arithmetic with text, and `"ha" * 3` is a two-line refutation a
 * learner can find by accident. So the contrast is built from `+` meaning two
 * different things rather than from one thing failing.
 *
 * `type(x)` is shown, `type(x).__name__` is not. No dot has been explained yet
 * and Chapter 3 lesson 5 is where a value is first asked to do something to
 * itself. Reading `<class 'str'>` costs one sentence about the word class.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printed, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'what-kind-of-thing-a-value-is',
  title: 'What kind of thing a value is',
  summary:
    'Find out why 2 + 2 and "2" + "2" give different answers, and how to ask Python which is which.',
  minutes: 12,
  weight: 'standard',
  objectives: [
    'Explain why the same operator does two different things',
    'Ask Python what kind of value something is',
    'Tell a whole number from a measured one',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Two things that look the same',
      body: [
        {
          type: 'paragraph',
          text: 'You have been putting quotes around text since Chapter 1. Here are two values that look almost identical on the page.',
        },
        {
          type: 'terminal',
          lines: ['12', '"12"'],
        },
        {
          type: 'paragraph',
          text: 'Two characters of difference. It would be reasonable to think the quotes are decoration, and that Python treats both as the number twelve.',
        },
        {
          type: 'paragraph',
          text: 'It does not. The quotes change what the value **is**, and that changes what happens when you use it.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'The same plus sign, twice',
      code: 'print(3 + 3)\nprint("3" + "3")',
      output: '6\n33\n',
      note: [
        {
          type: 'paragraph',
          text: 'One `+` sign, two answers. Nothing about the sign changed between the lines. What changed is what sat on either side of it.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The value decides what the operator means',
      body: [
        {
          type: 'paragraph',
          text: 'Every value in Python is a **kind** of thing, and the kind travels with the value everywhere it goes.',
        },
        {
          type: 'paragraph',
          text: 'An operator asks the values what to do. Given two numbers, `+` adds. Given two pieces of text, `+` joins them end to end.',
        },
        {
          type: 'table',
          headers: ['Written', 'What + means here', 'Result'],
          rows: [
            ['`3 + 3`', 'Add two numbers', '`6`'],
            ['`"3" + "3"`', 'Join two pieces of text', '`33`'],
          ],
        },
        {
          type: 'paragraph',
          text: 'This is not a case of one working and the other failing. Both lines run. They mean different things, and the values are what decide which.',
        },
        {
          type: 'paragraph',
          text: "Python's word for the kind of a value is its **type**. That is the word used from here on.",
        },
      ],
    },
    {
      kind: 'drill',
      id: 'same-sign-two-jobs',
      prompt:
        'On two lines, show what `8 + 8` gives and then what joining the text 8 to the text 8 gives.',
      solution: 'print(8 + 8)\nprint("8" + "8")',
      check: (context) => {
        const lines = printedLines(context);
        return succeeded(context) && lines.length === 2 && lines[0] === '16' && lines[1] === '88';
      },
      hints: [
        'Two `print` lines, one for each version.',
        'The first line has no quotes anywhere. The second has quotes around each 8.',
        'Do not type the answers. Let Python work out both.',
      ],
      explain:
        'You have now made Python do two unrelated jobs with the same symbol, on purpose. The type of the values is the only instruction it needed.',
    },
    {
      kind: 'example',
      title: 'Asking Python directly',
      code: 'print(type(12))\nprint(type("12"))\nprint(type(1.5))',
      output: "<class 'int'>\n<class 'str'>\n<class 'float'>\n",
      note: [
        {
          type: 'paragraph',
          text: '`type` takes a value and hands back what kind of thing it is. You never have to guess.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Reading that answer',
      body: [
        {
          type: 'paragraph',
          text: 'The answers come wrapped in some extra wording. Ignore the wrapper for now and read the word in quotes.',
        },
        {
          type: 'table',
          headers: ['What Python printed', 'The type', 'What it means'],
          rows: [
            ["`<class 'int'>`", '`int`', 'A whole number, from **integer**'],
            ["`<class 'float'>`", '`float`', 'A number with a dot in it'],
            ["`<class 'str'>`", '`str`', 'Text, from **string**'],
          ],
        },
        {
          type: 'paragraph',
          text: '**class** is the word Python uses where this lesson says kind. It has a fuller meaning that Chapter 12 covers, and reading it as "kind" is correct until then.',
        },
        {
          type: 'note',
          text: "These names show up in error messages. Chapter 1 showed one that said `unsupported operand type(s) for /: 'str' and 'str'`. That message was naming the types of both values.",
        },
      ],
    },
    {
      kind: 'drill',
      id: 'ask-the-type',
      prompt:
        'A bank card PIN is written as text, because a leading zero matters. Point `pin` at the text 1234 and have Python report its type.',
      solution: 'pin = "1234"\nprint(type(pin))',
      check: (context) =>
        succeeded(context) && holds(context, 'pin', '1234') && printed(context, "<class 'str'>"),
      hints: [
        'Two lines: make the name, then ask about it.',
        '`type` goes around the thing you are asking about, and `print` goes around that.',
        'Quotes on the value make it text. Without them it would be a number.',
      ],
      explain:
        'A PIN is digits, and it is still text. Type is about what Python will let you do with a value, not about what the characters look like.',
    },
    {
      kind: 'predict',
      code: 'print(10 / 2)\nprint(type(10 / 2))',
      question: 'Ten divided by two is a whole number. What type does Python say the answer is?',
      options: ['`int`, because five is whole', '`float`', '`str`', 'It depends on the numbers'],
      answer: 1,
      whenRight: 'Chapter 1 showed the dot on every division. This is the type behind that dot.',
      whenWrong:
        'Run it, and look again at the first line of the output before reading the second.',
    },
    {
      kind: 'read',
      title: 'Whole numbers and measured ones',
      body: [
        {
          type: 'paragraph',
          text: 'Chapter 1 showed that dividing always puts a dot in the answer, even when the answer comes out even. Now you can see why.',
        },
        {
          type: 'paragraph',
          text: 'Division hands back a `float` every time. Python cannot know in advance whether a division will come out even, so it always gives the type that can hold either outcome.',
        },
        {
          type: 'paragraph',
          text: 'The two number types are for two different jobs. An `int` counts things that come in whole units — people, files, attempts. A `float` measures things that do not — money, distance, an average.',
        },
        {
          type: 'note',
          text: 'Chapter 1 lesson 5 warned that a float can be off in its last digit. That is a property of this type, and it is why counting things uses `int`.',
        },
      ],
    },
    {
      kind: 'reference',
      title: 'The three types so far',
      rows: [
        { syntax: '`12`', meaning: 'An `int`. A whole number, written with no dot and no quotes.' },
        { syntax: '`1.5`', meaning: 'A `float`. A number with a dot, whatever follows the dot.' },
        { syntax: '`"12"`', meaning: 'A `str`. Text, and quotes are what make it text.' },
        { syntax: '`type(value)`', meaning: 'Reports the type of any value.' },
      ],
    },
    {
      kind: 'drill',
      id: 'two-kinds-of-seven',
      prompt:
        'Point `whole` at 7 and `measured` at 7.0. Report the type of each, whole first, on its own line.',
      solution: 'whole = 7\nmeasured = 7.0\nprint(type(whole))\nprint(type(measured))',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          holds(context, 'whole', 7) &&
          lines.length === 2 &&
          lines[0] === "<class 'int'>" &&
          lines[1] === "<class 'float'>"
        );
      },
      hints: [
        'Four lines: two names, then two questions about them.',
        '7 and 7.0 are the same amount, and that is not what is being asked.',
        'The dot is the whole difference. Nothing else changes between the two values.',
      ],
      explain:
        'Same quantity, two types. Python is not looking at how big the number is — it is looking at how it was written.',
    },
    {
      kind: 'example',
      title: 'Text can do arithmetic, of a sort',
      code: 'word = "ha"\nprint(word * 3)',
      output: 'hahaha\n',
      note: [
        {
          type: 'paragraph',
          text: 'Multiplying text by a number repeats it. Nothing failed, and no rule was bent — `*` asked the values what to do and text knows an answer.',
        },
        {
          type: 'paragraph',
          text: 'So "text cannot do maths" is the wrong summary to carry forward. The right one is that each type gives each operator its own meaning.',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'number-in-quotes',
      broken: 'price = "12"\nprint(price + 1)',
      traceback:
        'Traceback (most recent call last):\n  File "<lesson>", line 2, in <module>\nTypeError: can only concatenate str (not "int") to str\n',
      goal: 'Make it show 13.',
      solution: 'price = 12\nprint(price + 1)',
      check: (context) =>
        succeeded(context) && holds(context, 'price', 12) && printedExactly(context, '13'),
      hints: [
        'Read the message. It names two types, and says what it can do with the first.',
        '`str` is text and `int` is a whole number. One of the two values on line 2 is not what it looks like.',
        'Line 1 is where the problem was made, so line 1 is where it is fixed.',
      ],
      explain:
        'Joining text to a number has no obvious meaning, so Python refuses rather than guessing. You will meet this exact message again in lesson 5, where the quotes are invisible.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'plus-two-meanings',
          question: 'Why does `"3" + "3"` give `33`?',
          options: [
            'Python made a mistake',
            'Quotes turn addition into multiplication',
            'Between two pieces of text, `+` joins them',
            'It added them and then added quotes',
          ],
          answer: 2,
          explain: 'The values decide what the operator means. Both sides here are text.',
        },
        {
          id: 'division-type',
          question: 'What type is the result of `8 / 4`?',
          options: ['`float`', '`int`', '`str`', 'Whichever fits the answer'],
          answer: 0,
          explain:
            'Division always gives a float, which is why the answer shows as `2.0` rather than `2`.',
        },
        {
          id: 'pin-type',
          question: 'After `pin = "0491"`, what does `type(pin)` report?',
          options: ["`<class 'int'>`", "`<class 'str'>`", "`<class 'float'>`", 'An error'],
          answer: 1,
          explain: 'Quotes make it text, whatever the characters inside happen to be.',
        },
        {
          id: 'text-times-number',
          question: 'What does `"ab" * 2` give?',
          options: ['An error, because text has no maths', '`abab`', '`ab2`', '`4`'],
          answer: 1,
          explain:
            'Text multiplied by a number repeats. It is another meaning the values chose for an operator.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'Every value has a **type**, and the type travels with the value.',
          'The type decides what an operator means, not whether the operator works.',
          '`type(value)` reports it. Read the word in quotes and ignore the wrapper.',
          '`int` is a whole number, `float` is a number with a dot, `str` is text.',
          'Division always gives a `float`, whether or not it comes out even.',
          'Quotes around digits make text. `"12"` and `12` are two different values.',
        ],
        homework:
          'On your own machine, write a file that points four names at four values: a whole number, a number with a dot, some text, and the answer to a division. Print the type of each. Before you run it, write down what you expect all four to say.',
      },
    },
  ],
});
