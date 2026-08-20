/**
 * Chapter 3, lesson 1 — escapes and triple quotes.
 *
 * Not the lesson the roadmap first planned here. That one was "strings and
 * quotes", written before Chapter 1 was rewritten from four lessons to six —
 * and the rewrite gave quotes a whole lesson of their own (Ch1 L2), including
 * single versus double and the apostrophe trick. Repeating it would be a free
 * pass on a chapter's opening screen.
 *
 * What was left over is the part Chapter 1 could not reach: characters that
 * cannot be typed between quotes at all. That is a real gap, it is where the
 * backslash finally gets explained, and `C:\new folder` is one of the best
 * predict blocks available anywhere in the course — the surprise is total and
 * the explanation is one sentence.
 *
 * The lesson is built the way Ch2 L3 was: a contrast the learner can see, then
 * the mechanism, then the name. The mechanism here is that a backslash is not
 * a character, it is an instruction about the next one.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printed, printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'text-that-will-not-fit-on-one-line',
  title: 'Text that will not fit on one line',
  summary:
    'Put a new line, a tab or a quote mark inside a piece of text, and find out what a backslash is for.',
  minutes: 14,
  weight: 'standard',
  objectives: [
    'Put a line break inside a single piece of text',
    'Explain what a backslash does to the character after it',
    'Write a piece of text that spans several lines',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Two lines, one piece of text',
      body: [
        {
          type: 'paragraph',
          text: 'You have printed two lines before, with two `print` calls. That is fine when you are printing. It stops working the moment you want one **value** that holds two lines.',
        },
        {
          type: 'paragraph',
          text: 'Think of the address on a parcel, a shopping list, or the body of a message. Those are one thing, and the line breaks are part of it.',
        },
        {
          type: 'paragraph',
          text: 'The obvious move is to press Enter in the middle of the quotes. Try to picture what Python makes of that.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Pressing Enter inside the quotes',
      code: 'print("Roses are red\nViolets are blue")',
      output: '',
      raises: {
        type: 'SyntaxError',
        traceback:
          '  File "<lesson>", line 1\n    print("Roses are red\n          ^\nSyntaxError: unterminated string literal (detected at line 1)\n',
      },
      note: [
        {
          type: 'paragraph',
          text: '**unterminated** means it was never closed. Python reads a string from the opening quote to the end of that line, and finding no closing quote there, it stops.',
        },
        {
          type: 'paragraph',
          text: 'The arrow points at the opening quote — the mark that started something Python could not finish.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The backslash is an instruction',
      body: [
        {
          type: 'paragraph',
          text: 'A new line has to go in as a character, and no key on the keyboard types one into a string. So Python has a way to spell it out.',
        },
        {
          type: 'paragraph',
          text: 'Inside a string, a **backslash** changes the meaning of the character after it. `\\n` is not a backslash followed by an n. It is one character, and that character is a new line.',
        },
        {
          type: 'table',
          headers: ['You type', 'Characters stored', 'What it is'],
          rows: [
            ['`n`', '1', 'The letter n'],
            ['`\\n`', '1', 'A new line'],
            ['`\\\\`', '1', 'A backslash'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Two keys pressed, one character stored. That gap between what you type and what is kept is the whole idea, and it is where the surprise later in this lesson comes from.',
        },
        {
          type: 'note',
          text: 'The pair is called an **escape sequence** — the backslash escapes the next character from its usual meaning.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'one-value-two-lines',
      prompt:
        'Point a name called `address` at **one** piece of text holding two lines: Ada on the first, London on the second. Then print it.',
      solution: 'address = "Ada\\nLondon"\nprint(address)',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          holds(context, 'address', 'Ada\nLondon') &&
          lines.length === 2 &&
          lines[0] === 'Ada' &&
          lines[1] === 'London'
        );
      },
      hints: [
        'One name, one value, and the value has a line break in the middle of it.',
        'Two `print` calls would show the same thing and would not make one value. This asks for one.',
        'The line break is spelled with two keys and stored as one character.',
      ],
      explain:
        'That value can now be passed around, joined to other text, or written to a file, and the line break travels with it. Two `print` calls could not do that.',
    },
    {
      kind: 'reference',
      title: 'The escapes worth knowing',
      rows: [
        { syntax: '`\\n`', meaning: 'A new line. By far the most used.' },
        { syntax: '`\\t`', meaning: 'A tab. Lines things up in columns.' },
        { syntax: '`\\\\`', meaning: 'A single backslash, as an ordinary character.' },
        { syntax: '`\\"`', meaning: 'A double quote that does not close the string.' },
        { syntax: "`\\'`", meaning: 'A single quote that does not close the string.' },
      ],
    },
    {
      kind: 'example',
      title: 'Tabs line things up',
      code: 'print("Item\\tPrice")\nprint("Tea\\t2.50")\nprint("Coffee\\t3.10")',
      output: 'Item\tPrice\nTea\t2.50\nCoffee\t3.10\n',
      note: [
        {
          type: 'paragraph',
          text: 'A tab jumps to the next column stop rather than adding a fixed number of spaces. That is why the prices line up even though `Tea` and `Coffee` are different lengths.',
        },
        {
          type: 'paragraph',
          text: 'The last two escapes in the table solve the problem Chapter 1 left open. There you used single quotes to hold an apostrophe. `\\"` is what you reach for when the text needs both kinds.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'two-columns',
      prompt:
        'Print exactly two lines, each with a tab between the two columns: Name and Town on the first, Ada and London on the second.',
      solution: 'print("Name\\tTown")\nprint("Ada\\tLondon")',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          lines.length === 2 &&
          lines[0] === 'Name\tTown' &&
          lines[1] === 'Ada\tLondon'
        );
      },
      hints: [
        'Two `print` calls this time, one per line.',
        'A tab is an escape, spelled the same way a new line is but with a different letter.',
        'Spaces are not tabs. The check is looking for the tab character itself.',
      ],
      explain:
        'This is how a program prints something a spreadsheet can open. Tab-separated columns are a real format, not a formatting trick.',
    },
    {
      kind: 'predict',
      code: 'print("C:\\new folder")',
      question: 'This is a Windows folder path, typed exactly as it looks. What appears?',
      options: [
        '`C:\\new folder`',
        'Two lines, the second starting with `ew`',
        'An error about the backslash',
        '`C:new folder`',
      ],
      answer: 1,
      whenRight:
        'You read the string the way Python does rather than the way it looks to a person.',
      whenWrong:
        'Run it. Then read the two characters after the colon, and check them against the table two screens back.',
    },
    {
      kind: 'read',
      title: 'Why that happened',
      body: [
        {
          type: 'paragraph',
          text: 'Nothing unusual took place. Python saw a backslash, looked at the next character, found an `n`, and stored one new line. The word `new` lost its first letter to an escape.',
        },
        {
          type: 'paragraph',
          text: 'The path was never wrong on the screen. It was wrong the moment it became a string, and no error was raised because `\\n` is perfectly valid.',
        },
        {
          type: 'paragraph',
          text: 'This is the second time in this course a program has run happily and produced the wrong thing. It will not be the last, and noticing it is a skill worth practising.',
        },
        {
          type: 'paragraph',
          text: 'The repair is in the table: `\\\\` stores one ordinary backslash. Every Windows path written into Python source needs it.',
        },
      ],
    },
    {
      kind: 'fix',
      id: 'windows-path',
      broken: 'print("C:\\new folder")',
      // Runs, and is wrong. The `\n` was read as an escape.
      wrongOutput: 'C:\new folder\n',
      goal: 'Make it show `C:\\new folder` on one line.',
      solution: 'print("C:\\\\new folder")',
      check: (context) => succeeded(context) && printedExactly(context, 'C:\\new folder'),
      hints: [
        'The output is on two lines, so something in the string became a new line.',
        'You want a backslash to stay a backslash rather than change the letter after it.',
        'There is a row in the table for exactly this, and it is the shortest one.',
      ],
      explain:
        'A backslash that means itself has to say so. This one line has cost more beginner hours than any other single character in Python.',
    },
    {
      kind: 'read',
      title: 'When there are too many to count',
      body: [
        {
          type: 'paragraph',
          text: 'A `\\n` or two is readable. A twelve-line letter written that way is not, and counting the escapes to check them is nobody\u2019s idea of a good time.',
        },
        {
          type: 'paragraph',
          text: 'So Python has a second kind of quoting. Open with **three** quote marks and the string runs until three more, across as many lines as you like. Every line break you type is kept.',
        },
        {
          type: 'paragraph',
          text: 'It is the same kind of value. A triple-quoted string is an ordinary `str`, and nothing later in this chapter treats it differently.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Three quotes at each end',
      code: 'message = """Dear Sam,\n\nYour order is ready.\n"""\nprint(message)',
      output: 'Dear Sam,\n\nYour order is ready.\n\n',
      note: [
        {
          type: 'paragraph',
          text: 'Read the end of that output carefully. There is a blank line after the last sentence, and it is not a mistake.',
        },
        {
          type: 'paragraph',
          text: 'The closing `"""` sits on its own line, so the line break before it is part of the string. `print` then adds its own. Put the closing marks straight after the full stop and the blank line goes away.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'triple-quoted-list',
      prompt:
        'Point a name called `note` at a triple-quoted string holding three lines — `Shopping:`, then `bread`, then `milk` — and print it.',
      solution: 'note = """Shopping:\nbread\nmilk"""\nprint(note)',
      check: (context) => {
        const value = context.globals.note;
        if (typeof value !== 'string') return false;
        // Either placement of the closing marks is correct, so a trailing blank
        // line is accepted rather than failing a right answer on punctuation.
        const lines = value.split('\n').filter((line) => line !== '');
        return (
          succeeded(context) &&
          lines.length === 3 &&
          lines[0] === 'Shopping:' &&
          lines[1] === 'bread' &&
          lines[2] === 'milk' &&
          printed(context, 'bread')
        );
      },
      hints: [
        'Three quote marks open it and three close it. In between, press Enter as normal.',
        'No `\\n` is needed anywhere in this one.',
        'The three lines go on three lines. That is the point of writing it this way.',
      ],
      explain:
        'Compare this with the same text written using escapes. When the line breaks outnumber the words, triple quotes are the readable choice.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-backslash-does',
          question: 'Inside a string, what does a backslash do?',
          options: [
            'Nothing — it is an ordinary character',
            'It changes the meaning of the character after it',
            'It ends the string',
            'It divides the string in two',
          ],
          answer: 1,
          explain: 'Two keys typed, one character stored, and which one depends on the letter.',
        },
        {
          id: 'characters-stored',
          question: 'How many characters does the string `"a\\nb"` hold?',
          options: ['4', '2', '3', '5'],
          answer: 2,
          explain: 'The `a`, the new line, and the `b`. The backslash is not stored.',
        },
        {
          id: 'path-problem',
          question: 'Why does `"C:\\temp"` cause trouble?',
          options: [
            'Windows paths are not allowed in Python',
            'It needs single quotes',
            'The backslash and the `t` become a tab',
            'It is too short to be a path',
          ],
          answer: 2,
          explain:
            'Any letter with an escape meaning is at risk. `\\t` is a tab, so the folder name loses its first letter.',
        },
        {
          id: 'triple-purpose',
          question: 'What is a triple-quoted string useful for?',
          options: [
            'Making text bold',
            'Text that runs over several lines',
            'Text containing numbers',
            'Text that must never change',
          ],
          answer: 1,
          explain: 'The line breaks you type are kept, so no escapes are needed for them.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A line break cannot be typed between quotes — Python stops with a `SyntaxError`.',
          'Inside a string, a backslash changes the meaning of the character after it.',
          '`\\n` is a new line, `\\t` is a tab, and each is stored as **one** character.',
          '`\\\\` stores an ordinary backslash, which is what a Windows path needs.',
          '`\\"` and `\\\'` put a quote mark inside a string of the same kind.',
          'Triple quotes hold text across several lines, keeping every break you type.',
        ],
        homework:
          'On your own machine, write a file that prints a three-line address twice: once from a single string using `\\n`, and once from a triple-quoted string. Check the two are identical. Then try printing the path to a folder on your own computer and see whether it survives.',
      },
    },
  ],
});
