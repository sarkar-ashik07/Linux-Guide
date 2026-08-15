import {
  commandMatches,
  fileContains,
  isDirectoryAt,
  isFileAt,
  outputContains,
} from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 4.
 *
 * None of these are copied from the lessons. Each asks a taught idea from a
 * different angle: the lessons drilled `>>` by name, so the test describes a
 * file that must survive and asks which arrow to use. Reusing the lesson
 * questions would measure memory of this app rather than knowledge of Linux —
 * and with a 100% bar, a recycled question is a free pass.
 *
 * The terminal stage is the first one in the course where the learner leaves
 * something behind. Every goal is checked against the filesystem, not against
 * what they typed.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch4-two-names',
      question:
        'In an empty directory you run `mkdir summer holiday`. What does `ls` show afterwards?',
      options: [
        'One directory called `summer holiday`',
        'Two directories, `summer` and `holiday`',
        'Nothing — the command fails on the space',
        'One directory called `summerholiday`',
      ],
      answer: 1,
      explain:
        'The shell splits the line on spaces before `mkdir` sees it. Quotes are what hold a name together.',
    },
    {
      kind: 'quiz',
      id: 'ch4-which-arrow-survives',
      question:
        'A file holds notes you need to keep, and you want to add one line. Which do you use?',
      options: ['`>`', '`>>`', 'Either — both add to the end', '`touch`'],
      answer: 1,
      explain:
        'One arrow empties the file before writing, with no warning. Two arrows leave what is there and add to the end.',
    },
    {
      kind: 'quiz',
      id: 'ch4-touch-is-safe',
      question:
        'You run `touch report.txt` on a file with a week of work in it. What have you done?',
      options: [
        'Emptied it',
        'Nothing to the contents — only the time on the file changed',
        'Made a second copy of it',
        'Deleted it and made a new empty one',
      ],
      answer: 1,
      explain:
        'It is named for the clock. That makes it harmless here, and useless for putting anything into a file.',
    },
    {
      kind: 'quiz',
      id: 'ch4-name-proves-nothing',
      question:
        'A colleague sends you a file called `holiday.jpg`. How do you find out if it really is a picture?',
      options: [
        'Trust the ending — that is what it is for',
        'Check the size in `ls -l`',
        'Run `file holiday.jpg`, which reads the contents',
        'Rename it and see whether it still opens',
      ],
      answer: 2,
      explain:
        'On Linux the ending decides nothing at all. `file` looks at what is inside and reports what it recognises.',
    },
    {
      kind: 'quiz',
      id: 'ch4-parents',
      question: 'Why does `mkdir reports/2026/q1` fail when `reports` does not exist?',
      options: [
        'Directory names cannot contain numbers',
        'The path is too deep to make at once',
        '`mkdir` makes one directory and expects the rest of the path to be there',
        'Only the administrator can make nested directories',
      ],
      answer: 2,
      explain: '`-p` is the option that tells it to make the missing parents on the way down.',
    },
    {
      kind: 'quiz',
      id: 'ch4-rmdir-refuses',
      question: 'What is the one thing `rmdir` will never do?',
      options: [
        'Remove a directory that still has something in it',
        'Remove a directory you made yourself',
        'Remove an empty directory',
        'Work without the administrator',
      ],
      answer: 0,
      explain:
        'It refuses rather than taking the contents with it, which is why it is safe to learn before the command that does not.',
    },
    {
      kind: 'quiz',
      id: 'ch4-newest-lines',
      question: 'A log has ten thousand lines and something broke a minute ago. Where do you look?',
      options: [
        'At the top, with `head`',
        'At the size, with `wc`',
        'The whole file, with `cat`',
        'At the bottom, with `tail`',
      ],
      answer: 3,
      explain:
        'A log grows downwards. The newest thing that happened is the last line in the file.',
    },
    {
      kind: 'quiz',
      id: 'ch4-redirect-is-the-shell',
      question: 'You have only ever seen `>` used with `echo`. Will `date > when.txt` work?',
      options: [
        'Yes — `>` is read by the shell and works on any command’s output',
        'No, `>` is part of `echo`',
        'Only if `when.txt` already exists',
        'Only for commands that print a single line',
      ],
      answer: 0,
      explain:
        'The shell decides where output goes before the command runs. The command never learns about it.',
    },
    {
      kind: 'quiz',
      id: 'ch4-no-x-no-run',
      question:
        'A script you wrote shows `-rw-r--r--` and refuses to run. What does the listing tell you?',
      options: [
        'The file is empty',
        'It is owned by the wrong user',
        'There is no `x` anywhere, so nobody may run it',
        'It is a directory rather than a file',
      ],
      answer: 2,
      explain:
        'The contents are fine. It has never been marked runnable, which is the commonest reason a script refuses.',
    },
    {
      kind: 'quiz',
      id: 'ch4-which-triad',
      question:
        'A file shows `-rw-rw----`, is owned by `dana`, and belongs to the group `staff`. You are not `dana`, and you are in `staff`. What may you do?',
      options: [
        'Read it and change it',
        'Read it only',
        'Nothing — the last three letters are dashes',
        'Read, change and run it',
      ],
      answer: 0,
      explain:
        'You are not the owner but you are in the group, so the middle three apply: `rw-`. The last three never get looked at.',
    },
    {
      kind: 'command',
      id: 'ch4-test-who-am-i-with',
      prompt:
        'You need to know whether you can read a file that belongs to a group. List the groups you are in.',
      answer: 'groups',
      accept: ['^groups$'],
      reject: ['whoami', 'id', 'cat /etc/group', 'group', 'ls -l'],
      explain: 'Which groups you are in decides which three of the nine letters apply to you.',
    },
    {
      kind: 'command',
      id: 'ch4-test-make-path',
      prompt:
        'You need the directory `reports/2026/q1`, and none of those three exist yet. Make it in one command.',
      answer: 'mkdir -p reports/2026/q1',
      accept: ['^mkdir -p reports/2026/q1$'],
      reject: [
        'mkdir reports/2026/q1',
        'mkdir -p reports',
        'mkdir reports 2026 q1',
        'mkdir -r reports/2026/q1',
      ],
      explain:
        'The option is for the parents — the directories above the one you actually asked for.',
    },
    {
      kind: 'command',
      id: 'ch4-test-append',
      prompt:
        'A file called `log.txt` has a week of entries in it. Add the word `done` to the end without losing any of them.',
      answer: 'echo done >> log.txt',
      accept: ['^echo done >> log\\.txt$', '^echo "done" >> log\\.txt$'],
      reject: ['echo done > log.txt', 'echo done log.txt', 'touch log.txt', 'cat done >> log.txt'],
      explain: 'One arrow would have emptied a week of entries first, and asked nobody.',
    },
    {
      kind: 'command',
      id: 'ch4-test-measure',
      prompt:
        'Before opening an unfamiliar log at `/var/log/access.log`, find out how many lines it has.',
      answer: 'wc -l /var/log/access.log',
      accept: ['^wc -l /var/log/access\\.log$'],
      reject: [
        'cat /var/log/access.log',
        'wc -w /var/log/access.log',
        'head /var/log/access.log',
        'ls -l /var/log/access.log',
      ],
      explain: 'One command, and it tells you whether the next one should be `cat` or `tail`.',
    },
    {
      kind: 'command',
      id: 'ch4-test-newest',
      prompt: 'Show the newest five entries in `/var/log/access.log`.',
      answer: 'tail -n 5 /var/log/access.log',
      accept: ['^tail -n 5 /var/log/access\\.log$', '^tail -5 /var/log/access\\.log$'],
      reject: [
        'head -n 5 /var/log/access.log',
        'tail /var/log/access.log',
        'tail -n 5',
        'cat -n 5 /var/log/access.log',
      ],
      explain: 'Newest means last, and `-n` is how you say how many of them you want.',
    },
    {
      kind: 'command',
      id: 'ch4-test-identify',
      prompt:
        'Somebody left a file called `data` in your home directory with no extension. Ask what it actually is.',
      answer: 'file data',
      accept: ['^file data$'],
      reject: ['cat data', 'ls -l data', 'stat data', 'type data', 'which data'],
      explain: 'It reads the start of the contents. The name was never evidence of anything.',
    },
  ],
  lab: {
    brief:
      'Build a small piece of work and leave it behind you. Everything here is checked against the machine, not against what you typed.',
    objectives: [
      {
        id: 'ch4-lab-make-path',
        text: 'In your home directory, make `reports/2026/q1` in one command when none of it exists',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/reports/2026/q1'),
      },
      {
        id: 'ch4-lab-write',
        text: 'Put the line `first draft` into a file called `summary.txt` inside `reports/2026/q1`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/reports/2026/q1/summary.txt', 'first draft'),
      },
      {
        id: 'ch4-lab-append',
        text: 'Add the line `checked` to that file, keeping the first line',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/reports/2026/q1/summary.txt', 'first draft') &&
          fileContains(shell, '/home/ash/reports/2026/q1/summary.txt', 'checked'),
      },
      {
        id: 'ch4-lab-empty-marker',
        text: 'Leave an empty file called `.done` beside it, holding nothing at all',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/reports/2026/q1/.done') &&
          !fileContains(shell, '/home/ash/reports/2026/q1/.done', 'a'),
      },
      {
        id: 'ch4-lab-count',
        text: 'Count the lines in your `summary.txt` and show that there are two',
        check: ({ output }) => outputContains(output, '2') && outputContains(output, 'summary.txt'),
      },
      {
        id: 'ch4-lab-oldest',
        text: 'Show the single oldest entry in `/var/log/access.log`',
        check: ({ output }) => outputContains(output, '06:00:00'),
      },
      {
        id: 'ch4-lab-read-permissions',
        text: 'Show the permissions and owner of the file you just built, without opening it',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l reports\/2026\/q1\/summary\.txt$/) &&
          outputContains(output, 'ash'),
      },
    ],
    solution: [
      'mkdir -p reports/2026/q1',
      'echo first draft > reports/2026/q1/summary.txt',
      'echo checked >> reports/2026/q1/summary.txt',
      'touch reports/2026/q1/.done',
      'wc -l reports/2026/q1/summary.txt',
      'head -n 1 /var/log/access.log',
      'ls -l reports/2026/q1/summary.txt',
    ],
  },
};

export default test;
