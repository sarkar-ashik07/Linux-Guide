/**
 * Chapter 1, lesson 6 — `//` and `%`.
 *
 * Split out of the arithmetic lesson, where these two shared twelve minutes
 * with four other operators, float division and precedence, and had one
 * exercise between them. Modulo is one of the harder ideas in the chapter and
 * it now gets its own screens and its own reps.
 *
 * The anchor is deliberately not arithmetic: it is putting people in cars.
 * Everybody has divided something into groups and had some left over, and that
 * memory is the thing to hang `//` and `%` on.
 */

import { definePythonLesson } from '../../../authoring';
import { printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'sharing-things-out',
  title: 'Sharing things out',
  summary: 'Answer two different questions about dividing: how many fit, and what is left over.',
  minutes: 11,
  weight: 'standard',
  objectives: [
    'Use `//` to get whole groups and `%` to get the remainder',
    'Choose which of the two a question is really asking for',
    'Use `%` to tell whether a number divides evenly',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'The problem: a dot is not always the answer you want',
      body: [
        {
          type: 'paragraph',
          text: 'Thirteen people need to get somewhere. Each car holds four.',
        },
        {
          type: 'paragraph',
          text: 'Divide thirteen by four and Python says `3.25`. That is arithmetically correct and completely useless. There is no such thing as a quarter of a car.',
        },
        {
          type: 'paragraph',
          text: 'What you actually wanted to know was one of two things, and they are different questions.',
        },
        {
          type: 'list',
          items: [
            'How many cars fill up completely? **Three.**',
            'How many people are left standing after those three drive off? **One.**',
            'How many cars do you need in total? **Four** — three full, one with a single passenger.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Ordinary division answers none of those. Python has a separate symbol for each of the first two.',
        },
      ],
    },
    {
      kind: 'reference',
      title: 'Two more symbols',
      rows: [
        { syntax: 'a / b', meaning: 'Divide, keeping the fraction. Always has a dot.' },
        {
          syntax: 'a // b',
          meaning: 'How many whole times `b` fits into `a`. Throws the rest away.',
        },
        { syntax: 'a % b', meaning: 'What is left over after those whole times.' },
      ],
    },
    {
      kind: 'example',
      title: 'The cars',
      code: 'print(13 / 4)\nprint(13 // 4)\nprint(13 % 4)',
      output: '3.25\n3\n1\n',
      note: [
        {
          type: 'paragraph',
          text: 'Three full cars, one person left over. `3` and `1` are both useful; `3.25` is neither.',
        },
        {
          type: 'paragraph',
          text: 'Notice that `//` and `%` gave whole numbers, with no dot. They are answering questions about whole things, so they hand back whole numbers.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'whole-boxes',
      prompt:
        'You have 30 eggs and boxes that hold 12. Show how many boxes you can fill completely.',
      solution: 'print(30 // 12)',
      check: (context) => succeeded(context) && printedExactly(context, '2'),
      hints: [
        'You want whole boxes, so a leftover fraction is no use to you.',
        'That rules out the ordinary division symbol.',
        'The one you want is the slash, twice.',
      ],
      explain:
        'Two full boxes. Ordinary division would have said `2.5`, and half a box of eggs is not a thing.',
    },
    {
      kind: 'drill',
      id: 'eggs-left-over',
      prompt: 'Same 30 eggs and boxes of 12. Now show how many eggs are left over.',
      starter: '',
      solution: 'print(30 % 12)',
      check: (context) => succeeded(context) && printedExactly(context, '6'),
      hints: [
        'This is the other question about the same division.',
        'You want what did not fit into a whole box.',
        'The symbol is the percent sign, and it has nothing to do with percentages.',
      ],
      explain:
        'Two full boxes and six eggs over. Together, `//` and `%` describe the whole situation, which is why they usually turn up as a pair.',
    },
    {
      kind: 'read',
      title: 'Reading a total back into parts',
      body: [
        {
          type: 'paragraph',
          text: 'This pairing is how you turn one number into human-sized pieces.',
        },
        {
          type: 'paragraph',
          text: 'A stopwatch says 150 minutes. Nobody says "a hundred and fifty minutes" out loud — they say two hours thirty.',
        },
        {
          type: 'paragraph',
          text: 'Hours are how many whole sixties fit in. Minutes are what is left. That is exactly `//` and `%` with 60.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Minutes into hours and minutes',
      code: 'print(150 // 60)\nprint(150 % 60)',
      output: '2\n30\n',
      note: [
        {
          type: 'paragraph',
          text: 'Two and thirty. The same two symbols, the same pairing, a completely different problem.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'seconds-to-minutes',
      prompt:
        'A track is 200 seconds long. Show the whole minutes, then the seconds left over, on two lines.',
      solution: 'print(200 // 60)\nprint(200 % 60)',
      check: (context) => {
        const lines = printedLines(context);
        return succeeded(context) && lines.length === 2 && lines[0] === '3' && lines[1] === '20';
      },
      hints: [
        'Two answers means two lines, so two instructions.',
        'Sixty seconds in a minute, so sixty is the number you divide by in both.',
        'Whole minutes first, then the leftover.',
      ],
      explain:
        'Three minutes twenty. You have just written the arithmetic behind every clock display you have ever looked at.',
    },
    {
      kind: 'read',
      title: 'The trick everyone uses it for',
      body: [
        {
          type: 'paragraph',
          text: 'There is one use of `%` you will meet constantly, and it is worth spotting now.',
        },
        {
          type: 'paragraph',
          text: 'If a number divides evenly, there is nothing left over — so the remainder is zero. If it does not, the remainder is something other than zero.',
        },
        {
          type: 'paragraph',
          text: 'That makes `%` a way of asking "does this divide evenly?", which is how programs check whether a number is even, or whether something is every third item.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print(10 % 2)\nprint(11 % 2)',
      question: 'Ten and eleven, each divided by two. What are the two remainders?',
      options: ['5 and 5.5', '0 and 1', '1 and 0', '2 and 2'],
      answer: 1,
      whenRight: 'Ten splits into fives with nothing over. Eleven leaves one behind.',
      whenWrong:
        'Work it out on paper first: how many twos fit into ten, and is there anything left? Then do the same for eleven, and run it.',
    },
    {
      kind: 'example',
      title: 'Even and odd',
      code: 'print(10 % 2)\nprint(11 % 2)',
      output: '0\n1\n',
      note: [
        {
          type: 'paragraph',
          text: 'Every even number gives `0` here and every odd number gives `1`. There is no third possibility, because the only leftovers from dividing by two are none or one.',
        },
        {
          type: 'paragraph',
          text: 'In Chapter 4 you will use exactly this to make a program take a different path for even numbers than for odd ones.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'divisible-by-seven',
      prompt: 'Show whether 91 divides evenly by 7, by showing the remainder.',
      solution: 'print(91 % 7)',
      check: (context) => succeeded(context) && printedExactly(context, '0'),
      hints: [
        'You are asking whether anything is left over.',
        'That is the remainder symbol, not the whole-groups one.',
        'A result of zero means it divided evenly.',
      ],
      explain:
        'Zero, so 91 is exactly thirteen sevens. Checking for a remainder of zero is how a program answers "does this go in evenly" without any guesswork.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'which-symbol-whole',
          question:
            'You want the whole number of times something fits, and nothing else. Which symbol?',
          options: ['`/`', '`//`', '`%`', '`*`'],
          answer: 1,
          explain: '`//` divides and throws the fraction away, giving a whole number.',
        },
        {
          id: 'modulo-result',
          question:
            'Twenty-three sweets are shared between five children. What does `23 % 5` tell you?',
          options: [
            'How many each child gets',
            'How many children there are',
            'How many sweets are left over',
            'How many sweets there were',
          ],
          answer: 2,
          explain:
            'Each child gets four, which is `23 // 5`. The three left in the bag is `23 % 5`.',
        },
        {
          id: 'remainder-zero',
          question: 'A number `%` 3 gives 0. What does that tell you?',
          options: [
            'The number is zero',
            'The number divides evenly by three',
            'The number is less than three',
            'Something went wrong',
          ],
          answer: 1,
          explain: 'Nothing left over means it went in a whole number of times.',
        },
        {
          id: 'pair-of-answers',
          question: 'Why are `//` and `%` usually used together?',
          options: [
            'One does not work without the other',
            'Between them they describe the whole division — the groups and the leftover',
            'They are faster as a pair',
            'Python requires it',
          ],
          answer: 1,
          explain:
            'Two hours and thirty minutes; two boxes and six eggs. One number each, and together they account for everything.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          '`/` keeps the fraction. `//` gives whole groups. `%` gives what is left over.',
          '`//` and `%` hand back whole numbers, with no dot.',
          'Used together they turn one total into human-sized parts — hours and minutes, boxes and leftovers.',
          'A `%` result of zero means the number divided evenly.',
          '`n % 2` is `0` for every even number and `1` for every odd one.',
        ],
        homework:
          'On your own machine, write a file that takes a number of minutes and shows it as hours and minutes. Try it with 45, with 60, and with 200, and check each answer against a clock in your head.',
      },
    },
  ],
});
