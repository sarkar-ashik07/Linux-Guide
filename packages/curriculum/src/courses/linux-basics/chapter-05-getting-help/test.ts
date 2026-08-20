import { commandMatches, errorContains, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 5.
 *
 * None of these are copied from the lessons. Each asks a taught idea from a
 * different angle: the lessons drilled `apropos` by name, so the test describes
 * a job with no command attached and asks how you would find one.
 *
 * The terminal stage is deliberately about a command the course has never
 * taught. That is the only honest way to test whether somebody can look things
 * up — asking them to look up something they already know proves nothing.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch5-which-tool',
      question:
        'You want to know what a command does, but you have never heard its name before. Which is the fastest first move?',
      options: [
        'Read its whole manual page',
        'Run it and watch what happens',
        'Run `whatis` on it and read the one line',
        'Search the internet for the name',
      ],
      answer: 2,
      explain:
        'One line, one second, and no risk. Running something you do not understand is the option with no way back.',
    },
    {
      kind: 'quiz',
      id: 'ch5-optional-parts',
      question: 'A usage line reads `sort [-r] [-n] [FILE...]`. Which of these is a valid command?',
      options: [
        '`sort` on its own',
        '`sort [-r]`',
        '`sort FILE`',
        'None — a file is always required',
      ],
      answer: 0,
      explain:
        'Every part is in brackets, so every part is optional. Brackets are never typed, and `FILE` in capitals is replaced with a name of your own.',
    },
    {
      kind: 'quiz',
      id: 'ch5-required-part',
      question: 'In `mkdir [-p] DIRECTORY...`, why is `DIRECTORY` different from `[-p]`?',
      options: [
        'It comes later in the line',
        'It has no brackets, so it is required',
        'It is a command rather than an option',
        'Capitals mean it is dangerous',
      ],
      answer: 1,
      explain:
        'That is why `mkdir` on its own fails while `ls` on its own works. Both usage lines say so.',
    },
    {
      kind: 'quiz',
      id: 'ch5-section-number',
      question:
        'You run `man passwd` and get the command, but you wanted the file format. What do you type?',
      options: ['`man passwd 5`', '`man 5 passwd`', '`man --file passwd`', '`man /etc/passwd`'],
      answer: 1,
      explain:
        'The section number goes first. Section 1 is commands you can type; section 5 is file formats.',
    },
    {
      kind: 'quiz',
      id: 'ch5-search-by-job',
      question:
        'You need to compress a file and have no idea what the command is called. What do you run?',
      options: ['`man compress`', '`compress --help`', '`whatis compress`', '`apropos compress`'],
      answer: 3,
      explain:
        'The other three all need the right name first. Only this one searches descriptions, so a word for the job is enough.',
    },
    {
      kind: 'quiz',
      id: 'ch5-which-noun',
      question: 'A command fails with `cat: /etc/shdow: No such file or directory`. What is wrong?',
      options: [
        '`cat` is not installed on this machine',
        'You are not allowed to read that file',
        'The path is misspelled — nothing exists at that name',
        'The file exists but is empty',
      ],
      answer: 2,
      explain:
        'The message names the path, so `cat` itself ran fine. Absence and refusal are different answers.',
    },
    {
      kind: 'quiz',
      id: 'ch5-denied-means-there',
      question: 'Which failure tells you the thing definitely exists?',
      options: [
        '`Permission denied`',
        '`command not found`',
        '`No such file or directory`',
        'None of them say anything about existing',
      ],
      answer: 0,
      explain:
        'You cannot be refused something that is not there. That distinction is worth more than most commands.',
    },
    {
      kind: 'quiz',
      id: 'ch5-h-trap',
      question: 'Why is `--help` safer to try than `-h` on a command you do not know?',
      options: [
        '`-h` only works for the administrator',
        '`-h` means something different on many commands, such as human-readable sizes',
        '`-h` is an older form that has been removed',
        'There is no difference between them',
      ],
      answer: 1,
      explain:
        'Guessing that a single letter means help is a good way to run something you did not intend.',
    },
    {
      kind: 'command',
      id: 'ch5-test-ask-a-command',
      prompt:
        'You are about to use `tail` and cannot remember which option limits the number of lines. Get the quick answer.',
      answer: 'tail --help',
      accept: ['^tail --help$'],
      reject: ['tail -h', 'man tail', 'help tail', 'tail', 'whatis tail'],
      explain: 'It prints the usage line, which names the option and shows exactly where it goes.',
    },
    {
      kind: 'command',
      id: 'ch5-test-full-page',
      prompt:
        'You need every detail of how `grep` behaves, not a reminder. Open the full documentation.',
      answer: 'man grep',
      accept: ['^man grep$'],
      reject: ['grep --help', 'whatis grep', 'apropos grep', 'man 5 grep', 'help grep'],
      explain:
        'The manual is the whole story. `--help` is the reminder for something you already understand.',
    },
    {
      kind: 'command',
      id: 'ch5-test-find-by-job',
      prompt: 'You want to rename a file and do not know which command does it. Search for one.',
      answer: 'apropos rename',
      accept: ['^apropos rename$'],
      reject: ['man rename', 'rename --help', 'whatis rename', 'find rename'],
      explain:
        'Searching the descriptions finds `mv`, whose name gives no hint that it renames things.',
    },
    {
      kind: 'command',
      id: 'ch5-test-one-line',
      prompt:
        'Somebody has told you to run `stat`. Before you do, get the single line describing what it is.',
      answer: 'whatis stat',
      accept: ['^whatis stat$'],
      reject: ['man stat', 'stat --help', 'apropos stat', 'stat'],
      explain: 'One second and one line, on a command you were about to run without understanding.',
    },
    {
      kind: 'command',
      id: 'ch5-test-does-it-exist',
      prompt:
        'A command called `tial` reported "command not found". Check whether that name exists at all.',
      answer: 'type tial',
      accept: ['^type tial$'],
      reject: ['tial', 'man tial', 'apropos tial', 'which tial --check', 'type'],
      explain:
        'It answers for builtins as well as files, which makes it the honest question to ask about any name.',
    },
  ],
  lab: {
    brief:
      'A command this course has never taught you, and a machine that will tell you everything about it if you ask the right way.',
    objectives: [
      {
        // The whole chapter in one goal: find a command from the job alone.
        id: 'ch5-lab-search',
        text: 'A file has the same line in it twice over. Search for a command that deals with duplicate lines',
        check: ({ line, output }) =>
          commandMatches(line, /^apropos \w+$/) && outputContains(output, 'uniq'),
      },
      {
        id: 'ch5-lab-one-line',
        text: 'Get the one-line description of the command you found',
        check: ({ line, output }) =>
          commandMatches(line, /^whatis uniq$/) && outputContains(output, 'uniq'),
      },
      {
        id: 'ch5-lab-usage',
        text: 'Ask that command for its usage line',
        check: ({ line, output }) =>
          commandMatches(line, /^uniq --help$/) && outputContains(output, 'Usage: uniq'),
      },
      {
        id: 'ch5-lab-manual',
        text: 'Open its full manual page',
        check: ({ line, output }) =>
          commandMatches(line, /^man uniq$/) && outputContains(output, 'SYNOPSIS'),
      },
      {
        id: 'ch5-lab-file-page',
        text: 'Read the manual page for the **file** `/etc/passwd`, not the command of that name',
        check: ({ line, output }) =>
          commandMatches(line, /^man 5 passwd$/) && outputContains(output, 'File Formats'),
      },
      {
        id: 'ch5-lab-diagnose',
        text: 'Provoke a "Permission denied", so you have seen the message that means it is there and shut',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
    ],
    // The last goal requires a refusal, so the solution has to produce one.
    solution: [
      'apropos duplicate',
      'whatis uniq',
      'uniq --help',
      'man uniq',
      'man 5 passwd',
      'cat /etc/shadow',
    ],
    solutionMayFail: true,
  },
};

export default test;
