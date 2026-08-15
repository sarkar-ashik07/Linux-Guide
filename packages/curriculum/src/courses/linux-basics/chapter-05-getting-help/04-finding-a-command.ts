import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The question the other lessons cannot answer: what is it *called*?
 *
 * `--help` and `man` both need a name. Searching by what you want to do is the
 * only tool here that works when you do not have one, and it is the difference
 * between a learner who is stuck and a learner who is slow.
 */
export default defineLesson({
  slug: 'finding-a-command',
  title: 'Finding a command',
  summary:
    'Everything so far needed a name. Learn how to search for a command by what you want it to do.',
  minutes: 7,
  objectives: [
    'Search for a command by what it does',
    'Read one line about a command without opening its manual',
    'List everything this machine can do',
  ],
  read: [
    {
      type: 'paragraph',
      text: '`--help` and `man` both have the same weakness. You have to know the name of the thing you are asking about.',
    },
    {
      type: 'paragraph',
      text: '"How do I copy a file?" is a different question, and `apropos` is the command for it. It searches the descriptions rather than the names.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apropos copy',
        'cp               (1)  - copy files and directories',
        'tee              (1)  - copy stdin to a file and to stdout',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Neither command has the word "copy" in its name. You could not have guessed either one, and the search found both.',
    },
    {
      type: 'note',
      text: 'The name means "to the purpose". Use it when you know what you want but not what it is called, which is most of the time when you are new.',
    },
    { type: 'heading', text: 'Searching by a word you do know' },
    {
      type: 'paragraph',
      text: 'It works on any word that might appear in a description.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apropos directory',
        'pwd              (1)  - print the full path of the current directory',
        'cd               (1)  - change the current directory',
        'ls               (1)  - list directory contents',
        'tree             (1)  - show a directory as an indented tree',
        'find             (1)  - search a directory tree by name, type or permission',
        'mkdir            (1)  - create a directory',
        'rmdir            (1)  - remove an empty directory',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Seven commands, two of which this course has not taught you. That list is a map of what the machine can do about directories.',
    },
    { type: 'heading', text: 'One line about a command you can name' },
    {
      type: 'paragraph',
      text: 'When you do have a name and only want the one-line description, `whatis` gives you that and nothing else.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ whatis wc',
        'wc               (1)  - count lines, words and bytes',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It is the `NAME` section of the manual page, on its own. Useful when a command appears in an instruction and you want to know what it is before running it.',
    },
    {
      type: 'warning',
      text: 'Do that before you run a command somebody handed you. One line takes a second to read, and it is the cheapest way to avoid running something you did not understand.',
    },
    { type: 'heading', text: 'Everything at once' },
    {
      type: 'paragraph',
      text: 'This sandbox also has `help`, which lists every command it knows, grouped by the job it does.',
    },
    {
      type: 'note',
      text: '`help` is a feature of this practice terminal, not of Linux. On a real machine the same idea is `apropos .` or the list your package manager can print. Everything else in this chapter is real.',
    },
    { type: 'heading', text: 'Which one to reach for' },
    {
      type: 'paragraph',
      text: 'You now have four ways to ask. They answer different questions, and picking the right one is most of the skill.',
    },
    {
      type: 'table',
      headers: ['What you have', 'What you want', 'Use'],
      rows: [
        ['The name', 'A quick reminder of the options', '`<command> --help`'],
        ['The name', 'Every detail, and examples', '`man <command>`'],
        ['The name', 'One line, before you dare run it', '`whatis <command>`'],
        ['**No name** — only the job', 'To find out what it is called', '`apropos <word>`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Read the first column. Three of the four need a name before you can start, so `apropos` is the one that gets you unstuck.',
    },
  ],
  commands: [
    { command: 'apropos <word>', description: 'Search for commands by what they do' },
    { command: 'whatis <command>', description: 'Show the one-line description of a command' },
    { command: 'help', description: 'List every command in this sandbox' },
  ],
  drills: [
    {
      id: 'search-for-copy',
      prompt: 'You want to copy a file and do not know the command. Search for it.',
      answer: 'apropos copy',
      accept: ['^apropos copy$'],
      reject: ['man copy', 'copy --help', 'whatis copy', 'find copy', 'apropos'],
      hint: 'One word meaning "to the purpose", then what you want to do.',
      explain:
        'It finds `cp`, whose name contains no part of the word "copy". No amount of guessing would have got you there.',
    },
    {
      id: 'search-for-permission',
      prompt: 'Search for the commands that have something to do with permissions.',
      answer: 'apropos permission',
      accept: ['^apropos permission$', '^apropos permissions$'],
      reject: ['man permission', 'whatis permission', 'help permission', 'apropos'],
      hint: 'The same searching command, with a different word.',
      explain:
        'Chapter 4 taught you to read permissions; these are the commands that change them. Finding them without being told is the point.',
    },
    {
      id: 'one-line-about-wc',
      prompt: 'Get the one-line description of `wc`, without opening its manual page.',
      answer: 'whatis wc',
      accept: ['^whatis wc$'],
      reject: ['man wc', 'wc --help', 'apropos wc', 'whatis'],
      hint: 'One word, and it is the question you are asking.',
      explain:
        'It is the `NAME` line of the manual on its own. Quick enough to run on a command before you decide whether to trust it.',
    },
  ],
  lab: {
    brief:
      'Find a command you have never been taught, using only a description of what you want it to do. Nothing here changes a file.',
    objectives: [
      {
        id: 'searched-for-copy',
        text: 'Search for a command that copies files',
        check: ({ line, output }) =>
          commandMatches(line, /^apropos copy$/) && outputContains(output, 'cp'),
      },
      {
        id: 'checked-what-it-is',
        text: 'Get the one-line description of the copying command you just found',
        check: ({ line, output }) =>
          commandMatches(line, /^whatis cp$/) && outputContains(output, 'copy'),
      },
      {
        id: 'read-its-usage',
        text: 'Ask that same command for its usage line',
        check: ({ line, output }) =>
          commandMatches(line, /^cp --help$/) && outputContains(output, 'Usage: cp'),
      },
      {
        id: 'searched-again',
        text: 'Search for the commands that do something with permissions',
        check: ({ line, output }) =>
          commandMatches(line, /^apropos permissions?$/) && outputContains(output, 'chmod'),
      },
      {
        id: 'listed-everything',
        text: 'List every command this sandbox knows',
        check: ({ line, output }) =>
          commandMatches(line, /^help$/) && outputContains(output, 'text processing'),
      },
    ],
    solution: ['apropos copy', 'whatis cp', 'cp --help', 'apropos permission', 'help'],
  },
  quiz: [
    {
      id: 'when-apropos',
      question:
        'You know what you want to do but not what the command is called. Which do you use?',
      options: ['`man`', '`--help`', '`whatis`', '`apropos`'],
      answer: 3,
      explain:
        'The other three all need the name first. This one searches the descriptions, so a word for the job is enough.',
    },
    {
      id: 'apropos-finds-cp',
      question: 'Why does `apropos copy` find `cp`, when `cp` does not contain the word "copy"?',
      options: [
        'It searches the descriptions, not just the names',
        '`cp` is short for copy, and the command knows abbreviations',
        'It searches the contents of every file on the machine',
        'It asks the internet',
      ],
      answer: 0,
      explain:
        'Every command carries a one-line description. Searching those is what turns "what I want" into "what it is called".',
    },
    {
      id: 'whatis-purpose',
      question:
        'Somebody sends you a command to run and you do not recognise the name. What is the cheapest first move?',
      options: [
        'Run it and see what happens',
        'Run `whatis` on it and read the one line',
        'Read its whole manual page',
        'Search the internet for the name',
      ],
      answer: 1,
      explain:
        'One second, one line, and no risk. Running something you do not understand is the option with no way back.',
    },
  ],
  recap: {
    points: [
      '`apropos <word>` searches command descriptions, so you can look by job rather than name.',
      'It finds commands whose names contain nothing like the word you searched for.',
      '`whatis <command>` gives the one-line description on its own.',
      'Run `whatis` on anything unfamiliar before you run it.',
      '`help` lists every command in this sandbox. It is a feature of the practice terminal, not of Linux.',
    ],
    homework:
      'On your own machine, run `apropos compress`, then `apropos "disk space"`. Pick one command from each list, run `whatis` on it, and then read the first ten lines of its manual page.',
  },
});
