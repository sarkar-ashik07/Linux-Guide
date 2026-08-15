import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The highest-value lesson in the chapter, and the one nobody is taught.
 *
 * A synopsis is a small formal notation, and it is never explained — beginners
 * copy examples for years without noticing that the brackets mean something.
 * Once it can be read, a command nobody has taught you becomes usable from its
 * first line of help, which is the whole promise of this chapter.
 */
export default defineLesson({
  slug: 'reading-a-synopsis',
  title: 'Reading a synopsis',
  summary:
    'The usage line is written in a small code of brackets and dots. Learn it once, and you can use a command nobody taught you.',
  minutes: 8,
  objectives: [
    'Say what square brackets mean in a usage line',
    'Say what three dots mean',
    'Tell the parts you type from the parts you replace',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every `--help` and every manual page begins with a usage line. It is not a sentence. It is a small code, and it is the same code everywhere.',
    },
    {
      type: 'terminal',
      lines: ['Usage: ls [-a] [-l] [-h] [-F] [-R] [FILE...]'],
    },
    {
      type: 'paragraph',
      text: 'Four marks carry all of the meaning. Here they are.',
    },
    {
      type: 'table',
      headers: ['Mark', 'What it means'],
      rows: [
        ['`[ ]`', 'Optional. You may leave it out'],
        ['`...`', 'You can repeat this as many times as you like'],
        ['`CAPITALS`', 'Replace this with something of your own'],
        ['Plain text', 'Type it exactly as written'],
      ],
    },
    { type: 'heading', text: 'Reading one, slowly' },
    {
      type: 'paragraph',
      text: 'Take the line above. `ls` is plain text, so you type it exactly. Everything else is in brackets, so everything else is optional.',
    },
    {
      type: 'paragraph',
      text: 'That is why `ls` on its own works. The line is telling you so.',
    },
    {
      type: 'paragraph',
      text: '`[FILE...]` is optional **and** repeatable, and `FILE` is in capitals, so you replace it with a name of your own. `ls notes lab` is allowed, and the usage line said so before you tried it.',
    },
    { type: 'heading', text: 'A required part looks different' },
    {
      type: 'terminal',
      lines: ['Usage: mkdir [-p] DIRECTORY...'],
    },
    {
      type: 'paragraph',
      text: '`DIRECTORY...` has no brackets. It is not optional — `mkdir` on its own is an error, and the usage line predicted that too.',
    },
    {
      type: 'paragraph',
      text: 'It is in capitals, so you supply the name. The three dots mean you can give several, which is exactly what you did in Chapter 4.',
    },
    { type: 'heading', text: 'When an option takes a value' },
    {
      type: 'terminal',
      lines: ['Usage: head [-n COUNT] [-c BYTES] [FILE...]'],
    },
    {
      type: 'paragraph',
      text: 'Inside one pair of brackets: `-n` in plain text, then `COUNT` in capitals. The two travel together — if you use `-n` you must give it a number.',
    },
    {
      type: 'paragraph',
      text: 'So `head -n 5 notes.txt` is right, and `head -n notes.txt` would have `notes.txt` taken as the count.',
    },
    {
      type: 'note',
      text: 'This is the moment the notation pays for itself. Nobody had to tell you that `-n` needs a number — the usage line said it, in the one place you were already looking.',
    },
    { type: 'heading', text: 'The same code, written two ways' },
    {
      type: 'paragraph',
      text: 'You will meet `[OPTION]...` standing in for a whole list of options rather than naming them one at a time.',
    },
    {
      type: 'terminal',
      lines: ['SYNOPSIS', '       ls [OPTION]... [FILE]...'],
    },
    {
      type: 'paragraph',
      text: 'It means the same thing: any number of options, all optional. Longer manuals do this because listing thirty options on one line would be unreadable.',
    },
    {
      type: 'warning',
      text: 'Brackets are never typed. Writing `ls [-l]` asks for a file called `[-l]`, and the error you get will not mention the brackets.',
    },
  ],
  commands: [],
  drills: [],
  lab: {
    brief:
      'Read three usage lines, then do exactly what each one permits. Ask the command first, then act on what it told you.',
    objectives: [
      {
        id: 'read-the-ls-usage',
        text: 'Ask `ls` for its usage line',
        check: ({ line, output }) =>
          commandMatches(line, /^ls --help$/) && outputContains(output, '[FILE...]'),
      },
      {
        // Proving they read `[FILE...]` as repeatable: two targets at once.
        id: 'used-the-dots',
        text: 'The line says `[FILE...]` can repeat. List `notes` and `lab` with one command',
        check: ({ line, output }) =>
          commandMatches(line, /^ls (notes lab|lab notes)$/) &&
          outputContains(output, 'servers.csv'),
      },
      {
        id: 'read-the-head-usage',
        text: 'Ask `head` for its usage line and find the option that takes a value',
        check: ({ line, output }) =>
          commandMatches(line, /^head --help$/) && outputContains(output, '-n COUNT'),
      },
      {
        id: 'supplied-the-value',
        text: 'Use that option to print the first two lines of `report.txt`',
        check: ({ line, output }) =>
          commandMatches(line, /^head (-n )?-?2 report\.txt$/) &&
          outputContains(output, 'A distribution adds everything else'),
      },
      {
        id: 'met-the-bracket-trap',
        text: 'Run `ls [-l]` and read the error, so you have seen what typing brackets does',
        check: ({ errorOutput }) => outputContains(errorOutput, '[-l]'),
      },
    ],
    // `ls [-l]` is meant to fail: seeing the error once is the goal.
    solution: ['ls --help', 'ls notes lab', 'head --help', 'head -n 2 report.txt', 'ls [-l]'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'brackets-mean',
      question: 'A usage line reads `wc [-l] [FILE...]`. What do the square brackets tell you?',
      options: [
        'Those parts must be typed exactly as shown',
        'Those parts are optional',
        'Those parts must be typed inside brackets',
        'Those parts only work for the administrator',
      ],
      answer: 1,
      explain:
        'Everything in brackets can be left out. That is why `wc` with no options and no file still runs.',
    },
    {
      id: 'dots-mean',
      question: 'What do the three dots in `DIRECTORY...` tell you?',
      options: [
        'The name has been shortened to fit',
        'The command will take a while to finish',
        'You can give more than one',
        'The rest of the line has been left out',
      ],
      answer: 2,
      explain:
        'It is why `mkdir notes drafts archive` works. The usage line said so before anybody demonstrated it.',
    },
    {
      id: 'capitals-mean',
      question: 'In `head [-n COUNT] [FILE...]`, what is `COUNT`?',
      options: [
        'A word you type exactly as shown',
        'The name of another command',
        'A part you replace with a number of your own',
        'An option that can be left out on its own',
      ],
      answer: 2,
      explain:
        'Capitals mean "put your own thing here". `-n` is plain text and typed as-is; `COUNT` is yours to fill in.',
    },
    {
      id: 'required-part',
      question: 'Why does `mkdir` on its own fail, when `ls` on its own works?',
      options: [
        '`mkdir` needs administrator rights',
        '`mkdir` is slower and needs a target to be worth running',
        'It does not fail — it makes a directory called `mkdir`',
        'In `mkdir [-p] DIRECTORY...` the DIRECTORY has no brackets, so it is required',
      ],
      answer: 3,
      explain:
        'Both usage lines told you in advance. `ls` has everything in brackets; `mkdir` has one part that is not.',
    },
  ],
  recap: {
    points: [
      '`[ ]` means optional. `...` means you can repeat it.',
      '`CAPITALS` means replace it with something of your own.',
      'Plain text is typed exactly as written — and the brackets are never typed.',
      'A part with no brackets is required, which is why `mkdir` alone fails.',
      '`[-n COUNT]` means that if you use `-n`, a value must follow it.',
    ],
    homework:
      'On your own machine, run `du --help` and read only the usage line. From that line alone, work out which parts are optional. Then run the command once with no options, and once with one.',
  },
});
