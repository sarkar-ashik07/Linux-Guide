import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `ls` in depth, because it is the command they will type most.
 *
 * Hidden files earn their own section: a beginner who does not know about `-a`
 * will one day conclude a directory is empty when it is not. `-l` is shown but
 * deliberately not decoded — the columns are Chapter 9's material, and
 * explaining them here would bury the actual lesson.
 */
export default defineLesson({
  slug: 'looking-around-with-ls',
  title: 'Looking around with ls',
  summary:
    'See what is around you, including the files that are hidden by default, and tell directories apart from files at a glance.',
  minutes: 7,
  objectives: [
    'List a directory, including its hidden files',
    'Tell a directory apart from a file in the output',
    'List a directory without moving into it',
  ],
  read: [
    {
      type: 'paragraph',
      text: '`ls` lists what is inside a directory. Run on its own, it lists the one you are standing in.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ ls', 'lab  notes  report.txt', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'Three things are here. You cannot yet tell which are directories and which are files. Two options fix that.',
    },
    { type: 'heading', text: 'Marking directories' },
    {
      type: 'paragraph',
      text: '`ls -F` adds a `/` to the end of every directory name.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ ls -F', 'lab/  notes/  report.txt', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'Now it is clear. `lab` and `notes` are directories. `report.txt` is a file.',
    },
    { type: 'heading', text: 'The files you cannot see' },
    {
      type: 'paragraph',
      text: 'A file whose name starts with a dot is **hidden**. `ls` does not show it. This is not a security feature; it is a way to keep configuration out of your way.',
    },
    {
      type: 'paragraph',
      text: '`ls -a` shows everything, hidden files included. The `a` stands for "all".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -a',
        '.  ..  .bash_history  .bashrc  lab  notes  .profile  report.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four more things appeared. Three are configuration files. The first two are stranger, and you will meet them properly in lesson five.',
    },
    {
      type: 'table',
      headers: ['Entry', 'What it is'],
      rows: [
        ['`.`', 'The directory you are in'],
        ['`..`', 'The directory above this one'],
        ['`.bashrc`', 'Settings for your shell'],
        ['`.profile`', 'Settings applied when you log in'],
      ],
    },
    {
      type: 'warning',
      text: 'If a directory looks empty, run `ls -a` before believing it. Hidden files are the most common reason a beginner thinks something is missing.',
    },
    { type: 'heading', text: 'Looking somewhere else' },
    {
      type: 'paragraph',
      text: 'Give `ls` a path and it lists that directory instead, without moving you.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /home/ash/notes',
        'shell-notes.md  todo.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You are still where you were. Looking is not the same as going, and `ls` only ever looks.',
    },
    { type: 'heading', text: 'Combining options' },
    {
      type: 'paragraph',
      text: 'Options can be joined behind one dash. `ls -a -F` and `ls -aF` mean exactly the same thing.',
    },
    {
      type: 'paragraph',
      text: 'There is also `ls -l`, the long form you met in Chapter 1. It shows owners, sizes and dates. Chapter 4 reads that line properly, so ignore the columns for now.',
    },
  ],
  commands: [
    { command: 'ls', description: 'List the current directory' },
    { command: 'ls -a', description: 'List everything, including hidden files' },
    { command: 'ls -F', description: 'Mark directories with a trailing slash' },
    { command: 'ls <path>', description: 'List some other directory without moving there' },
  ],
  drills: [
    {
      id: 'list-hidden',
      prompt: 'List everything here, including the hidden files.',
      answer: 'ls -a',
      accept: ['^ls -a$', '^ls --all$'],
      reject: ['ls', 'ls -A', 'ls -l', 'ls hidden', 'la'],
      hint: 'One option, and it stands for "all".',
      explain:
        'Without `-a` you cannot see `.bashrc`, `.profile` or any other dotfile. A directory that looks empty often is not.',
    },
    {
      id: 'mark-directories',
      prompt: 'List the current directory so that directories are marked with a slash.',
      answer: 'ls -F',
      accept: ['^ls -F$'],
      reject: ['ls', 'ls -f', 'ls -a', 'ls -l', 'ls --dirs'],
      hint: 'A single capital letter. Lowercase and uppercase options are different.',
      explain:
        '`-F` is quicker to read than `-l` when the only question is "which of these can I go into?".',
    },
    {
      id: 'list-elsewhere',
      prompt: 'List what is inside `/etc` without moving there.',
      answer: 'ls /etc',
      accept: ['^ls /etc$'],
      reject: ['ls', 'cd /etc', 'ls etc', 'ls -l', 'ls ~'],
      hint: 'Give the command a path instead of moving first.',
      explain:
        'Reading another directory without leaving your own saves a trip back. It is the fastest way to check something in passing.',
    },
  ],
  lab: {
    brief:
      'Look around your home directory, then look somewhere else without moving. Compare what each option shows you.',
    objectives: [
      {
        id: 'found-hidden-files',
        text: 'Show the hidden files in your home directory',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -a$/) && outputContains(output, '.bashrc'),
      },
      {
        id: 'marked-directories',
        text: 'List the directory with directories marked',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -F$/) && outputContains(output, 'lab/'),
      },
      {
        id: 'looked-elsewhere',
        text: 'List the contents of `/etc` without moving there',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/etc$/) && outputContains(output, 'passwd'),
      },
    ],
    solution: ['ls -a', 'ls -F', 'ls /etc'],
  },
  quiz: [
    {
      id: 'hidden-rule',
      question: 'What makes a file hidden on Linux?',
      options: [
        'A setting stored somewhere in the system',
        'Its name starts with a dot',
        'It has no file extension',
        'It is owned by the administrator',
      ],
      answer: 1,
      explain:
        'The dot is the whole rule. Rename `.bashrc` to `bashrc` and it stops being hidden immediately.',
    },
    {
      id: 'looking-is-not-going',
      question: 'You run `ls /etc` from your home directory. Where are you afterwards?',
      options: [
        'In `/etc`',
        'At the root of the tree',
        'Still in your home directory',
        'It depends on whether `/etc` exists',
      ],
      answer: 2,
      explain: '`ls` only ever looks. Moving takes a different command, which is the next lesson.',
    },
    {
      id: 'empty-directory',
      question:
        'A directory looks empty when you run `ls`. What should you try before believing it?',
      options: [
        '`ls -a`, in case everything in it is hidden',
        'Nothing — the directory is empty',
        'Delete it, since it holds nothing',
        'Run `ls` again from the root of the tree',
      ],
      answer: 0,
      explain:
        'Hidden files are the most common reason something looks missing. Check with `-a` before concluding anything.',
    },
  ],
  recap: {
    points: [
      '`ls` lists the directory you are in.',
      '`ls -a` also shows hidden files — the ones whose names start with a dot.',
      '`ls -F` marks directories with a trailing `/`.',
      '`ls <path>` looks at another directory without moving you there.',
      'Options can be combined: `ls -aF` is the same as `ls -a -F`.',
    ],
    homework:
      'On your own machine, run `ls` in your home directory, then `ls -a`. Count how many extra entries appear. Then run `ls -F /etc` and notice how many of them are directories.',
  },
});
