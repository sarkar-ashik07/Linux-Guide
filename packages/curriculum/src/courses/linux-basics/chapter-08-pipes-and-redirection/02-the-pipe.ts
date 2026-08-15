import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The single most important idea in the course.
 *
 * The lesson spends its middle on *why* a pipe works at all, not on the
 * character. A learner who thinks `|` is a feature of `wc` will never reach
 * for it anywhere else; one who understands that every command reads input and
 * writes output, and knows nothing about its neighbours, can join any two
 * things they meet for the rest of their life.
 *
 * `<` is here as a contrast rather than as a tool. It makes "input" concrete,
 * which the pipe depends on, and they will read it far more often than write
 * it.
 */
export default defineLesson({
  slug: 'the-pipe',
  title: 'The pipe',
  summary:
    'Send one command’s output straight into another command, and understand why any two commands can be joined.',
  minutes: 10,
  objectives: [
    'Join two commands with `|`',
    'Explain why commands can be joined at all',
    'Feed a file into a command with `<`',
    'Say which stream travels down a pipe',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Last lesson you sent output into a file. A file is not the only place it can go.',
    },
    {
      type: 'paragraph',
      text: 'The `|` character sends one command’s output straight into the next command, without a file in the middle. It is called a pipe.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep Failed /var/log/auth.log | wc -l',
        '     7',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`grep` found the lines. `wc -l` counted them. Neither command was changed, and no file was made.',
    },
    {
      type: 'note',
      text: 'Read a pipeline left to right, as a sentence. "Find the failed logins, then count them." The `|` is the word "then".',
    },
    { type: 'heading', text: 'Why this works at all' },
    {
      type: 'paragraph',
      text: 'This is the part worth slowing down for, because it explains the rest of the chapter and most of Linux.',
    },
    {
      type: 'paragraph',
      text: 'Every command you have met does one job. It takes some input, does that job, and writes some output. It knows nothing whatever about the other commands.',
    },
    {
      type: 'paragraph',
      text: '`wc` was not written to work with `grep`. Nobody added grep support to it. `wc` counts lines from its input, and the shell is what decides where that input comes from.',
    },
    {
      type: 'note',
      text: 'That is why there are so few commands and so much you can do with them. You are not looking for the command that does your job. You are joining small ones until they do it between them.',
    },
    {
      type: 'paragraph',
      text: 'Count the commands on this machine, for instance. Nothing was written to do that.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ ls /usr/bin | wc -l', '    58', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: '`ls` lists, `wc` counts, and the pipe made a command that counts programs. You invented it just then.',
    },
    { type: 'heading', text: 'More than two' },
    {
      type: 'paragraph',
      text: 'A pipeline can be as long as you like. Each stage takes what the one before it produced.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /usr/bin | head -n 3',
        'apropos',
        'apt',
        'awk',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Look closely at that output. `ls` on its own spreads names across the screen, and here it printed one per line.',
    },
    {
      type: 'note',
      text: 'Some commands change shape when their output is going to another command rather than to you. `ls` is the common one. It is being helpful: one name per line is easy for a machine to read, and columns are easy for a person.',
    },
    { type: 'heading', text: 'Which stream goes down the pipe' },
    {
      type: 'paragraph',
      text: 'Only stdout. Errors do not travel down a pipe — they go straight to your screen, exactly as they did around `>`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /etc/hostname /nosuchfile | wc -l',
        '     1',
        "ls: cannot access '/nosuchfile': No such file or directory",
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One line counted, because only one path was found. The complaint went past the pipe and landed on your screen, where you could see it.',
    },
    {
      type: 'paragraph',
      text: 'That is the design working. A pipeline carries answers; problems interrupt you instead of being quietly counted as data.',
    },
    { type: 'heading', text: 'Feeding a file in' },
    {
      type: 'paragraph',
      text: 'A pipe puts a **command** on the left. `<` puts a **file** there instead.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ wc -l < /etc/passwd', '     7', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'Most commands take a file name anyway, so `wc -l /etc/passwd` does the same thing. You will read `<` more often than you write it.',
    },
    {
      type: 'note',
      text: 'It is worth recognising for what it shows. A command does not care whether its input came from a file, from you, or from another command.',
    },
    { type: 'heading', text: 'The shape to remember' },
    {
      type: 'table',
      headers: ['You write', 'What happens'],
      rows: [
        ['`a | b`', 'The output of `a` becomes the input of `b`'],
        ['`a > f`', 'The output of `a` goes into the file `f`'],
        ['`b < f`', 'The file `f` becomes the input of `b`'],
        ['`a | b | c`', 'As long as you like, each stage feeding the next'],
      ],
    },
  ],
  commands: [
    { command: '<a> | <b>', description: 'Send the output of one command into another' },
    { command: 'grep <word> <file> | wc -l', description: 'Count the matching lines' },
    { command: 'ls <dir> | wc -l', description: 'Count what is in a directory' },
    { command: '<command> < <file>', description: 'Feed a file in as input' },
  ],
  drills: [
    {
      id: 'count-the-matches',
      prompt: 'Count how many lines of `/var/log/auth.log` contain `Failed`, using two commands.',
      answer: 'grep Failed /var/log/auth.log | wc -l',
      accept: ['^grep Failed /var/log/auth\\.log \\| wc -l$'],
      reject: [
        'grep -c Failed /var/log/auth.log',
        'wc -l /var/log/auth.log',
        'grep Failed /var/log/auth.log',
        'grep Failed | wc -l /var/log/auth.log',
      ],
      hint: 'Find the lines, then count them. One character joins the two halves.',
      explain:
        '`grep -c` answers this in one command. Doing it with a pipe is worth practising, because the pipe works with commands that have no counting option.',
    },
    {
      id: 'count-the-programs',
      prompt: 'Count how many programs are in `/usr/bin`.',
      answer: 'ls /usr/bin | wc -l',
      accept: ['^ls /usr/bin \\| wc -l$'],
      reject: ['ls /usr/bin', 'wc -l /usr/bin', 'ls -l /usr/bin', 'ls /usr/bin > wc -l'],
      hint: 'List them, then count them.',
      explain:
        'No command was written to count programs. You made one out of two that already existed.',
    },
    {
      id: 'first-few-of-a-listing',
      prompt: 'Show only the first three names in `/usr/bin`.',
      answer: 'ls /usr/bin | head -n 3',
      accept: ['^ls /usr/bin \\| head -n 3$', '^ls /usr/bin \\| head -3$'],
      reject: ['head -n 3 /usr/bin', 'ls /usr/bin | tail -n 3', 'ls /usr/bin', 'ls -3 /usr/bin'],
      hint: 'The command from Chapter 4 that takes the top of something.',
      explain:
        '`head` does not know it is reading a listing. It takes the first lines of whatever arrives.',
    },
    {
      id: 'feed-a-file-in',
      prompt: 'Count the lines in `/etc/passwd` by feeding the file into `wc` as its input.',
      answer: 'wc -l < /etc/passwd',
      accept: ['^wc -l < /etc/passwd$'],
      reject: [
        'wc -l /etc/passwd',
        'wc -l > /etc/passwd',
        'cat /etc/passwd | wc -l',
        'wc < -l /etc/passwd',
      ],
      hint: 'The arrow pointing the other way.',
      explain:
        'Naming the file directly does the same job. This shows that a command cannot tell where its input came from.',
    },
  ],
  lab: {
    brief:
      'Build some commands that nobody wrote. Everything here is read-only, so nothing you type can go wrong.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch8-l2-count-failures',
        text: 'Count the failed login lines in `/var/log/auth.log`, using a pipe rather than an option',
        check: ({ line, output }) =>
          line.includes('|') && line.includes('grep') && outputContains(output, '7'),
      },
      {
        id: 'ch8-l2-count-programs',
        text: 'Count how many programs sit in `/usr/bin`',
        // The count is whatever is installed, so the goal checks that a
        // number came back rather than pinning one that changes with the
        // package catalogue.
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/usr\/bin \| wc -l$/) && Number(output.trim()) > 1,
      },
      {
        id: 'ch8-l2-top-of-a-listing',
        text: 'Show only the first three names in `/usr/bin`',
        check: ({ line, output }) =>
          line.includes('|') &&
          outputContains(output, 'apropos') &&
          !outputContains(output, 'bash'),
      },
      {
        id: 'ch8-l2-errors-escape',
        text: 'Pipe `ls /etc/hostname /nosuchfile` into `wc -l`, and watch the error miss the pipe',
        check: ({ output, errorOutput }) =>
          outputContains(output, '1') && errorContains(errorOutput, 'No such file or directory'),
      },
      {
        id: 'ch8-l2-feed-a-file',
        text: 'Count the lines of `/etc/passwd` by feeding the file in with `<`',
        check: ({ line, output }) => line.includes('<') && outputContains(output, '7'),
      },
    ],
    solution: [
      'grep Failed /var/log/auth.log | wc -l',
      'ls /usr/bin | wc -l',
      'ls /usr/bin | head -n 3',
      'ls /etc/hostname /nosuchfile | wc -l',
      'wc -l < /etc/passwd',
    ],
  },
  quiz: [
    {
      id: 'ch8-l2-why-joinable',
      question:
        'Why can `grep` and `wc` be joined, when neither was written with the other in mind?',
      options: [
        'The shell rewrites both commands so they fit together',
        'Every command reads input and writes output, and the shell decides where each comes from',
        '`wc` has built-in support for `grep`',
        'Only commands from the same package can be joined',
      ],
      answer: 1,
      explain:
        'That is the whole idea. Small commands that know nothing about each other, joined by whoever needs them.',
    },
    {
      id: 'ch8-l2-which-stream',
      question: 'An error appears while a pipeline runs. Where does it go?',
      options: [
        'Into the next command, as another line of input',
        'Into the file at the end of the pipeline',
        'Straight to your screen, past the pipe',
        'It is discarded silently',
      ],
      answer: 2,
      explain:
        'Only stdout travels down a pipe. A problem interrupts you instead of being counted as data.',
    },
    {
      id: 'ch8-l2-ls-changes-shape',
      question: 'Why does `ls | head` print one name per line when plain `ls` prints columns?',
      options: [
        '`head` reformats what it receives',
        'Piping removes the spacing between names',
        'Columns are only used when there are few files',
        '`ls` prints columns for a person and one name per line for another command',
      ],
      answer: 3,
      explain:
        'It is the same reason `ls | wc -l` can count files at all. One name per line is easy for a machine to read.',
    },
    {
      id: 'ch8-l2-pipe-vs-less-than',
      question: 'What is the difference between `wc -l < file` and `cat file | wc -l`?',
      options: [
        'Nothing you would notice — both feed the file’s contents into `wc`',
        'The first counts characters and the second counts lines',
        'The first needs the file to be small',
        'The second does not work without a pipe-aware command',
      ],
      answer: 0,
      explain:
        'Both hand the same text to the same command. `wc -l file` is shorter than either, and does the same job again.',
    },
  ],
  recap: {
    points: [
      '`a | b` sends the output of `a` into `b`, with no file in between.',
      'It works because every command reads input and writes output, and knows nothing about its neighbours.',
      'Only stdout goes down a pipe. Errors go to your screen so you notice them.',
      'Some commands change shape when piped — `ls` prints one name per line.',
      '`< file` feeds a file in as input, and you will read it more often than write it.',
    ],
    homework:
      'On your own machine, run `ls /usr/bin | wc -l` and see how many programs you actually have. Then join any two commands you already know and see whether the result is useful.',
  },
});
