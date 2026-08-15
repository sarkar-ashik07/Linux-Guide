import { defineLesson } from '../../../authoring';
import { cwdIs } from '../../../checks';

/**
 * The idea the whole chapter is building towards.
 *
 * Beginners get stuck here because both kinds of path look alike — one leading
 * slash is the entire difference. So the lesson names the test explicitly and
 * repeats it, rather than relying on the reader to infer the rule from
 * examples.
 */
export default defineLesson({
  slug: 'absolute-and-relative-paths',
  title: 'Absolute and relative paths',
  summary:
    'There are two kinds of path, and one slash tells them apart. Learn which to use and how to move up the tree.',
  minutes: 8,
  objectives: [
    'Tell an absolute path from a relative one',
    'Move up the tree with `..`',
    'Choose the shorter path for the move you are making',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every path is one of two kinds, and the difference is the first character.',
    },
    {
      type: 'table',
      headers: ['Kind', 'Starts with', 'Measured from'],
      rows: [
        ['**Absolute**', 'A `/`', 'The top of the tree'],
        ['**Relative**', 'Anything else', 'Where you are standing now'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the whole rule. A leading slash means "start at the top". No leading slash means "start from here".',
    },
    { type: 'heading', text: 'The same place, two ways' },
    {
      type: 'paragraph',
      text: 'Say you are in `/home/ash` and want to reach `/home/ash/notes`. Both of these work.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd /home/ash/notes',
        'ash@linux-box:~/notes$ cd',
        'ash@linux-box:~$ cd notes',
        'ash@linux-box:~/notes$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The first is absolute and always means the same place. The second is relative and only works because you were in `/home/ash` when you typed it.',
    },
    {
      type: 'note',
      text: 'Relative paths are shorter to type, so people use them constantly. Absolute paths are safer in scripts, because they do not depend on where the script happens to run.',
    },
    { type: 'heading', text: 'Going up' },
    {
      type: 'paragraph',
      text: 'Two dots mean "the directory above this one". You saw `..` in the `ls -a` output; this is what it is for.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/notes$ cd ..',
        'ash@linux-box:~$ pwd',
        '/home/ash',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You can repeat it. `cd ../..` goes up two levels, and `cd ../../..` goes up three.',
    },
    { type: 'heading', text: 'Up and across' },
    {
      type: 'paragraph',
      text: 'The useful trick is combining `..` with a name. From `/home/ash/lab`, this reaches `/home/ash/notes` in one move.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/lab$ cd ../notes',
        'ash@linux-box:~/notes$ pwd',
        '/home/ash/notes',
        'ash@linux-box:~/notes$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read it left to right: go up one level, then into `notes`. It is the same journey as typing the full path, with far fewer keystrokes.',
    },
    {
      type: 'warning',
      text: 'Missing the leading slash changes the meaning completely. `cd etc` looks for `etc` inside where you are; `cd /etc` goes to the real one at the top. The first usually fails.',
    },
  ],
  commands: [
    { command: 'cd ..', description: 'Move up one level' },
    { command: 'cd ../..', description: 'Move up two levels' },
    { command: 'cd ../<name>', description: 'Go up one level, then into another directory' },
  ],
  drills: [
    {
      id: 'go-up-one',
      prompt: 'Move up one level from where you are.',
      answer: 'cd ..',
      accept: ['^cd \\.\\.$'],
      reject: ['cd .', 'cd', 'cd ../..', 'up', 'cd -'],
      hint: 'Two dots mean the directory above.',
      explain:
        '`..` exists in every directory, including the root. Going up from `/` leaves you at `/`, so you cannot fall off the top.',
    },
    {
      id: 'go-up-two',
      prompt: 'Move up two levels in a single command.',
      answer: 'cd ../..',
      accept: ['^cd \\.\\./\\.\\.$'],
      reject: ['cd ..', 'cd .', 'cd ../../..', 'cd ..;cd ..'],
      hint: 'The same two dots again, separated by a slash.',
      explain:
        'Each `..` is one step up, and the slashes join the steps. There is no limit to how many you can chain.',
    },
    {
      id: 'up-and-across',
      prompt: 'From `/home/ash/lab`, move into `/home/ash/notes` using a relative path.',
      answer: 'cd ../notes',
      accept: ['^cd \\.\\./notes$'],
      reject: ['cd /home/ash/notes', 'cd notes', 'cd ..', 'cd ../lab'],
      hint: 'Go up one level first, then name where you want to end up.',
      explain:
        'Sideways moves like this are the most common use of `..`. It beats typing the absolute path every time.',
    },
    {
      id: 'absolute-to-tmp',
      prompt: 'Move to `/tmp` using an absolute path.',
      answer: 'cd /tmp',
      accept: ['^cd /tmp$'],
      reject: ['cd tmp', 'cd ../tmp', 'cd', 'ls /tmp'],
      hint: 'Absolute paths start at the top of the tree.',
      explain:
        'An absolute path works from anywhere. That is why scripts use them: the script cannot know where it will be run from.',
    },
  ],
  lab: {
    brief:
      'Start in your home directory and travel using both kinds of path. Run `pwd` whenever you are unsure where you ended up.',
    objectives: [
      {
        id: 'into-lab',
        text: 'Move into the `lab` directory using a relative path',
        check: ({ shell }) => cwdIs(shell, '/home/ash/lab'),
      },
      {
        id: 'across-to-notes',
        text: 'From there, move into `notes` without typing the full path',
        check: ({ shell }) => cwdIs(shell, '/home/ash/notes'),
      },
      {
        id: 'up-to-home-dir',
        text: 'Move up to `/home`',
        check: ({ shell }) => cwdIs(shell, '/home'),
      },
      {
        id: 'absolute-jump',
        text: 'Jump to `/etc` with an absolute path',
        check: ({ shell }) => cwdIs(shell, '/etc'),
      },
    ],
    solution: ['cd lab', 'cd ../notes', 'cd ../..', 'cd /etc'],
  },
  quiz: [
    {
      id: 'which-kind',
      question: 'Which of these is an absolute path?',
      options: ['`/var/log`', '`notes/todo.txt`', '`../lab`', '`report.txt`'],
      answer: 0,
      explain:
        'Only the first starts with a slash. The other three are measured from wherever you happen to be.',
    },
    {
      id: 'dot-dot-meaning',
      question: 'What does `..` mean in a path?',
      options: [
        'The directory you are in',
        'Your home directory',
        'The top of the tree',
        'The directory one level above',
      ],
      answer: 3,
      explain:
        'One dot is here, two dots is up. Both appear in every directory, which is why `ls -a` shows them.',
    },
    {
      id: 'missing-slash',
      question: 'You are in `/home/ash` and type `cd etc`. What happens?',
      options: [
        'You end up in `/etc`',
        'It looks for `etc` inside `/home/ash`, and fails because there is none',
        'The shell asks which `etc` you meant',
        'You end up at the top of the tree',
      ],
      answer: 1,
      explain:
        'Without the leading slash the path is relative. One character is the entire difference between the two meanings.',
    },
  ],
  recap: {
    points: [
      'An **absolute** path starts with `/` and is measured from the top of the tree.',
      'A **relative** path starts anywhere else and is measured from where you are.',
      '`..` means the directory one level up. `cd ../..` goes up two.',
      '`cd ../<name>` goes up and across in one move.',
      'Absolute paths always mean the same place. Relative paths depend on where you stand.',
    ],
    homework:
      'On your own machine, go into a directory two levels deep. Return home twice: once with `cd ../..` and once with an absolute path. Notice which you would rather type.',
  },
});
