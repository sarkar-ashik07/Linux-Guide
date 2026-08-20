import { defineLesson } from '../../../authoring';
import { commandMatches, isFileAt, outputContains } from '../../../checks';

/**
 * `touch`, and the idea that a file can exist and hold nothing.
 *
 * Deliberately a short lesson about one small command. The surprising half is
 * the second one: `touch` on a file that already exists changes its clock and
 * nothing else. A learner who does not know that will one day "create" a file
 * over the top of a real one and be relieved for the wrong reason.
 */
export default defineLesson({
  slug: 'making-a-file',
  title: 'Making a file',
  summary:
    'Make an empty file, see that it really is empty, and learn the one surprising thing touch does to a file that already exists.',
  minutes: 6,
  objectives: [
    'Make an empty file',
    'Read the size column and see that it is zero',
    'Say what `touch` does to a file that is already there',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You can make directories. A directory with nothing in it is not much use, so now make a file.',
    },
    {
      type: 'paragraph',
      text: '`touch` makes an empty one.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ touch todo.txt',
        'ash@linux-box:~/practice$ ls',
        'todo.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The file exists. It contains nothing at all, which `ls -l` will show you.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls -l',
        'total 0',
        '-rw-r--r--  1 ash       ash            0 Aug 12 09:14 todo.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Most of that line is still for later. One column is not: the `0` is the size of the file, in bytes. An empty file is genuinely empty.',
    },
    {
      type: 'note',
      text: 'An empty file is not a useless one. Programs often look for a file just to ask whether it exists. Its being there is the whole message.',
    },
    { type: 'heading', text: 'Several at once' },
    {
      type: 'paragraph',
      text: 'Like `mkdir`, `touch` takes as many names as you give it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir notes',
        'ash@linux-box:~/practice$ touch shopping.txt notes/idea.txt',
        'ash@linux-box:~/practice$ ls notes',
        'idea.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The second name has a directory in front of it. A path works anywhere a name does, which is why the paths from Chapter 2 keep paying off.',
    },
    { type: 'heading', text: 'What it does to a file that exists' },
    {
      type: 'paragraph',
      text: 'Here is the part that surprises people. Run `touch` on a file that is already there and it does **not** empty it.',
    },
    {
      type: 'paragraph',
      text: 'It updates the time on the file to now, and leaves the contents exactly as they were.',
    },
    {
      type: 'terminal',
      caption: 'Watch the time, and watch the size',
      lines: [
        'ash@linux-box:~$ ls -l report.txt',
        '-rw-r--r--  1 ash       ash          135 Aug 14 05:14 report.txt',
        'ash@linux-box:~$ touch report.txt',
        'ash@linux-box:~$ ls -l report.txt',
        '-rw-r--r--  1 ash       ash          135 Aug 14 11:28 report.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The time moved. The size did not — it is `135` on both lines, so every word in the file is still there.',
    },
    {
      type: 'warning',
      text: 'Remember it the other way round as well. `touch` is safe on a file that matters. It is also no way to empty one, and no way to put anything into one.',
    },
    {
      type: 'paragraph',
      text: 'The date in `ls -l` is that clock. It is how you answer "which of these did I change last?", and it is the reason the command is called `touch` rather than `create`.',
    },
  ],
  commands: [
    { command: 'touch <name>', description: 'Make an empty file, or update the time on one' },
    { command: 'touch <a> <b>', description: 'Do it to several files at once' },
    { command: 'ls -l', description: 'List with the size and the time showing' },
  ],
  drills: [
    {
      id: 'make-a-file',
      prompt: 'Make an empty file called `todo.txt`.',
      answer: 'touch todo.txt',
      accept: ['^touch todo\\.txt$'],
      reject: ['mkdir todo.txt', 'touch', 'create todo.txt', 'new todo.txt', 'cat todo.txt'],
      hint: 'Five letters. It is the command named after what it does to the clock.',
      explain:
        'Nothing is written to the file. It exists, it is empty, and that is often exactly what is wanted.',
    },
    {
      id: 'make-two-files',
      prompt: 'Make `shopping.txt` and `packing.txt` with one command.',
      answer: 'touch shopping.txt packing.txt',
      accept: ['^touch shopping\\.txt packing\\.txt$', '^touch packing\\.txt shopping\\.txt$'],
      reject: [
        'touch shopping.txt',
        'touch shopping.txt, packing.txt',
        'mkdir shopping.txt packing.txt',
      ],
      hint: 'One command, then both names, separated by a space.',
      explain:
        'The same rule as `mkdir`. Once you have seen two commands take a list of targets, expect the next one to as well.',
    },
    {
      id: 'see-the-size',
      prompt: 'List the directory so the size of each file is showing.',
      answer: 'ls -l',
      accept: ['^ls -l$'],
      reject: ['ls', 'ls -a', 'ls -F', 'ls size', 'll'],
      hint: 'The long listing you have been using since Chapter 1.',
      explain:
        'The number before the date is the size in bytes. A file you have only touched shows a zero there.',
    },
  ],
  lab: {
    brief:
      'Make some files in the directory you built last time, then prove to yourself that they really are empty.',
    objectives: [
      {
        id: 'made-todo',
        text: 'Make an empty file called `todo.txt` inside your `practice` directory',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/todo.txt'),
      },
      {
        id: 'made-two-files',
        text: 'Make `shopping.txt` and `packing.txt` there as well',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/shopping.txt') &&
          isFileAt(shell, '/home/ash/practice/packing.txt'),
      },
      {
        id: 'saw-zero',
        text: 'List them in long form and find the column that says they are empty',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l( .*)?$/) && outputContains(output, 'todo.txt'),
      },
      {
        id: 'read-an-empty-file',
        text: 'Read `todo.txt` and see that nothing comes back',
        check: ({ line, output }) =>
          commandMatches(line, /^cat todo\.txt$/) && output.trim() === '',
      },
      {
        // The surprising half of the lesson, done rather than read about.
        id: 'touched-a-real-file',
        text: 'Run `touch` on `~/report.txt`, which already has writing in it',
        check: ({ line }) => commandMatches(line, /^touch ~\/report\.txt$/),
      },
      {
        id: 'proved-it-survived',
        text: 'Read that file and confirm `touch` did not empty it',
        check: ({ output }) => outputContains(output, 'Everything is a file'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'touch todo.txt',
      'touch shopping.txt packing.txt',
      'ls -l',
      'cat todo.txt',
      'touch ~/report.txt',
      'cat ~/report.txt',
    ],
  },
  quiz: [
    {
      id: 'touch-existing',
      question: 'You run `touch notes.txt` on a file that already has writing in it. What happens?',
      options: [
        'The file is emptied',
        'The command fails, because the file exists',
        'Nothing changes except the time on the file',
        'The file is deleted and made again',
      ],
      answer: 2,
      explain:
        'It is named for the clock, not for creation. That makes it safe on a real file — but it also means it is no way to put anything in one.',
    },
    {
      id: 'zero-size',
      question: 'In `ls -l`, a file shows a `0` before the date. What does that tell you?',
      options: [
        'The file has no name',
        'Nobody is allowed to read it',
        'The file has never been opened',
        'The file is empty — it holds zero bytes',
      ],
      answer: 3,
      explain:
        'Size is one column of `ls -l` you can already read. The rest of that line is Chapter 9.',
    },
    {
      id: 'file-with-a-path',
      question: 'What does `touch notes/idea.txt` do?',
      options: [
        'Makes a file called `notes/idea.txt` in the current directory',
        'Makes an empty file called `idea.txt` inside the `notes` directory',
        'Makes both a `notes` directory and the file inside it',
        'Fails, because `touch` does not accept paths',
      ],
      answer: 1,
      explain:
        'A path works anywhere a name works. But `touch` will not make the directory for you — `notes` has to be there already.',
    },
  ],
  recap: {
    points: [
      '`touch <name>` makes an empty file.',
      'It takes several names at once, and each one can be a path.',
      'On a file that already exists it changes the time and nothing else.',
      'The number before the date in `ls -l` is the size in bytes.',
      'An empty file is still useful: sometimes existing is the whole message.',
    ],
    homework:
      'On your own machine, make an empty file and check its size with `ls -l`. Wait a minute, run `touch` on it again, and compare the time. Then confirm the contents are still empty.',
  },
});
