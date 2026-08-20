/**
 * Chapter 1, lesson 3 — reading a traceback.
 *
 * Third rather than second now. The first draft put it second, immediately
 * after `print`, and gave a learner with one lesson behind them twelve screens
 * and five broken programs. Lesson 2 now teaches names and quotes, which means
 * `NameError` is already familiar when this lesson arrives and the learner is
 * reading tracebacks about something they understand.
 *
 * The `TypeError` fix that used to live here has gone to Chapter 2. It needed
 * the type concept, and teaching that inside a hint was the clearest instance
 * of the pacing problem this chapter was rewritten for.
 */

import { definePythonLesson } from '../../../authoring';
import { printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'when-python-says-no',
  title: 'When Python says no',
  summary:
    'Read an error message and find the mistake. This is the skill that decides whether you keep going.',
  minutes: 15,
  weight: 'heavy',
  objectives: [
    'Read a traceback by starting at the last line',
    'Tell the difference between a mistake found before running and one found while running',
    'Repair the three mistakes beginners make most often',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Being wrong is most of the job',
      body: [
        {
          type: 'paragraph',
          text: 'You have already made Python stop twice, on purpose, in the last lesson. That was the gentle version. This lesson is about what to do when it happens by accident.',
        },
        {
          type: 'paragraph',
          text: 'You are going to write code that does not work. Everyone does, every day, at every level of experience. Experienced programmers see more errors than beginners, not fewer, because they write more code.',
        },
        {
          type: 'paragraph',
          text: 'When Python cannot do what you asked, it stops and prints a message. That message is not a telling-off. It is Python saying where it stopped and why, which is the most useful thing it could possibly tell you.',
        },
        {
          type: 'paragraph',
          text: 'People who give up on programming usually give up here. They read the message as proof they are not the kind of person who can do this. It is the opposite. The message is the help.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Read the last line first',
      body: [
        {
          type: 'paragraph',
          text: 'Here is the message from the last lesson again, in full.',
        },
        {
          type: 'terminal',
          lines: [
            'Traceback (most recent call last):',
            '  File "<lesson>", line 1, in <module>',
            "NameError: name 'hello' is not defined",
          ],
        },
        {
          type: 'paragraph',
          text: 'Three lines, and you read them out of order. Start at the bottom.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            '**The last line** says what went wrong, in a plain sentence. Read this first, every time.',
            '**The middle** says where — which line number, so you know where to look.',
            '**The first line** never changes and never tells you anything. Ignore it.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Beginners read from the top, hit unfamiliar words in the first two lines, and stop. Read from the bottom and the first thing you see is a sentence in English.',
        },
        {
          type: 'note',
          text: 'The last line has a shape: a name, a colon, then the detail. `NameError` is the name of the problem. Everything after the colon describes this particular one.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Two moments a mistake can be found',
      body: [
        {
          type: 'paragraph',
          text: 'Python does not start running your file immediately. First it reads the whole thing to check it can understand it at all. Only then does it start carrying out the steps.',
        },
        {
          type: 'paragraph',
          text: 'That gives two very different moments for a mistake to turn up, and telling them apart saves a lot of confusion.',
        },
        {
          type: 'table',
          headers: ['Found', 'Called', 'What ran'],
          rows: [
            ['While reading', '`SyntaxError`', 'Nothing at all, not even line 1'],
            ['While running', '`NameError` and others', 'Everything above the mistake'],
          ],
        },
        {
          type: 'paragraph',
          text: 'A `SyntaxError` means Python could not make sense of the shape of your code — a missing bracket, a missing quote. It never got as far as doing anything.',
        },
        {
          type: 'paragraph',
          text: 'That is why a `SyntaxError` on line 40 can leave you with no output at all, even though the first 39 lines looked fine. They never ran.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print("first")\nprint("second"',
      question: 'Line 2 is missing its closing bracket. What appears before Python complains?',
      options: ['first', 'first and second', 'Nothing at all', 'second'],
      answer: 2,
      whenRight: 'Nothing ran. Python never got past reading the file.',
      whenWrong:
        'Run it and look at what came out before the message. Then think about which of the two moments in the table above this mistake was found in.',
    },
    {
      kind: 'example',
      title: 'A mistake found while reading',
      code: 'print("first")\nprint("second"',
      output: '',
      raises: {
        type: 'SyntaxError',
        traceback:
          '  File "<lesson>", line 2\n    print("second"\n         ^\nSyntaxError: \'(\' was never closed\n',
      },
      note: [
        {
          type: 'paragraph',
          text: 'The word `first` never appeared, even though that line was perfectly fine. Python was still reading when it gave up.',
        },
        {
          type: 'paragraph',
          text: 'Notice there is no `Traceback (most recent call last):` line here. Nothing was running, so there is no trace of where it got to. The little `^` points at what Python was still waiting on.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Now repair three of them',
      body: [
        {
          type: 'paragraph',
          text: 'These are the three mistakes beginners make most often. You have met the cause of all three already.',
        },
        {
          type: 'paragraph',
          text: 'For each one: read the last line, work out which of the two moments it was found in, then fix it. Do not guess and re-run — read first.',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'missing-closing-quote',
      broken: 'print("Hello)',
      traceback:
        '  File "<lesson>", line 1\n    print("Hello)\n          ^\nSyntaxError: unterminated string literal (detected at line 1)\n',
      goal: 'Make it show Hello.',
      solution: 'print("Hello")',
      check: (context) => succeeded(context) && printedExactly(context, 'Hello'),
      hints: [
        '"Unterminated" means something was started and never finished.',
        '"String literal" is the piece of text. So a piece of text was started and never finished.',
        'A string needs a quote at each end. Count the ones on this line.',
      ],
      explain:
        'Python read on to the end of the file still waiting for that second quote. That is why the mistake is a `SyntaxError` and why nothing ran.',
    },
    {
      kind: 'fix',
      id: 'missing-closing-bracket',
      broken: 'print("hello"',
      traceback:
        '  File "<lesson>", line 1\n    print("hello"\n         ^\nSyntaxError: \'(\' was never closed\n',
      goal: 'Make it show hello.',
      solution: 'print("hello")',
      check: (context) => succeeded(context) && printedExactly(context, 'hello'),
      hints: [
        'The last line names a single character and says what was never done to it.',
        'Brackets come in pairs, the same way quotes do.',
        'The `^` marks the one Python is still waiting on.',
      ],
      explain:
        'Because Python keeps reading, an unclosed bracket often reports a line far below the real mistake. When a `SyntaxError` points somewhere that looks fine, check the lines above it.',
    },
    {
      kind: 'fix',
      id: 'print-without-brackets',
      broken: 'print "hello"',
      traceback:
        '  File "<lesson>", line 1\n    print "hello"\n    ^^^^^^^^^^^^^\nSyntaxError: Missing parentheses in call to \'print\'. Did you mean print(...)?\n',
      goal: 'Make it show hello.',
      solution: 'print("hello")',
      check: (context) => succeeded(context) && printedExactly(context, 'hello'),
      hints: [
        'This is one where the last line tells you outright. Read it.',
        '"Parentheses" is the other word for brackets.',
        'Remember the shape from lesson 1: a name, then brackets, then what to work on.',
      ],
      explain:
        'This worked in Python 2, which is why you will still see it in old tutorials and old answers online. If a code sample you copied fails like this, it is older than Python 3.',
    },
    {
      kind: 'fix',
      id: 'two-lines-one-broken',
      broken: 'print("counting")\nprint(1 + one)',
      traceback:
        "Traceback (most recent call last):\n  File \"<lesson>\", line 2, in <module>\nNameError: name 'one' is not defined. Did you mean: 'None'?\n",
      goal: 'Make it show counting, then 2.',
      solution: 'print("counting")\nprint(1 + 1)',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) && lines.length === 2 && lines[0] === 'counting' && lines[1] === '2'
        );
      },
      hints: [
        'This one is found while running, not while reading. Something did appear before it stopped.',
        'The middle line of the traceback says which line failed. It is not line 1.',
        'Python went looking for a name. What did you actually want on the right of that plus sign?',
      ],
      explain:
        'This is the difference from the three above: `counting` was printed before Python stopped. Everything above a running mistake has already happened, and sometimes that matters — it may have written a file or sent something.',
    },
    {
      kind: 'fix',
      id: 'missing-comma',
      broken: 'print("one" "two")',
      // Runs, and is quietly wrong. No traceback to read at all.
      wrongOutput: 'onetwo\n',
      goal: 'Make it show the two words with a space between them: one two',
      solution: 'print("one", "two")',
      check: (context) => succeeded(context) && printedExactly(context, 'one two'),
      hints: [
        'There is no error here. It ran, and the answer is wrong — which is harder to spot.',
        'Lesson 1 showed how to give `print` two separate things at once.',
        'Something small is missing between the two strings.',
      ],
      explain:
        'This is the mistake with no safety net. Python happily joins two strings written side by side, so nothing complains and the space you expected never appears. The only thing that catches it is you reading the output.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'which-line-first',
          question: 'Which line of a traceback do you read first?',
          options: ['The first line', 'The longest line', 'The last line', 'The one with a number'],
          answer: 2,
          explain: 'The last line names the problem in a plain sentence. The rest says where.',
        },
        {
          id: 'syntax-nothing-runs',
          question:
            'A file has 40 lines and a missing bracket on line 40. How much output do you get?',
          options: ['None', 'The first 39 lines of output', 'All of it', 'Only line 40'],
          answer: 0,
          explain:
            'Python reads the whole file before it runs any of it. A `SyntaxError` means it never started.',
        },
        {
          id: 'no-traceback-header',
          question: 'A `SyntaxError` has no "Traceback (most recent call last)" line. Why not?',
          options: [
            'It is a shorter kind of error',
            'Nothing was running, so there is no trace of where it got to',
            'Python forgot to print it',
            'It only appears for long files',
          ],
          answer: 1,
          explain:
            'That header introduces a trace of what was running. During reading, nothing is.',
        },
        {
          id: 'errors-are-normal',
          question: 'You hit three errors in your first hour. What does that tell you?',
          options: [
            'You are not suited to this',
            'Python is unreliable',
            'You are writing code',
            "You should copy someone else's file instead",
          ],
          answer: 2,
          explain:
            'Errors are the ordinary working condition of programming. The skill being built is reading them, not avoiding them.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'An error says where Python stopped and why. It is information, not a verdict.',
          'Read the last line first. It names the problem in plain words.',
          'Python reads the whole file before running any of it.',
          'A `SyntaxError` is found while reading, so nothing runs at all.',
          'Other errors are found while running, so everything above them already happened.',
          'The `^` marker points at what Python was looking at when it gave up.',
        ],
        homework:
          'Take a working file on your own machine and break it on purpose, one thing at a time. Remove a quote, run it, read the message, put it back. Remove a bracket, run it, read it, put it back. Doing this deliberately while nothing is at stake is how the panic stops.',
      },
    },
  ],
});
