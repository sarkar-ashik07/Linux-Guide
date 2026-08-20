/**
 * Chapter 2, lesson 2 — reassignment, and `x = x + 1`.
 *
 * Heavy, and it is the payoff for insisting on the arrow reading in lesson 1.
 * `x = x + 1` has no solution as an equation, and a learner still reading `=`
 * as "equals" hits a wall here that no amount of practice gets them over. The
 * fix is the model, not the reps.
 *
 * Two traces, because this is exactly what a trace is for: a value changing
 * under a name that does not.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'changing-what-a-name-points-at',
  title: 'Changing what a name points at',
  summary:
    'Point a name somewhere new, and meet the line that makes no sense until you stop reading it as maths.',
  minutes: 15,
  weight: 'heavy',
  objectives: [
    'Point an existing name at a new value',
    'Explain why `x = x + 1` is not a contradiction',
    'Keep a running total across several lines',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'A name is not stuck',
      body: [
        {
          type: 'paragraph',
          text: 'A name is a label, and a label can be moved. Pointing a name at something new is done exactly the same way you pointed it in the first place.',
        },
        {
          type: 'paragraph',
          text: 'Python does not object, does not warn you, and does not keep the old value. The name simply points somewhere else from that line onwards.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Pointed twice',
      code: 'score = 0\nscore = 10\nprint(score)',
      output: '10\n',
      note: [
        {
          type: 'paragraph',
          text: 'Nothing here is wrong or wasteful. Line 1 was true while it was true, and line 2 replaced it. `print` runs last and sees whatever the name points at by then.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The line that looks impossible',
      body: [
        {
          type: 'paragraph',
          text: 'Now here is the one that stops people. Read it as maths and it says something absurd.',
        },
        {
          type: 'terminal',
          lines: ['x = x + 1'],
        },
        {
          type: 'paragraph',
          text: 'As an equation there is no number this could be true for. Nothing is one more than itself. If that reading is the one in your head, this line looks like a contradiction and the whole chapter starts feeling unreliable.',
        },
        {
          type: 'paragraph',
          text: 'Before you read on, decide what you think it does.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'x = 5\nx = x + 1\nprint(x)',
      question: 'What appears?',
      options: ['5', '6', 'Nothing — it is a contradiction', 'An error'],
      answer: 1,
      whenRight: 'The right-hand side was worked out first, which is what makes the line sensible.',
      whenWrong:
        'Run it, then read lesson 1 again on which side of the arrow gets worked out first. Then look at the trace on the next screen.',
    },
    {
      kind: 'read',
      title: 'Why it is not a contradiction',
      body: [
        {
          type: 'paragraph',
          text: 'It works because of the rule from lesson 1: **the right-hand side is worked out first, and only then is the name pointed.**',
        },
        {
          type: 'paragraph',
          text: 'So the line happens in two steps, and the `x` on each side is doing a different job.',
        },
        {
          type: 'table',
          headers: ['Step', 'What happens'],
          rows: [
            ['1', 'Look up `x`. It is 5. Add 1. The answer is 6.'],
            ['2', 'Point the name `x` at 6.'],
          ],
        },
        {
          type: 'paragraph',
          text: 'The `x` on the right is a **question** — what is it now? The `x` on the left is an **instruction** — point it here. By the time step 2 happens, step 1 has already finished with the old value.',
        },
        {
          type: 'paragraph',
          text: 'Said out loud: "x becomes one more than x currently is." That sentence is not a contradiction, and it is exactly what the line means.',
        },
      ],
    },
    {
      kind: 'trace',
      intro: [
        {
          type: 'paragraph',
          text: 'Step through it. Watch the same name hold a different number each time, and remember the panel shows the state **before** each line runs.',
        },
      ],
      code: 'x = 5\nx = x + 1\nx = x + 1',
      steps: [
        { line: 1, state: {}, note: 'Nothing yet.' },
        { line: 2, state: { x: '5' }, note: 'x points at 5. Line 2 is about to look it up.' },
        {
          line: 3,
          state: { x: '6' },
          note: 'Line 2 worked out 5 + 1, then re-pointed x. Line 3 will do the same again.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'add-one',
      prompt:
        'Point a name `count` at 7, then increase it by one using the name itself, then show it.',
      solution: 'count = 7\ncount = count + 1\nprint(count)',
      check: (context) =>
        succeeded(context) && holds(context, 'count', 8) && printedExactly(context, '8'),
      hints: [
        'Three lines: make it, change it, show it.',
        'The middle line has the name on both sides of the equals sign.',
        'Do not type 8 anywhere. Let Python work it out from the 7.',
      ],
      explain:
        'Adding one to a counter is one of the most common lines in programming. From Chapter 6 you will be writing it inside loops without thinking about it.',
    },
    {
      kind: 'drill',
      id: 'running-total',
      prompt:
        'Start a name `total` at 0. Add 5 to it, then add 12 to it, then show it. Use the name each time rather than typing the running answer.',
      solution: 'total = 0\ntotal = total + 5\ntotal = total + 12\nprint(total)',
      check: (context) =>
        succeeded(context) && holds(context, 'total', 17) && printedExactly(context, '17'),
      hints: [
        'Four lines. Three of them change the total.',
        'Each line adds to whatever the name points at right now.',
        'Starting at 0 matters — there has to be something to add to.',
      ],
      explain:
        'This is the accumulator pattern, and it is the shape of most programs that summarise anything. You have just written it by hand; Chapter 6 puts it in a loop.',
    },
    {
      kind: 'read',
      title: 'The shorter way',
      body: [
        {
          type: 'paragraph',
          text: 'Because adding to a name is so common, Python has a shorthand. `total = total + 5` can be written `total += 5`.',
        },
        {
          type: 'paragraph',
          text: 'It does exactly the same thing in exactly the same order. It is not a new idea, only fewer characters, and there is a version for each of the operators you know: `-=`, `*=`, `/=`.',
        },
        {
          type: 'note',
          text: 'Write it the long way until the two-step reading is automatic. The shorthand hides the step that makes the line make sense, and hiding it too early is how the confusion comes back.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Both spellings, same result',
      code: 'total = 10\ntotal = total + 5\nprint(total)\ntotal += 5\nprint(total)',
      output: '15\n20\n',
    },
    {
      kind: 'fix',
      id: 'forgot-to-reassign',
      broken: 'total = 10\ntotal + 5\nprint(total)',
      // Runs, and does nothing. The answer was computed and thrown away.
      wrongOutput: '10\n',
      goal: 'Make it show 15.',
      solution: 'total = 10\ntotal += 5\nprint(total)',
      check: (context) =>
        succeeded(context) && holds(context, 'total', 15) && printedExactly(context, '15'),
      hints: [
        'No error, and the total did not change. Line 2 did run.',
        'Python worked out 15 on line 2. Then it had nowhere to put it.',
        'Working something out and keeping it are two separate things. What is missing?',
      ],
      explain:
        'Python worked out 15, found no name to point at it, and threw it away. This is worth meeting once: a line can run perfectly and still achieve nothing.',
    },
    {
      kind: 'drill',
      id: 'shorthand',
      prompt: 'Point `lives` at 3, take one away using the shorthand, and show what is left.',
      solution: 'lives = 3\nlives -= 1\nprint(lives)',
      check: (context) =>
        succeeded(context) && holds(context, 'lives', 2) && printedExactly(context, '2'),
      hints: [
        'There is a shorthand for subtracting, matching the one for adding.',
        'It is the operator with an equals sign after it.',
        'Same two steps underneath: work out the right side, then re-point the name.',
      ],
      explain:
        "You will see this everywhere in other people's code. Knowing it expands to the long form is what stops it being magic.",
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'why-not-contradiction',
          question: 'Why is `x = x + 1` not a contradiction?',
          options: [
            'Python allows contradictions',
            'The right side is worked out first, before the name is re-pointed',
            'Both sides are worked out at the same moment',
            'It only works for small numbers',
          ],
          answer: 1,
          explain: 'By the time the name is pointed, the old value has already been read and used.',
        },
        {
          id: 'old-value-gone',
          question: 'After `colour = "red"` and then `colour = "blue"`, what happened to red?',
          options: [
            'It is kept as a previous value',
            'Both are stored under the name',
            'Nothing points at it any more',
            'Python raises an error',
          ],
          answer: 2,
          explain:
            'The label moved. There is no history — if you need the old value, point a second name at it first.',
        },
        {
          id: 'expression-thrown-away',
          question: 'A line says `score + 10` and nothing else. What happens?',
          options: [
            'The score goes up by ten',
            'Python works out the answer and discards it',
            'It is an error',
            'Nothing runs on that line',
          ],
          answer: 1,
          explain:
            'The sum is worked out, there is no name to point at the result, and it is thrown away.',
        },
        {
          id: 'shorthand-meaning',
          question: 'What is `count += 3` short for?',
          options: ['`count = count + 3`', '`count = 3`', '`count + 3`', '`count = 3 + count + 3`'],
          answer: 0,
          explain: 'Identical meaning and identical order. Only the typing is shorter.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A name can be pointed at something new at any time. The old value is simply left behind.',
          '`x = x + 1` works because the right side is worked out before the name is re-pointed.',
          'The name on the right is a question. The name on the left is an instruction.',
          'A line that works something out without pointing a name at it throws the answer away.',
          '`+=` is shorthand for the long form, with the same two steps underneath.',
        ],
        homework:
          'On your own machine, write a file that starts a total at zero and adds three separate prices to it, showing the running total after each one. Write it the long way first, then rewrite it with the shorthand and check the output is identical.',
      },
    },
  ],
});
