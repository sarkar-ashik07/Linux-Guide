import { defineLesson } from '../../../authoring';
import { cwdIs, errorContains, fileContains, outputContains } from '../../../checks';

/**
 * The mystery this chapter opens on, rather than the tool it opens with.
 *
 * Chapter 4 taught `>` and could not explain why an error survives it. Chapter
 * 7 then showed `find /root` printing a result and a refusal in the same
 * breath, and said nothing about why they arrived together. Both are the same
 * fact — two streams — and a learner has now met it twice without a name.
 *
 * So the lesson starts from the thing they have already seen go wrong and
 * names it, rather than starting from `2>`. `>` is re-anchored in one
 * paragraph and never re-taught: the new idea is the stream, not the arrow.
 */
export default defineLesson({
  slug: 'where-output-goes',
  title: 'Where output actually goes',
  summary:
    'A command writes to two separate streams, and the arrow you already know moves only one of them.',
  minutes: 9,
  objectives: [
    'Name the two streams a command writes to',
    'Say why an error still appears after `>`',
    'Send error messages into a file with `2>`',
    'Send both streams into one file with `&>`',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 4 gave you `>`. It sends what a command prints into a file instead of onto the screen.',
    },
    {
      type: 'paragraph',
      text: 'That lesson left something unexplained. Sometimes the arrow is there and a message lands on your screen anyway.',
    },
    { type: 'heading', text: 'One command, two kinds of output' },
    {
      type: 'paragraph',
      text: 'Ask for a listing of two paths where only one of them exists. You get an answer and a complaint.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls /etc/hostname /nosuchfile',
        '/etc/hostname',
        "ls: cannot access '/nosuchfile': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two lines on one screen. They look alike, and they came from two different places.',
    },
    {
      type: 'paragraph',
      text: 'Now send that same command into a file, the way Chapter 4 taught you.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls /etc/hostname /nosuchfile > out.txt',
        "ls: cannot access '/nosuchfile': No such file or directory",
        'ash@linux-box:~/practice$ cat out.txt',
        '/etc/hostname',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The result went into the file. The complaint did not. It is still on your screen, with the arrow sitting right there.',
    },
    { type: 'heading', text: 'Two streams, not one' },
    {
      type: 'paragraph',
      text: 'A command does not print to the screen. It writes into two **streams**, and the screen is where both of them go unless you say otherwise.',
    },
    {
      type: 'paragraph',
      text: 'A stream is a channel for text leaving a command. One carries the results. The other carries anything that went wrong.',
    },
    {
      type: 'table',
      headers: ['Stream', 'Number', 'Carries'],
      rows: [
        ['**stdout**', '`1`', 'The normal output — the answer you asked for'],
        ['**stderr**', '`2`', 'Error messages and warnings'],
      ],
    },
    {
      type: 'paragraph',
      text: '`>` moves stdout and leaves stderr alone. That is the whole answer.',
    },
    {
      type: 'note',
      text: 'The names are short for "standard output" and "standard error". The numbers are worth remembering, because the next operator is built out of one.',
    },
    {
      type: 'paragraph',
      text: 'This also explains something from Chapter 7. `find /root` printed a path and a refusal together, because the path was stdout and the refusal was stderr.',
    },
    { type: 'heading', text: 'Sending the errors somewhere' },
    {
      type: 'paragraph',
      text: '`2>` is the same arrow aimed at stream 2. The results stay on screen and the errors go into the file.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls /etc/hostname /nosuchfile 2> errors.txt',
        '/etc/hostname',
        'ash@linux-box:~/practice$ cat errors.txt',
        "ls: cannot access '/nosuchfile': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the first run turned inside out. Two operators, one idea, aimed at a different stream each time.',
    },
    {
      type: 'note',
      text: 'There is no space between the `2` and the `>`. Written as `2 >`, the shell reads a number two and then an ordinary redirection.',
    },
    { type: 'heading', text: 'Sending both' },
    {
      type: 'paragraph',
      text: '`&>` sends both streams into the same file. Nothing is left on the screen at all.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls /etc/hostname /nosuchfile &> both.txt',
        'ash@linux-box:~/practice$ cat both.txt',
        '/etc/hostname',
        "ls: cannot access '/nosuchfile': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The prompt came straight back, because there was nothing left to print. The file holds everything the command had to say.',
    },
    {
      type: 'table',
      headers: ['You write', 'Goes to the file', 'Stays on screen'],
      rows: [
        ['`>`', 'The results', 'The errors'],
        ['`2>`', 'The errors', 'The results'],
        ['`&>`', 'Both', 'Nothing'],
      ],
    },
    {
      type: 'warning',
      text: 'All three empty the file before they write, exactly as `>` does. Whatever was in it is gone, with no warning and no undo.',
    },
    { type: 'heading', text: 'Why it is built this way' },
    {
      type: 'paragraph',
      text: 'Because you often want to keep the results and still see the problems.',
    },
    {
      type: 'paragraph',
      text: 'A search saved into a file is worth little if you never learn that half the machine was closed to you. Separate streams are what make that possible.',
    },
    {
      type: 'note',
      text: 'Keep this in mind for the rest of the chapter. Everything you build from here carries results down one path and errors down another.',
    },
  ],
  commands: [
    { command: '<command> 2> <file>', description: 'Send the error messages into a file' },
    { command: '<command> &> <file>', description: 'Send both streams into one file' },
    { command: '<command> > <file>', description: 'Send the results into a file, as in Chapter 4' },
  ],
  drills: [
    {
      id: 'results-into-a-file',
      prompt:
        'Save the results of `ls /etc/hostname /nosuchfile` into `out.txt`, letting any error show on screen.',
      answer: 'ls /etc/hostname /nosuchfile > out.txt',
      accept: ['^ls /etc/hostname /nosuchfile > out\\.txt$'],
      reject: [
        'ls /etc/hostname /nosuchfile 2> out.txt',
        'ls /etc/hostname /nosuchfile &> out.txt',
        'ls /etc/hostname /nosuchfile',
        'ls /etc/hostname > out.txt',
      ],
      hint: 'The arrow from Chapter 4, unchanged.',
      explain: 'The plain arrow moves stream 1 only, which is why the error is still printed.',
    },
    {
      id: 'errors-into-a-file',
      prompt: 'Now save only the error messages from that same command into `errors.txt`.',
      answer: 'ls /etc/hostname /nosuchfile 2> errors.txt',
      accept: ['^ls /etc/hostname /nosuchfile 2> errors\\.txt$'],
      reject: [
        'ls /etc/hostname /nosuchfile > errors.txt',
        'ls /etc/hostname /nosuchfile &> errors.txt',
        'ls /etc/hostname /nosuchfile 2 > errors.txt',
        'ls /etc/hostname /nosuchfile',
      ],
      hint: 'The stream number, then the arrow, with nothing between them.',
      explain:
        'The result stays on your screen. This is how you collect complaints without losing sight of the answer.',
    },
    {
      id: 'both-into-a-file',
      prompt: 'Send everything that command has to say, results and errors alike, into `both.txt`.',
      answer: 'ls /etc/hostname /nosuchfile &> both.txt',
      accept: ['^ls /etc/hostname /nosuchfile &> both\\.txt$'],
      reject: [
        'ls /etc/hostname /nosuchfile > both.txt',
        'ls /etc/hostname /nosuchfile 2> both.txt',
        'ls /etc/hostname /nosuchfile > both.txt 2> both.txt',
        'ls /etc/hostname /nosuchfile',
      ],
      hint: 'One character stands for "both streams", and it is not a number.',
      explain:
        'Useful when you want a full record of what happened, and useless when you wanted to be told about a problem.',
    },
  ],
  lab: {
    brief:
      'Watch one command fill two streams, then send each of them somewhere different. Everything happens inside `practice`, and nothing here can be lost.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch8-l1-arrive',
        text: 'Make `practice` if you need it, and stand in it',
        check: ({ shell }) => cwdIs(shell, '/home/ash/practice'),
      },
      {
        id: 'ch8-l1-both-at-once',
        text: 'Run `ls /etc/hostname /nosuchfile` and see a result and an error together',
        check: ({ output, errorOutput }) =>
          outputContains(output, '/etc/hostname') &&
          errorContains(errorOutput, 'No such file or directory'),
      },
      {
        id: 'ch8-l1-stdout-only',
        text: 'Send only the results of that command into `out.txt`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/out.txt', '/etc/hostname') &&
          !fileContains(shell, '/home/ash/practice/out.txt', 'No such file'),
      },
      {
        id: 'ch8-l1-stderr-only',
        text: 'Send only the error into `errors.txt`, keeping the result on screen',
        check: ({ shell, output }) =>
          fileContains(shell, '/home/ash/practice/errors.txt', 'No such file') &&
          outputContains(output, '/etc/hostname'),
      },
      {
        id: 'ch8-l1-both-streams',
        text: 'Send both streams into `both.txt` with a single command',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/both.txt', '/etc/hostname') &&
          fileContains(shell, '/home/ash/practice/both.txt', 'No such file'),
      },
      {
        id: 'ch8-l1-read-both',
        text: 'Read `both.txt` and see the result and the error sitting in one file',
        check: ({ output }) =>
          outputContains(output, '/etc/hostname') && outputContains(output, 'No such file'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'ls /etc/hostname /nosuchfile',
      'ls /etc/hostname /nosuchfile > out.txt',
      'ls /etc/hostname /nosuchfile 2> errors.txt',
      'ls /etc/hostname /nosuchfile &> both.txt',
      'cat both.txt',
    ],
  },
  quiz: [
    {
      id: 'ch8-l1-error-survives',
      question: 'You run a command with `> out.txt` and an error message still appears. Why?',
      options: [
        'The file could not be written',
        'The arrow moves stdout only, and errors travel on stderr',
        'The command ignored the redirection',
        'Errors are always printed twice',
      ],
      answer: 1,
      explain:
        'Nothing went wrong with the redirection. It did its job on the stream it was aimed at.',
    },
    {
      id: 'ch8-l1-pick-the-operator',
      question:
        'You want the results on your screen and every error message collected in a file. What do you use?',
      options: ['`&>`', '`>`', '`2>`', '`>>`'],
      answer: 2,
      explain: 'Stream 2 is the errors. Aiming the arrow at it leaves stream 1 where it was.',
    },
    {
      id: 'ch8-l1-both-operator',
      question: 'After `ls a b &> log.txt`, what is on your screen?',
      options: [
        'Nothing at all',
        'Only the error message',
        'Only the results',
        'Both, because `&>` copies rather than moves',
      ],
      answer: 0,
      explain: 'Both streams went into the file, so the prompt comes straight back.',
    },
    {
      id: 'ch8-l1-why-two',
      question: 'Why do results and errors travel on separate streams?',
      options: [
        'So the shell can print them in different colours',
        'So errors can be counted automatically',
        'Because errors are written more slowly',
        'So results can be saved while problems stay visible',
      ],
      answer: 3,
      explain:
        'A saved result you cannot trust is worse than no result. Keeping them apart is what lets you check.',
    },
  ],
  recap: {
    points: [
      'A command writes into two streams: stdout for results, stderr for errors.',
      'Both go to your screen by default, which is why they look alike.',
      '`>` moves stdout only. That is why an error survives it.',
      '`2>` sends the errors into a file, and `&>` sends both streams into one file.',
      'All three empty the file first, with no warning.',
    ],
    homework:
      'On your own machine, run `ls /etc /nowhere` and watch both kinds of line appear. Then run it again with `2> /tmp/errors.txt` and read that file to check the message really went there.',
  },
});
