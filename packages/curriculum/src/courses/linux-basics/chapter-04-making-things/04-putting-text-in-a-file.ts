import { defineLesson } from '../../../authoring';
import { fileContains, isFileAt, outputContains } from '../../../checks';

/**
 * `>` and `>>` — the first thing in the course that is not a command.
 *
 * Chapter 1 taught one shape for everything: name, options, targets. This
 * breaks it, and pretending otherwise is how learners end up believing `>` is
 * part of `echo`. So the lesson names the break out loud and teaches
 * redirection as a separate kind of thing the shell does with output.
 *
 * It arrives here, five chapters before pipelines, because a chapter about
 * making files that can only make *empty* ones is a chapter with no payoff:
 * nothing to `cat` back, nothing to count, nothing that feels like yours.
 */
export default defineLesson({
  slug: 'putting-text-in-a-file',
  title: 'Putting text in a file',
  summary:
    'Send the output of a command into a file instead of the screen, and learn which of the two arrows destroys what was already there.',
  minutes: 8,
  objectives: [
    'Send output into a file instead of the screen',
    'Add to a file without losing what is in it',
    'Say which arrow replaces and which one adds',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You can make an empty file. Putting something in it needs one new idea, and it is not another command.',
    },
    {
      type: 'paragraph',
      text: 'Every command you have run has printed to the screen. `>` tells the shell to send that output into a file instead.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo Buy milk > todo.txt',
        'ash@linux-box:~/practice$ cat todo.txt',
        'Buy milk',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Nothing appeared on screen, because the output went somewhere else. `cat` shows where it went.',
    },
    { type: 'heading', text: 'This is a new kind of thing' },
    {
      type: 'paragraph',
      text: 'Chapter 1 said every command is a name, then options, then targets. This is the first thing you have met that does not fit that shape.',
    },
    {
      type: 'paragraph',
      text: '`>` is not part of `echo`, and `todo.txt` is not a target of `echo`. The shell reads the `>` first, sets aside where the output should go, and then runs `echo` with only `Buy milk`.',
    },
    {
      type: 'note',
      text: 'That is why `>` works on any command at all, not just `echo`. `ls > list.txt` and `date > when.txt` both do exactly what you would now expect.',
    },
    { type: 'heading', text: 'You do not need to make the file first' },
    {
      type: 'paragraph',
      text: 'If the file is not there, `>` makes it. So does `>>`. There is no need to run `touch` beforehand.',
    },
    {
      type: 'paragraph',
      text: '`touch` is for when you want a file and nothing in it. When you have something to put in, go straight to the arrow.',
    },
    { type: 'heading', text: 'The arrow that destroys' },
    {
      type: 'paragraph',
      text: 'Run it a second time and the file does not grow. It starts again.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo Start again > todo.txt',
        'ash@linux-box:~/practice$ cat todo.txt',
        'Start again',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'warning',
      text: '`>` empties the file before it writes. There is no warning, no confirmation and no undo. Whatever was in `todo.txt` is gone.',
    },
    {
      type: 'paragraph',
      text: 'This is the first command in the course that can lose something. It is also why the next one exists.',
    },
    { type: 'heading', text: 'The arrow that adds' },
    {
      type: 'paragraph',
      text: 'Two arrows mean "add to the end" and leave everything already there alone.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo Buy milk > todo.txt',
        'ash@linux-box:~/practice$ echo Call Ana >> todo.txt',
        'ash@linux-box:~/practice$ cat todo.txt',
        'Buy milk',
        'Call Ana',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One arrow replaces. Two arrows add. That single difference is worth more than most of the commands in this chapter.',
    },
    {
      type: 'table',
      headers: ['You type', 'What happens to the file'],
      rows: [
        ['`>`', 'Emptied first, then written. Anything in it is lost'],
        ['`>>`', 'Left alone, and the new output goes on the end'],
      ],
    },
    {
      type: 'note',
      text: 'When you are unsure which you want, you want `>>`. The worst it can do is leave you with a longer file than you meant.',
    },
    { type: 'heading', text: 'What you cannot do yet' },
    {
      type: 'paragraph',
      text: 'Two things are missing, and you have not missed a lesson. Both are coming.',
    },
    {
      type: 'paragraph',
      text: 'You can add to the end of a file and you can start it over. **Changing one line in the middle** needs a text editor, and that is Chapter 12.',
    },
    {
      type: 'paragraph',
      text: 'You also cannot delete a file. `rmdir` takes away an empty directory, and nothing you have met removes a file. That is Chapter 6, on purpose.',
    },
    {
      type: 'note',
      text: 'Deleting waits until after Chapter 5 teaches you to look things up. Being able to read a command’s manual before meeting the one command with no undo is worth the wait.',
    },
  ],
  commands: [
    { command: '<command> > <file>', description: 'Send output into a file, replacing it' },
    { command: '<command> >> <file>', description: 'Add output to the end of a file' },
  ],
  drills: [
    {
      id: 'write-a-line',
      prompt: 'Put the words `Buy milk` into a file called `todo.txt`, replacing anything in it.',
      answer: 'echo Buy milk > todo.txt',
      accept: ['^echo Buy milk > todo\\.txt$', '^echo "Buy milk" > todo\\.txt$'],
      reject: [
        'echo Buy milk',
        'echo Buy milk >> todo.txt',
        'touch todo.txt',
        'cat Buy milk > todo.txt',
      ],
      hint: 'The printing command, the words, then one arrow and the file.',
      explain:
        'The `>` belongs to the shell, not to `echo`. Any command can be sent into a file the same way.',
    },
    {
      id: 'add-a-line',
      prompt: 'Add the words `Call Ana` to the end of `todo.txt`, keeping what is already there.',
      answer: 'echo Call Ana >> todo.txt',
      accept: ['^echo Call Ana >> todo\\.txt$', '^echo "Call Ana" >> todo\\.txt$'],
      reject: [
        'echo Call Ana > todo.txt',
        'echo Call Ana',
        'cat Call Ana >> todo.txt',
        'echo Call Ana >>> todo.txt',
      ],
      hint: 'The same as before, but the arrow is doubled.',
      explain:
        'One arrow would have thrown away `Buy milk` without asking. Two arrows is the safe one.',
    },
    {
      id: 'capture-a-listing',
      prompt: 'Save a plain listing of the current directory into a file called `list.txt`.',
      answer: 'ls > list.txt',
      accept: ['^ls > list\\.txt$'],
      reject: ['ls list.txt', 'ls >> list.txt', 'echo ls > list.txt', 'ls -l > list.txt'],
      hint: 'The listing command, then the arrow, then the file to fill.',
      explain:
        'Proof that `>` has nothing to do with `echo`. It works on whatever the command was going to print.',
    },
  ],
  lab: {
    brief:
      'Write a real file, then add to it, then destroy it on purpose so you have seen `>` do that once, somewhere it cannot matter.',
    objectives: [
      {
        id: 'wrote-a-file',
        text: 'Put the line `Buy milk` into `practice/todo.txt`',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/todo.txt', 'Buy milk'),
      },
      {
        id: 'added-a-line',
        text: 'Add `Call Ana` to it without losing the first line',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/todo.txt', 'Buy milk') &&
          fileContains(shell, '/home/ash/practice/todo.txt', 'Call Ana'),
      },
      {
        id: 'read-it-back',
        text: 'Read the file and see both lines',
        check: ({ output }) =>
          outputContains(output, 'Buy milk') && outputContains(output, 'Call Ana'),
      },
      {
        id: 'saved-a-listing',
        text: 'Save a listing of the directory into `practice/list.txt`',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/list.txt'),
      },
      {
        // Meeting the destructive arrow on purpose, on a file they made a
        // minute ago, is far cheaper than meeting it by accident later.
        id: 'saw-the-overwrite',
        text: 'Now use one arrow to replace `todo.txt` with the single line `Start again`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/todo.txt', 'Start again') &&
          !fileContains(shell, '/home/ash/practice/todo.txt', 'Buy milk'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'echo Buy milk > todo.txt',
      'echo Call Ana >> todo.txt',
      'cat todo.txt',
      'ls > list.txt',
      'echo Start again > todo.txt',
    ],
  },
  quiz: [
    {
      id: 'which-arrow',
      question: 'A file holds three lines. You run `echo four > notes.txt`. What does it hold now?',
      options: [
        'The three lines, then `four`',
        'One line: `four`',
        'The three lines, unchanged',
        '`four`, then the three lines',
      ],
      answer: 1,
      explain:
        'One arrow empties the file first. `>>` is the one that would have added to the end.',
    },
    {
      id: 'not-part-of-echo',
      question: 'Why does `ls > list.txt` work, when `>` was introduced with `echo`?',
      options: [
        '`ls` has its own version of the same option',
        'It does not work — `>` only works with `echo`',
        '`>` is read by the shell and works on any command’s output',
        'The shell converts `ls` into an `echo` first',
      ],
      answer: 2,
      explain:
        'The shell sets aside where output should go before the command runs. The command never knows about it.',
    },
    {
      id: 'safe-default',
      question:
        'You want to add a line to a file and cannot remember which arrow to use. Which is the safer guess?',
      options: [
        '`>>`, because the worst it does is make the file longer',
        '`>`, because it is quicker to type',
        'Neither — use `touch` instead',
        'It makes no difference on a file that already exists',
      ],
      answer: 0,
      explain:
        'A file that is too long can be fixed. A file that has been emptied cannot be, and nothing asks you first.',
    },
  ],
  recap: {
    points: [
      '`>` sends a command’s output into a file instead of the screen.',
      'It is read by the **shell**, not by the command, so it works on any command.',
      '`>` empties the file first. There is no warning and no undo.',
      '`>>` adds to the end and leaves the rest alone.',
      'When in doubt, use `>>`.',
    ],
    homework:
      'On your own machine, run `date > when.txt`, then `date >> when.txt` twice, and `cat` the file after each one. Watch the file grow, then run the single-arrow version once more and watch it shrink back to one line.',
  },
});
