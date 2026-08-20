/**
 * Chapter 1, lesson 5 — arithmetic, and what division really gives back.
 *
 * The first draft put seven operators, float division, precedence and modulo
 * into one twelve-minute lesson with three exercises. That is now two lessons.
 * This one covers the four operators everybody already knows, plus the one
 * genuine surprise: division always hands back a number with a dot in it.
 *
 * That surprise used to be deferred — "Chapter 2 gives it a proper
 * introduction" — while `5.0` sat on the learner's screen. That breaks
 * non-negotiable 9 in CLAUDE.md, which is the exact mistake the Linux course
 * made with `ls -l` five times. It is explained here, where it happens.
 */

import { definePythonLesson } from '../../../authoring';
import { printed, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'python-as-a-calculator',
  title: 'Python as a calculator',
  summary:
    'Do arithmetic in Python, and understand why dividing gives you a number with a dot in it.',
  minutes: 12,
  weight: 'standard',
  objectives: [
    'Add, subtract, multiply and divide',
    'Explain why division always produces a number with a decimal point',
    'Control which part of a sum happens first',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Numbers go in bare',
      body: [
        {
          type: 'paragraph',
          text: 'You already know the rule for this from lesson 2. Quotes mean "take this as it is written". Numbers you want counted with must not have them.',
        },
        {
          type: 'paragraph',
          text: 'So arithmetic is written the way you would write it on paper, straight inside the brackets.',
        },
        {
          type: 'paragraph',
          text: 'Python works the sum out first, and then `print` shows the answer. It never shows the sum itself — by the time `print` sees it, there is only a result.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Three that behave',
      code: 'print(2 + 3)\nprint(10 - 4)\nprint(6 * 7)',
      output: '5\n6\n42\n',
      note: [
        {
          type: 'paragraph',
          text: 'Multiplication is a star, not a cross and not the letter x. There is no `×` on a keyboard, so every language borrowed the star.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'multiply',
      prompt: 'Show the answer to seven multiplied by six.',
      solution: 'print(7 * 6)',
      check: (context) => succeeded(context) && printedExactly(context, '42'),
      hints: [
        'One `print`, with the sum inside the brackets.',
        'No quotes — you want the numbers counted, not shown as text.',
        'The symbol for multiply is above the 8 on most keyboards.',
      ],
      explain:
        'You typed the sum and Python typed the answer. That is the point of writing it out rather than working it out yourself.',
    },
    {
      kind: 'drill',
      id: 'seconds-in-three-hours',
      prompt:
        'Show how many seconds there are in three hours. Write it as a sum and let Python do the arithmetic.',
      solution: 'print(3 * 60 * 60)',
      check: (context) => succeeded(context) && printed(context, '10800'),
      hints: [
        'Do not work it out on paper and print the answer. Write the sum.',
        'Sixty seconds in a minute, sixty minutes in an hour.',
        'That is three numbers multiplied together, all inside one pair of brackets.',
      ],
      explain:
        'Writing the sum instead of the answer means a reader can see where the number came from, and you can change one part of it later without redoing the maths.',
    },
    {
      kind: 'read',
      title: 'And then there is division',
      body: [
        {
          type: 'paragraph',
          text: 'Three of the four behaved exactly as you would expect. The fourth does something worth understanding rather than memorising.',
        },
        {
          type: 'paragraph',
          text: 'Before you run it, decide what you think ten divided by two shows.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print(10 / 2)',
      question: 'Ten divided by two. What exactly appears?',
      options: ['5', '5.0', '5,0', 'An error'],
      answer: 1,
      whenRight:
        'There is a dot on the end, even though the answer is exact. The next screen explains why.',
      whenWrong:
        'Run it and look very carefully at the last two characters. Then run `print(9 / 3)` and see whether the same thing happens.',
    },
    {
      kind: 'example',
      title: 'Every division, the same way',
      code: 'print(10 / 2)\nprint(6 / 2)\nprint(7 / 2)',
      output: '5.0\n3.0\n3.5\n',
      note: [
        {
          type: 'paragraph',
          text: 'The last one had to have a dot — three and a half cannot be written without one. The first two did not need it and got it anyway.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Why it does that',
      body: [
        {
          type: 'paragraph',
          text: 'Python has two kinds of number, and they are stored differently.',
        },
        {
          type: 'list',
          items: [
            'A **whole number** — `5`, `42`, `-3`. Nothing after a dot, because there is no dot.',
            'A **number with a fractional part** — `5.0`, `3.5`. It has room for what comes after the dot, even when that part is zero.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Now think about what Python has to decide when it meets `a / b`. It has to pick which kind to hand back, and it has to pick **before** it knows the answer.',
        },
        {
          type: 'paragraph',
          text: 'Some divisions come out exactly and some do not, and `7 / 2` is as ordinary as `10 / 2`. So Python makes one choice and sticks to it: division always hands back the kind that has room for a fraction. That way the same operation always gives the same kind of thing.',
        },
        {
          type: 'paragraph',
          text: 'The dot in `5.0` is not decoration. It is Python showing you which kind of number it handed back.',
        },
        {
          type: 'note',
          text: 'The two kinds have names — `int` and `float` — and Chapter 2 is about telling every kind of value apart. For now the useful fact is the behaviour: divide, and you get a dot.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'split-a-bill',
      prompt: 'A bill of 36 is split between 4 people. Show what each person pays.',
      solution: 'print(36 / 4)',
      check: (context) => succeeded(context) && printedExactly(context, '9.0'),
      hints: [
        'Splitting between people is division.',
        'The symbol is a forward slash.',
        'The answer will not look quite like the 9 you expected. That is correct — read the last screen again.',
      ],
      explain:
        'It printed `9.0`, not `9`. If you had expected `9` and got this, you now know why rather than wondering.',
    },
    {
      kind: 'fix',
      id: 'text-not-arithmetic',
      broken: 'print("12" / "4")',
      traceback:
        "Traceback (most recent call last):\n  File \"<lesson>\", line 1, in <module>\nTypeError: unsupported operand type(s) for /: 'str' and 'str'\n",
      goal: 'Make it show the result of twelve divided by four.',
      solution: 'print(12 / 4)',
      check: (context) => succeeded(context) && printedExactly(context, '3.0'),
      hints: [
        "The last line mentions `str`. That is Python's word for a string.",
        'Lesson 2: quotes mean "take this as written". You cannot divide written characters.',
        'Both values need to stop being text.',
      ],
      explain:
        'In lesson 2, `+` between two strings quietly joined them. Division has no such trick, so it stops instead. Sometimes Python guesses at what you meant and sometimes it refuses — refusing is the friendlier of the two.',
    },
    {
      kind: 'read',
      title: 'Which part happens first',
      body: [
        {
          type: 'paragraph',
          text: 'When a sum has more than one operation in it, Python does not simply work left to right. It follows the same order you were taught at school: multiply and divide before add and subtract.',
        },
        {
          type: 'paragraph',
          text: 'So `2 + 3 * 4` happens in two steps, and the multiplication is the first one.',
        },
        {
          type: 'table',
          headers: ['Step', 'What is left'],
          rows: [
            ['Start', '`2 + 3 * 4`'],
            ['Multiply first', '`2 + 12`'],
            ['Then add', '`14`'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Brackets override that. Anything inside a pair of brackets is worked out before anything outside them, which lets you say what you meant instead of hoping.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'With and without',
      code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)',
      output: '14\n20\n',
      note: [
        {
          type: 'paragraph',
          text: 'Same four characters of arithmetic, two different answers. When you are unsure, add brackets — they cost nothing and they make the intention obvious to whoever reads it next.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'average-of-three',
      prompt: 'Show the average of 4, 9 and 5. Add them up and divide by three, in one line.',
      solution: 'print((4 + 9 + 5) / 3)',
      check: (context) => {
        const lines = printedLines(context);
        return succeeded(context) && lines.length === 1 && lines[0] === '6.0';
      },
      hints: [
        'An average is a total divided by how many things there were.',
        'Left to itself, Python will do the division before the adding.',
        'You need the adding to happen first. What forces that?',
        'The answer will have a dot in it, because it came from a division.',
      ],
      explain:
        'Without the brackets Python divides 5 by 3 and adds that to 13, giving 14.67. That looks close enough to plausible to slip past you, which is the worst kind of wrong.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'division-type',
          question: 'What does `print(8 / 4)` show?',
          options: ['2', '2.0', '4', '0.5'],
          answer: 1,
          explain:
            'Division always hands back the kind of number that has room for a fraction, whether or not it needs one.',
        },
        {
          id: 'why-the-dot',
          question: 'Why does dividing give a dot even when the answer is exact?',
          options: [
            'Python cannot tell whether it divided exactly',
            'It has to pick one kind of number to return, before knowing the answer',
            'It is a display setting',
            'Only some versions of Python do this',
          ],
          answer: 1,
          explain:
            'One operation, one kind of result. Since some divisions have a fractional part, all of them return the kind that can hold one.',
        },
        {
          id: 'precedence',
          question: 'Which part of `10 - 2 * 3` does Python work out first?',
          options: [
            '`10 - 2`, because it is on the left',
            '`2 * 3`',
            'Both at once',
            'It depends on the values',
          ],
          answer: 1,
          explain:
            'Multiply and divide happen before add and subtract, wherever they sit in the line.',
        },
        {
          id: 'brackets-first',
          question: 'How do you make an addition happen before a multiplication?',
          options: [
            'Write it on a separate line',
            'Put a space around it',
            'Put brackets around it',
            'It is not possible',
          ],
          answer: 2,
          explain: 'Brackets are worked out first, which is how you say what you meant.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'Numbers you want counted with go in without quotes.',
          '`+`, `-` and `*` behave as you expect. Multiply is a star.',
          '`/` always gives a number with a decimal point, even when it divides exactly.',
          'It does that because it must choose one kind of result before knowing the answer.',
          'Multiply and divide happen before add and subtract. Brackets override that.',
        ],
        homework:
          'On your own machine, work out how many minutes you have been alive. Write it as a sum — your age, times 365, times 24, times 60 — rather than working it out yourself, and put a comment above it saying what each number is.',
      },
    },
  ],
});
