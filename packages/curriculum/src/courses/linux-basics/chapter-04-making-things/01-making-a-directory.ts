import { defineLesson } from '../../../authoring';
import { cwdIs, isDirectoryAt, outputContains, pathExists } from '../../../checks';

/**
 * The first thing the learner makes.
 *
 * Three chapters of looking end here. That matters more than the command does,
 * so the lesson spends its opening on the fact that this directory is theirs
 * and will be used for the rest of the course.
 *
 * `rmdir` is included even though deleting belongs to Chapter 6, because it
 * cannot lose data — it refuses on anything that is not empty. A learner who
 * can make a directory and not unmake it has been handed a mess with no broom.
 */
export default defineLesson({
  slug: 'making-a-directory',
  title: 'Making a directory',
  summary:
    'Make a directory of your own, make several at once, and build a whole path in one command. Then undo it.',
  minutes: 8,
  objectives: [
    'Make a directory, and several at once',
    'Build a nested path in one command',
    'See the shape of what you have built',
    'Remove a directory you did not mean to make',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'For three chapters you have looked at a machine somebody else set up. Everything you have seen was already there. Nothing on it is yours.',
    },
    {
      type: 'paragraph',
      text: 'That changes now. `mkdir` makes a directory. The name is short for "make directory".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ mkdir practice',
        'ash@linux-box:~$ ls',
        'lab  notes  practice  report.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It printed nothing. You met that rule in Chapter 2: when a command works, it usually says nothing at all.',
    },
    {
      type: 'note',
      text: 'Use `practice` for the rest of this course. Having one directory that is yours, and knowing it is safe to fill with rubbish, is worth more than any single command.',
    },
    { type: 'heading', text: 'Several at once' },
    {
      type: 'paragraph',
      text: 'Give `mkdir` more than one name and it makes one directory per name.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ mkdir notes drafts',
        'ash@linux-box:~/practice$ ls',
        'drafts  notes',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'This is the command shape from Chapter 1 doing its job. The command is `mkdir`, and everything after it is a target. There can be as many targets as you like.',
    },
    { type: 'heading', text: 'A whole path at once' },
    {
      type: 'paragraph',
      text: 'Now try to make a directory inside one that does not exist yet.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir archive/2026/august',
        "mkdir: cannot create directory 'archive/2026/august': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`mkdir` makes one directory, not a chain of them. It will not invent `archive` and `2026` on the way past.',
    },
    {
      type: 'paragraph',
      text: 'The `-p` option tells it to make every step of the path that is missing.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir -p archive/2026/august',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'The `p` stands for "parents" — the directories above the one you asked for. `-p` also stays quiet if the directory is already there, which is why scripts use it.',
    },
    { type: 'heading', text: 'Seeing what you built' },
    {
      type: 'paragraph',
      text: 'Chapter 2 said the filesystem is a tree. `tree` draws one, and now the tree is yours.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ tree',
        '.',
        '├── archive',
        '│   └── 2026',
        '│       └── august',
        '├── drafts',
        '└── notes',
        '',
        '5 directories, 0 files',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The `.` at the top is the directory you are standing in. You met that dot in Chapter 2.',
    },
    { type: 'heading', text: 'Taking one back' },
    {
      type: 'paragraph',
      text: 'You will make a directory you did not mean to. `rmdir` removes one.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rmdir drafts',
        'ash@linux-box:~/practice$ ls',
        'archive  notes',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It only works on a directory with nothing in it. Try it on one that holds something and it refuses.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rmdir archive',
        "rmdir: failed to remove 'archive': Directory not empty",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'That refusal is a feature. `rmdir` cannot destroy anything you would miss, which is why you get it now and the command that deletes properly waits until Chapter 6.',
    },
  ],
  commands: [
    { command: 'mkdir <name>', description: 'Make a directory' },
    { command: 'mkdir <a> <b>', description: 'Make several directories at once' },
    { command: 'mkdir -p <path>', description: 'Make every missing directory along a path' },
    { command: 'tree', description: 'Draw the directories below you' },
    { command: 'rmdir <name>', description: 'Remove a directory, if it is empty' },
  ],
  drills: [
    {
      id: 'make-practice',
      prompt: 'Make a directory called `practice`.',
      answer: 'mkdir practice',
      accept: ['^mkdir practice$'],
      reject: ['mkdir', 'md practice', 'mkdir -p', 'touch practice', 'makedir practice'],
      hint: 'Five letters, then the name you want.',
      explain:
        'The name is yours to choose. Linux does not care what a directory is called, only that the name is not already taken.',
    },
    {
      id: 'make-two',
      prompt: 'Make two directories, `notes` and `drafts`, with one command.',
      answer: 'mkdir notes drafts',
      accept: ['^mkdir notes drafts$', '^mkdir drafts notes$'],
      reject: ['mkdir notes', 'mkdir notes, drafts', 'mkdir notes/drafts', 'mkdir -p notes drafts'],
      hint: 'One command, then both names, separated by a space.',
      explain:
        'Most commands take as many targets as you give them. That is the same shape you met in Chapter 1, not a special feature of `mkdir`.',
    },
    {
      id: 'make-nested',
      prompt: 'Make `archive/2026/august` when none of those directories exist yet.',
      answer: 'mkdir -p archive/2026/august',
      accept: ['^mkdir -p archive/2026/august$'],
      reject: [
        'mkdir archive/2026/august',
        'mkdir -p archive',
        'mkdir archive 2026 august',
        'mkdir -r archive/2026/august',
      ],
      hint: 'The option stands for "parents" — the directories above the one you asked for.',
      explain:
        'Without `-p` this fails, because `mkdir` makes one directory and expects the rest of the path to be there already.',
    },
    {
      id: 'remove-empty',
      prompt: 'Remove the empty directory `drafts`.',
      answer: 'rmdir drafts',
      accept: ['^rmdir drafts$'],
      reject: ['rm drafts', 'rmdir', 'delete drafts', 'rmdir -r drafts', 'rm -r drafts'],
      hint: 'Like `mkdir`, but the opposite.',
      explain:
        '`rmdir` refuses anything that is not empty, so it cannot take a file with it. That is why you can be trusted with it this early.',
    },
  ],
  lab: {
    brief:
      'Build yourself somewhere to work. Everything here is yours, and nothing you do to it can matter — that is the point of having it.',
    objectives: [
      {
        id: 'built-practice',
        text: 'Make a directory called `practice` in your home directory',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/practice'),
      },
      {
        id: 'stood-in-it',
        text: 'Move into it',
        check: ({ shell }) => cwdIs(shell, '/home/ash/practice'),
      },
      {
        id: 'made-two',
        text: 'Make `notes` and `drafts` inside it',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/notes') &&
          isDirectoryAt(shell, '/home/ash/practice/drafts'),
      },
      {
        id: 'made-a-path',
        text: 'Make `archive/2026/august` in one command, when none of it exists yet',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/practice/archive/2026/august'),
      },
      {
        id: 'drew-the-tree',
        text: 'Draw the tree of what you have built',
        check: ({ output }) =>
          outputContains(output, 'august') && outputContains(output, 'directories'),
      },
      {
        // Not simply "drafts is gone" — that is true before they start. They
        // have to have built it and then taken it back.
        id: 'took-one-back',
        text: 'Remove `drafts` again, leaving `notes` where it is',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/notes') &&
          !pathExists(shell, '/home/ash/practice/drafts'),
      },
    ],
    solution: [
      'mkdir practice',
      'cd practice',
      'mkdir notes drafts',
      'mkdir -p archive/2026/august',
      'tree',
      'rmdir drafts',
    ],
  },
  quiz: [
    {
      id: 'why-dash-p',
      question: 'Why does `mkdir archive/2026/august` fail when none of those directories exist?',
      options: [
        'The name has too many parts',
        'Only the administrator can make nested directories',
        '`mkdir` makes one directory and expects the rest of the path to exist',
        'Numbers are not allowed in directory names',
      ],
      answer: 2,
      explain: '`-p` is what tells it to make the parents on the way. Without it, it makes one.',
    },
    {
      id: 'rmdir-refuses',
      question: 'You run `rmdir archive` and see "Directory not empty". What has happened?',
      options: [
        'Nothing — `rmdir` only removes empty directories, and this one holds something',
        'The directory was deleted but its contents were left behind',
        'You need to be root to remove directories',
        'The directory is open in another program',
      ],
      answer: 0,
      explain:
        'It refuses rather than taking the contents with it. That refusal is why this command is safe to learn before Chapter 6.',
    },
    {
      id: 'silence-again',
      question: '`mkdir practice` prints nothing at all. What should you think?',
      options: [
        'The command is still running',
        'It worked — most commands say nothing when they succeed',
        'It failed quietly and should be run again',
        'The directory was made somewhere else',
      ],
      answer: 1,
      explain:
        'The same rule you met with `cd`. Run `ls` if you want to see it, but silence is already the good answer.',
    },
  ],
  recap: {
    points: [
      '`mkdir <name>` makes a directory, and takes as many names as you give it.',
      '`mkdir -p <path>` makes every directory missing along the way.',
      '`tree` draws the directories below where you are standing.',
      '`rmdir` removes a directory, and refuses if anything is inside it.',
      'You now have a `practice` directory of your own. Use it for the rest of the course.',
    ],
    homework:
      'On your own machine, make a `practice` directory in your home. Put three directories inside it, then run `tree` and compare it with what you expected. Remove one with `rmdir`.',
  },
});
