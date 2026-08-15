import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, isFileAt, outputContains } from '../../../checks';

/**
 * The lesson where Chapter 6 and Chapter 7 lock together.
 *
 * Chapter 6 taught that the shell expands a pattern before the command runs.
 * Here that fact stops being a curiosity and starts producing wrong answers:
 * `find . -name *.txt` is expanded against the current directory, so `find`
 * never sees the pattern and searches for one literal name instead.
 *
 * Both outcomes are shown, and the silent one is shown second because it is
 * the dangerous one. With several matches the shell hands `find` a stray path
 * and it refuses; with exactly one, it quietly searches for the wrong thing
 * and reports a partial answer that looks complete.
 *
 * The emulator was corrected to refuse the stray path, because a sandbox that
 * accepted it would have taught the quotes as superstition.
 */
export default defineLesson({
  slug: 'searching-by-pattern',
  title: 'Searching by pattern',
  summary:
    'Search for a whole group of names at once. This is the one place a pattern must be kept away from the shell, and the lesson shows why.',
  minutes: 10,
  objectives: [
    'Search by pattern rather than by exact name',
    'Explain why the pattern needs quotes here',
    'Recognise both ways an unquoted pattern goes wrong',
    'Search for names you only partly remember',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Exact names are the easy case. More often you remember that it was a spreadsheet, or that it began with "invoice", and not much else.',
    },
    {
      type: 'paragraph',
      text: '`-name` takes the same patterns you learned last chapter: `*` for any run of characters, `?` for exactly one, `[abc]` for one from a list.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ mkdir -p deep',
        'ash@linux-box:~/practice$ echo a > one.txt',
        'ash@linux-box:~/practice$ echo b > two.txt',
        'ash@linux-box:~/practice$ echo c > deep/three.txt',
        'ash@linux-box:~/practice$ find . -name "*.txt"',
        './deep/three.txt',
        './one.txt',
        './two.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Three files, one of them a directory down. Now look again at what was typed, because those quotation marks are the whole lesson.',
    },
    { type: 'heading', text: 'Why the quotes are there' },
    {
      type: 'paragraph',
      text: 'Chapter 6 told you something that mattered more than it seemed at the time. The shell expands a pattern **before** the command runs, and the command never sees the star.',
    },
    {
      type: 'paragraph',
      text: 'That was helpful with `rm` and `ls`, where you wanted the shell to name the files for you. Here it is the opposite of what you want.',
    },
    {
      type: 'note',
      text: 'You are not asking about the files here. You are asking `find` to carry the pattern down into directories the shell knows nothing about. So the pattern has to reach `find` intact.',
    },
    {
      type: 'paragraph',
      text: 'Quotation marks stop the shell touching it. Without them the shell gets there first, and there are two ways that goes wrong.',
    },
    { type: 'heading', text: 'The loud way' },
    {
      type: 'paragraph',
      text: 'You are standing in a directory holding `one.txt` and `two.txt`. Type the same search without quotes.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find . -name *.txt',
        "find: paths must precede expression: 'two.txt'",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The shell replaced `*.txt` with the two names it found here, so `find` was handed `-name one.txt two.txt` and refused. It will not guess which one you meant.',
    },
    {
      type: 'paragraph',
      text: 'That is the good outcome. You get a message, you add the quotes, you move on.',
    },
    { type: 'heading', text: 'The quiet way' },
    {
      type: 'paragraph',
      text: 'Now remove one of them, so the pattern matches exactly one file here, and run the same command again.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rm two.txt',
        'ash@linux-box:~/practice$ find . -name *.txt',
        './one.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'warning',
      text: 'No error, and a wrong answer. `deep/three.txt` is still there and still ends in `.txt`. But the shell had already turned the pattern into `one.txt`, so nothing else could ever have matched.',
    },
    {
      type: 'paragraph',
      text: 'A search that quietly reports less than it should is worse than one that fails. You would stop looking.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find . -name "*.txt"',
        './deep/three.txt',
        './one.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'Quote every pattern you give to `-name`, always, without deciding each time whether it matters. It costs two characters and it removes the whole problem.',
    },
    { type: 'heading', text: 'Half a name is enough' },
    {
      type: 'paragraph',
      text: 'A star at either end catches names you only partly remember.',
    },
    {
      type: 'table',
      headers: ['Pattern', 'Matches'],
      rows: [
        ['`"*.txt"`', 'Anything ending in `.txt`'],
        ['`"report*"`', 'Anything starting with `report`'],
        ['`"*report*"`', 'Anything with `report` anywhere in the name'],
        ['`"?????.txt"`', 'A five-character name ending in `.txt`'],
      ],
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find /etc -name "host*"',
        '/etc/hostname',
        '/etc/hosts',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two files, and you only had to remember the beginning of the name.',
    },
    { type: 'heading', text: 'Capitals count' },
    {
      type: 'paragraph',
      text: 'Chapter 2 said Linux treats capitals as different letters, and `-name` is no exception. `"*.TXT"` will not match `report.txt`.',
    },
    {
      type: 'paragraph',
      text: 'If you are unsure how a name was written, match less of it. `"*report*"` finds the file whatever comes before or after.',
    },
  ],
  commands: [
    { command: 'find <where> -name "<pattern>"', description: 'Search by pattern, quoted' },
    { command: 'find . -name "*.txt"', description: 'Every name ending in `.txt`, at any depth' },
    { command: 'find . -name "report*"', description: 'Every name starting with `report`' },
    { command: 'find . -name "*report*"', description: 'Every name containing `report`' },
  ],
  drills: [
    {
      id: 'pattern-quoted',
      prompt: 'Search from where you are standing for every name ending in `.txt`.',
      answer: 'find . -name "*.txt"',
      accept: ['^find \\. -name "\\*\\.txt"$', "^find \\. -name '\\*\\.txt'$"],
      reject: ['find . -name *.txt', 'find . -name .txt', 'ls *.txt', 'find . "*.txt"'],
      hint: 'The pattern has to reach `find` untouched, so keep the shell off it.',
      explain:
        'Without the quotes the shell expands the pattern against this directory, and `find` never receives it.',
    },
    {
      id: 'pattern-prefix',
      prompt: 'Search `/etc` for every name that begins with `host`.',
      answer: 'find /etc -name "host*"',
      accept: ['^find /etc -name "host\\*"$', "^find /etc -name 'host\\*'$"],
      reject: [
        'find /etc -name host*',
        'find /etc -name "*host"',
        'find /etc host*',
        'ls /etc/host*',
      ],
      hint: 'The star goes where the part you do not remember starts.',
      explain:
        'It finds `hostname` and `hosts`, which is exactly the pair you were half-recalling.',
    },
    {
      id: 'pattern-anywhere',
      prompt:
        'You remember the word `report` was somewhere in the name, but not where. Search your home directory for it.',
      answer: 'find ~ -name "*report*"',
      accept: ['^find ~ -name "\\*report\\*"$', "^find ~ -name '\\*report\\*'$"],
      reject: [
        'find ~ -name "report*"',
        'find ~ -name "*report"',
        'find ~ -name report',
        'find ~ report',
      ],
      hint: 'A star at each end lets anything sit before and after the part you do remember.',
      explain:
        'When you are unsure how a name was written, match less of it. This is the pattern to reach for first.',
    },
  ],
  lab: {
    brief:
      'Make the mistake on purpose, in a place where it cannot cost you anything, and see both ways it goes wrong.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch7-l2-build',
        text: 'In `~/practice`, make `one.txt`, `two.txt`, and `deep/three.txt` inside a new `deep`',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/one.txt') &&
          isFileAt(shell, '/home/ash/practice/two.txt') &&
          isFileAt(shell, '/home/ash/practice/deep/three.txt'),
      },
      {
        id: 'ch7-l2-quoted',
        text: 'Search from here for every name ending in `.txt`, and find all three',
        check: ({ output }) =>
          outputContains(output, './deep/three.txt') &&
          outputContains(output, './one.txt') &&
          outputContains(output, './two.txt'),
      },
      {
        id: 'ch7-l2-loud-failure',
        text: 'Run the same search without quotes, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'paths must precede expression'),
      },
      {
        id: 'ch7-l2-quiet-failure',
        text: 'Remove `two.txt`, then run the unquoted search again and watch it miss the deep file',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -name \*\.txt$/) &&
          outputContains(output, './one.txt') &&
          !outputContains(output, 'three.txt'),
      },
      {
        id: 'ch7-l2-put-it-right',
        text: 'Quote it, and find the deep file that was there the whole time',
        check: ({ output }) => outputContains(output, './deep/three.txt'),
      },
      {
        id: 'ch7-l2-prefix',
        text: 'Search `/etc` for every name beginning with `host`',
        check: ({ output }) =>
          outputContains(output, '/etc/hostname') && outputContains(output, '/etc/hosts'),
      },
    ],
    solution: [
      'mkdir -p practice/deep',
      'cd practice',
      'echo a > one.txt',
      'echo b > two.txt',
      'echo c > deep/three.txt',
      'find . -name "*.txt"',
      'find . -name *.txt',
      'rm two.txt',
      'find . -name *.txt',
      'find . -name "*.txt"',
      'find /etc -name "host*"',
    ],
  },
  quiz: [
    {
      id: 'ch7-l2-why-quotes',
      question: 'Why does a pattern need quotes with `find -name`, when `rm *.txt` needs none?',
      options: [
        '`find` cannot read patterns that the shell has touched',
        'With `rm` you want the shell to name the files; with `find` the pattern must travel deeper than the shell can see',
        'Quotes make the search faster',
        '`find` requires quotes around all of its arguments',
      ],
      answer: 1,
      explain:
        'The shell only ever expands against one directory. `find` is going into directories the shell never looked in.',
    },
    {
      id: 'ch7-l2-which-is-worse',
      question:
        'Unquoted, a search either refuses or returns a short answer. Which should worry you more?',
      options: [
        'The refusal, because the command did not run',
        'They are equally bad',
        'The short answer, because nothing tells you results are missing',
        'Neither — both are harmless',
      ],
      answer: 2,
      explain:
        'A refusal makes you fix it. A quietly incomplete answer makes you stop looking for a file that is still there.',
    },
    {
      id: 'ch7-l2-half-remembered',
      question:
        'You know the name had `budget` in it somewhere but cannot recall the rest. What do you search for?',
      options: ['`"budget"`', '`"budget*"`', '`"*budget*"`', '`"*budget"`'],
      answer: 2,
      explain:
        'A star at each end allows anything before and after. The other three all assume you remember where the word sat.',
    },
    {
      id: 'ch7-l2-capitals',
      question: 'Will `find . -name "*.TXT"` find a file called `notes.txt`?',
      options: [
        'No — capitals are different letters, and the pattern must match as written',
        'Yes, patterns ignore capitals',
        'Yes, but only inside your home directory',
        'Only if the file was made on the same machine',
      ],
      answer: 0,
      explain:
        'The same rule you met in Chapter 2. When you are unsure how a name was written, match less of it.',
    },
  ],
  recap: {
    points: [
      '`-name` takes the patterns from Chapter 6: `*`, `?` and `[abc]`.',
      '**Always quote the pattern.** The shell expands it otherwise, and `find` never sees it.',
      'Unquoted with several matches here, `find` refuses. With exactly one, it quietly answers wrong.',
      '`"*word*"` is the pattern to reach for when you half-remember a name.',
      'Capitals are different letters, in a pattern as everywhere else.',
    ],
    homework:
      'On your own machine, `cd` to a directory holding a few `.txt` files and run `find . -name *.txt` without quotes. Then run it with them, and compare what came back.',
  },
});
