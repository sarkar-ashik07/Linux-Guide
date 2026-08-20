import { commandMatches, cwdIs, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 2.
 *
 * None of these are copied from the lessons. Each asks a taught idea from a
 * different angle: the lessons drilled `cd ..` by name, so the test puts the
 * learner in a named directory and asks them to reach another one. Reusing the
 * lesson questions would measure memory of this app rather than knowledge of
 * Linux — and with a 100% bar, a recycled question is a free pass.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'one-tree',
      question: 'A colleague asks which drive `/var/log` is on. What is the best answer?',
      options: [
        'Drive `D:`, because system files live there',
        'Linux has no drive letters — everything is in one tree under `/`',
        'It depends which drive was plugged in first',
        'The same drive as `C:` on Windows',
      ],
      answer: 1,
      explain:
        'There is one tree. Extra storage is attached into it at a path, which is called mounting.',
    },
    {
      kind: 'quiz',
      id: 'path-part',
      question: 'In `/usr/share/doc/readme.txt`, how many directories are named?',
      options: ['One', 'Two', 'Four', 'Three'],
      answer: 3,
      explain:
        '`usr`, `share` and `doc` are directories. `readme.txt` is the file, and the leading slash is the root.',
    },
    {
      kind: 'quiz',
      id: 'seems-empty',
      question:
        'You run `ls` in a directory and see nothing, but you are sure a config file is there. What is the likely explanation?',
      options: [
        'The file was deleted',
        'You need administrator rights to see any files',
        'Its name starts with a dot, so it is hidden',
        '`ls` only shows directories',
      ],
      answer: 2,
      explain: 'Dotfiles are hidden from plain `ls`. Run `ls -a` to see them.',
    },
    {
      kind: 'quiz',
      id: 'relative-danger',
      question: 'Why do scripts usually use absolute paths rather than relative ones?',
      options: [
        'Relative paths are slower for the shell to resolve',
        'A script cannot know which directory it will be run from',
        'Relative paths only work for the administrator',
        'Absolute paths are shorter to type',
      ],
      answer: 1,
      explain:
        'A relative path means something different depending on where you stand. An absolute path always means the same place.',
    },
    {
      kind: 'quiz',
      id: 'where-after-ls',
      question: 'You are in `/home/ash` and run `ls /var/log`. What is your working directory now?',
      options: ['`/var`', '`/home/ash`', '`/var/log`', 'The root of the tree'],
      answer: 1,
      explain: 'Only `cd` moves you. `ls` reads another directory without ever leaving your own.',
    },
    {
      kind: 'quiz',
      id: 'two-dots-from-root',
      question: 'You are at `/` and run `cd ..`. Where do you end up?',
      options: [
        'Still at `/` — there is nothing above the root',
        'In your home directory',
        'The command fails with an error',
        'One level below, in `/bin`',
      ],
      answer: 0,
      explain:
        'The root is the top of the tree. `..` exists there but points at the root itself, so you cannot go higher.',
    },
    {
      kind: 'quiz',
      id: 'not-a-directory-cause',
      question: 'Which mistake produces the message "Not a directory"?',
      options: [
        'Misspelling a directory name',
        'Using a relative path instead of an absolute one',
        'Forgetting the leading slash',
        'Aiming `cd` at something that is a file',
      ],
      answer: 3,
      explain:
        'A typo gives "No such file or directory" instead. "Not a directory" means the path exists but is a file.',
    },
    {
      kind: 'command',
      id: 'test-list-all',
      prompt:
        'You suspect a directory contains configuration files you cannot see. List everything in the current directory.',
      answer: 'ls -a',
      accept: ['^ls -a$', '^ls --all$'],
      reject: ['ls', 'ls -A', 'ls -l', 'ls -F'],
      explain: '`-a` includes the hidden entries whose names begin with a dot.',
    },
    {
      kind: 'command',
      id: 'test-inspect-elsewhere',
      prompt: 'Without moving, show what is inside `/var/log`.',
      answer: 'ls /var/log',
      accept: ['^ls /var/log$'],
      reject: ['cd /var/log', 'ls var/log', 'ls', 'ls ~/var/log'],
      explain: 'Giving `ls` a path reads that directory and leaves you where you are.',
    },
    {
      kind: 'command',
      id: 'test-up-and-across',
      prompt:
        'You are in `/home/ash/lab` and want to reach `/home/ash/notes`. Do it without typing a path that starts with a slash.',
      answer: 'cd ../notes',
      accept: ['^cd \\.\\./notes$'],
      reject: ['cd /home/ash/notes', 'cd notes', 'cd ..', 'cd ~/notes'],
      explain: 'Go up one level with `..`, then down into `notes`. One move instead of two.',
    },
    {
      kind: 'command',
      id: 'test-home-shortcut',
      prompt:
        'From anywhere on the machine, list the contents of the `notes` directory in your home.',
      answer: 'ls ~/notes',
      accept: ['^ls ~/notes$'],
      reject: ['ls notes', 'ls /notes', 'cd ~/notes', 'ls ~'],
      explain: 'The `~` shorthand expands to your home directory in any command that takes a path.',
    },
    {
      kind: 'command',
      id: 'test-escape-home',
      prompt:
        'You are lost deep in the tree. Get back to your home directory without typing a path.',
      answer: 'cd',
      accept: ['^cd$'],
      reject: ['cd ~', 'cd /home/ash', 'cd ..', 'cd -'],
      explain: '`cd` on its own always goes home, on any machine and for any user.',
    },
  ],
  lab: {
    brief:
      'Four places to reach and one thing to reveal. No hints, and nothing here tells you which command to use.',
    objectives: [
      {
        // Names the path on purpose. *Which* directory holds the logs is
        // Chapter 3's material; this chapter only teaches how to get anywhere,
        // so asking for it by description tested something never taught.
        id: 'test-reach-log-dir',
        text: 'Stand in `/var/log`',
        check: ({ shell }) => cwdIs(shell, '/var/log'),
      },
      {
        id: 'test-hop-across',
        text: 'From there, reach your own `notes` directory',
        check: ({ shell }) => cwdIs(shell, '/home/ash/notes'),
      },
      {
        id: 'test-reveal-hidden',
        text: 'Show the hidden files in your home directory',
        check: ({ line, output }) =>
          commandMatches(line, /^ls( .*)?$/) && outputContains(output, '.bashrc'),
      },
      {
        id: 'test-escape',
        text: 'Return home using the shortest command there is',
        check: ({ line }) => commandMatches(line, /^cd$/),
      },
    ],
    solution: ['cd /var/log', 'cd ~/notes', 'ls -a ~', 'cd /etc', 'cd'],
  },
};

export default test;
