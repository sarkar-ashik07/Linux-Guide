import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * Closes a loop the course has left open since Chapter 4.
 *
 * `644` and `755` have been on screen since the first long listing, and the
 * learner has never been told where they come from. The answer is a single
 * number they can print, and knowing it turns "files just are 644" into
 * something with a cause.
 */
export default defineLesson({
  slug: 'the-default-on-a-new-file',
  title: 'The default on a new file',
  summary:
    'Find out why a file you make is `644` and a directory is `755`, and where that decision is stored.',
  minutes: 8,
  objectives: [
    'Print the mask that sets new permissions',
    'Work out a new file’s mode from it',
    'Say why files and directories differ',
    'Explain why a new file is never runnable',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Make a file and look at it. You have done this since Chapter 4 without asking where the letters came from.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ touch fresh.txt',
        'ash@linux-box:~/practice$ ls -l fresh.txt',
        '-rw-r--r--  1 ash       ash            0 Aug 15 04:38 fresh.txt',
        'ash@linux-box:~/practice$ mkdir freshdir',
        'ash@linux-box:~/practice$ ls -ld freshdir',
        'drwxr-xr-x  2 ash       ash         4096 Aug 15 04:38 freshdir',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`644` for the file and `755` for the directory, every time, on every machine. Nobody chose those for you today — a setting did.',
    },
    { type: 'heading', text: 'The mask' },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~/practice$ umask', '0022', 'ash@linux-box:~/practice$ '],
    },
    {
      type: 'paragraph',
      text: 'That is the **umask**, short for "user mask". It does not say what to grant. It says what to **take away**.',
    },
    {
      type: 'paragraph',
      text: 'Read the last three digits, one per group, using the numbers from lesson 1. `0` removes nothing. `2` removes write.',
    },
    {
      type: 'table',
      headers: ['Digit', 'Applies to', 'Removes'],
      rows: [
        ['`0`', 'The owner', 'Nothing'],
        ['`2`', 'The group', 'Write'],
        ['`2`', 'Everyone else', 'Write'],
      ],
    },
    { type: 'heading', text: 'Working it out' },
    {
      type: 'paragraph',
      text: 'A new **directory** starts from `777` — read, write and enter for everybody — and the mask is subtracted.',
    },
    {
      type: 'paragraph',
      text: '777 take away 022 leaves **755**, which is exactly what `freshdir` got.',
    },
    {
      type: 'paragraph',
      text: 'A new **file** starts from `666` instead, and the same subtraction leaves **644**. That matches `fresh.txt`.',
    },
    { type: 'heading', text: 'Why files start at 666 and not 777' },
    {
      type: 'paragraph',
      text: 'This is the part worth keeping, and it is a deliberate decision made a long time ago.',
    },
    {
      type: 'warning',
      text: 'A newly created file is **never** executable, whatever the mask says. The execute bit is left out of the starting point entirely.',
    },
    {
      type: 'paragraph',
      text: 'Think about what that prevents. Any program that writes a file — a download, a mail attachment, an unpacked archive — produces something that cannot be run by accident.',
    },
    {
      type: 'paragraph',
      text: 'Running it has to be a separate, deliberate act. That act is `chmod u+x`, which is what lesson 1 was.',
    },
    {
      type: 'note',
      text: 'So the script in Chapter 4 was not broken and nobody forgot anything. It arrived unexecutable because every file does, and that is a safety feature rather than an oversight.',
    },
    { type: 'heading', text: 'Changing it' },
    {
      type: 'paragraph',
      text: 'Give `umask` a number and it applies from then on. `0077` would make everything you create private to you, because `7` removes read, write and execute from a group.',
    },
    {
      type: 'paragraph',
      text: 'Like an alias, a mask set at the prompt lasts as long as the shell. Chapter 12 covers making settings survive.',
    },
    {
      type: 'note',
      text: '`022` is the near-universal default: others may read what you make, but not change it. On a machine holding anything private, `077` is the usual replacement.',
    },
  ],
  commands: [
    { command: 'umask', description: 'Print the mask applied to anything you create' },
    { command: 'umask 077', description: 'Make new files private to you' },
    { command: 'ls -ld <directory>', description: 'Check a directory’s own mode' },
  ],
  drills: [
    {
      id: 'print-the-mask',
      prompt: 'Print the mask that decides the permissions of anything you create.',
      answer: 'umask',
      accept: ['^umask$'],
      reject: ['umask 022', 'chmod 644', 'ls -l', 'stat'],
      hint: 'One word, and it takes no arguments when you only want to look.',
      explain: 'It answers `0022`, which is why your files come out as `644`.',
    },
    {
      id: 'private-mask',
      prompt: 'Set the mask so that new files are readable only by you.',
      answer: 'umask 077',
      accept: ['^umask 077$', '^umask 0077$'],
      reject: ['umask 022', 'umask 777', 'chmod 600', 'umask 700'],
      hint: 'Remove everything from the group and from everyone else.',
      explain: '`7` removes read, write and execute, so a new file comes out as `600`.',
    },
    {
      id: 'check-a-directory-mode',
      prompt:
        'Show the mode of a directory called `freshdir` itself, rather than what is inside it.',
      answer: 'ls -ld freshdir',
      accept: ['^ls -ld freshdir$', '^ls -dl freshdir$'],
      reject: ['ls -l freshdir', 'ls freshdir', 'umask freshdir', 'stat -d freshdir'],
      hint: 'The option from Chapter 6 that shows a directory’s own line.',
      explain: 'It comes out as `755` — `777` with the mask taken off.',
    },
  ],
  lab: {
    brief:
      'Predict what a new file and a new directory will look like, then check whether you were right.',
    objectives: [
      {
        id: 'ch9-l4-mask',
        text: 'In `~/practice`, print the mask that will be applied',
        check: ({ line, output }) =>
          commandMatches(line, /^umask$/) && outputContains(output, '0022'),
      },
      {
        id: 'ch9-l4-make-file',
        text: 'Make a file called `fresh.txt` and show its permissions',
        check: ({ output }) =>
          outputContains(output, '-rw-r--r--') && outputContains(output, 'fresh.txt'),
      },
      {
        id: 'ch9-l4-make-dir',
        text: 'Make a directory called `freshdir` and show its own line',
        check: ({ line, output }) => /-\w*d/.test(line) && outputContains(output, 'drwxr-xr-x'),
      },
      {
        id: 'ch9-l4-not-runnable',
        text: 'Confirm the new file is not runnable by trying to run it',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch9-l4-private',
        text: 'Set the mask so that anything new is private to you',
        check: ({ line }) => commandMatches(line, /^umask 0?077$/),
      },
    ],
    solutionMayFail: true,
    solution: [
      'mkdir -p practice',
      'cd practice',
      'umask',
      'touch fresh.txt',
      'ls -l fresh.txt',
      'mkdir freshdir',
      'ls -ld freshdir',
      './fresh.txt',
      'umask 077',
    ],
  },
  quiz: [
    {
      id: 'ch9-l4-what-umask-does',
      question: 'What does the umask decide?',
      options: [
        'Which permissions are granted to a new file',
        'Which permissions are removed from a new file',
        'Which group a new file belongs to',
        'Whether a file may be deleted',
      ],
      answer: 1,
      explain:
        'It is subtracted from a starting point, which is why `022` produces `644` and `755`.',
    },
    {
      id: 'ch9-l4-never-executable',
      question: 'Why is a newly created file never executable, whatever the mask is?',
      options: [
        'Because the mask always removes it',
        'Because files start from `666`, which has no execute bit to begin with',
        'Because only root may create executable files',
        'Because the execute bit is added when the file is first run',
      ],
      answer: 1,
      explain:
        'Directories start from `777` and files from `666`. Running something has to be a deliberate act.',
    },
    {
      id: 'ch9-l4-why-that-matters',
      question: 'What does that starting point protect you from?',
      options: [
        'Files taking up too much space',
        'Other users reading what you download',
        'Anything written to disk being runnable by accident',
        'Programs writing outside your home directory',
      ],
      answer: 2,
      explain:
        'A download, an attachment or an unpacked archive arrives inert. `chmod u+x` is the deliberate step.',
    },
    {
      id: 'ch9-l4-private-mask',
      question: 'What would `umask 077` do to files you create afterwards?',
      options: [
        'Make them readable by everyone',
        'Make them executable by the owner',
        'Make them `600` — readable and writable by you alone',
        'Prevent them from being created at all',
      ],
      answer: 2,
      explain: '`7` removes read, write and execute, leaving nothing for the group or for others.',
    },
  ],
  recap: {
    points: [
      '`umask` prints what is **removed** from new files and directories, not what is granted.',
      'Directories start from `777` and files from `666`, then the mask is subtracted.',
      '`022` is the usual mask, which is why you keep seeing `755` and `644`.',
      'A new file is never executable, because the starting point has no execute bit.',
      'That is why `chmod u+x` exists, and why the Chapter 4 script arrived unrunnable.',
    ],
    homework:
      'On your own machine, run `umask`, then create a file and a directory and check that both match what the number predicts.',
  },
});
