import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The answer to a problem `cat` created in Chapter 1.
 *
 * The sandbox ships a 200-line access log precisely so this lesson has a file
 * where `cat` is the wrong tool. A lesson about handling long files needs one,
 * or it is a solution the learner cannot see the point of.
 *
 * `less` is named honestly and not demonstrated: it is a full-screen viewer,
 * and this terminal is a scrollback log rather than a screen it can take over.
 * Chapter 1 already taught `q` for exactly that program, so the recap sends
 * them to their own machine to meet it.
 */
export default defineLesson({
  slug: 'files-too-long-to-read',
  title: 'Files too long to read',
  summary:
    'Some files are thousands of lines long. Learn to take the top, the bottom, or just the size, instead of all of it.',
  minutes: 8,
  objectives: [
    'Measure a file before you open it',
    'Read the first or last lines of a long file',
    'Choose how many lines you want',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 1 warned you that `cat` prints the whole file, however long it is. This machine has a file long enough to show why that matters.',
    },
    {
      type: 'paragraph',
      text: '`/var/log/access.log` records every request made to this machine’s web server. Before opening anything that size, ask how big it is.',
    },
    {
      type: 'note',
      text: 'Chapter 1 said `cat` is short for "concatenate", meaning to join. Give it two files and you see why: `cat report.txt notes/todo.txt` prints one after the other.',
    },
    { type: 'heading', text: 'How big is it?' },
    {
      type: 'paragraph',
      text: '`wc` counts. With `-l` it counts lines, which is nearly always the number you want.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ wc -l /var/log/access.log',
        '   200 /var/log/access.log',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two hundred lines. `cat` would print all of them and leave you at the bottom, which is rarely where the answer is.',
    },
    {
      type: 'paragraph',
      text: 'Without an option, `wc` gives you three numbers: lines, words, and characters.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ wc /var/log/access.log',
        '   200   2000   16598 /var/log/access.log',
        'ash@linux-box:~$ ',
      ],
    },
    { type: 'heading', text: 'The first few lines' },
    {
      type: 'paragraph',
      text: '`head` prints the beginning of a file. On its own it gives you ten lines.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ head -n 3 /var/log/access.log',
        '192.168.1.22 - - [10/Aug/2026:06:00:00 +0000] "GET /index.html HTTP/1.1" 500 800',
        '192.168.1.40 - - [10/Aug/2026:06:00:15 +0000] "GET /about.html HTTP/1.1" 200 837',
        '203.0.113.9 - - [10/Aug/2026:06:00:30 +0000] "GET /docs/install.html HTTP/1.1" 200 874',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`-n 3` asks for three. The `n` stands for "number of lines", and it takes the number after it.',
    },
    {
      type: 'note',
      text: 'Each line is one request: who asked, when, what they asked for, and how it went. The `200` near the end means it worked. The `500` on the first line means the server broke.',
    },
    { type: 'heading', text: 'The last few lines' },
    {
      type: 'paragraph',
      text: '`tail` does the same from the other end, and it is the one you will use most. A log grows downwards, so the newest thing that happened is the last line.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ tail -n 3 /var/log/access.log',
        '192.168.1.40 - - [10/Aug/2026:06:49:15 +0000] "GET /about.html HTTP/1.1" 200 889',
        '203.0.113.9 - - [10/Aug/2026:06:49:30 +0000] "GET /docs/install.html HTTP/1.1" 200 926',
        '203.0.113.44 - - [10/Aug/2026:06:49:45 +0000] "GET /backup.zip HTTP/1.1" 404 162',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read that last line. Somebody asked for `/backup.zip`, and the `404` means it was not there. Nobody browsing a website asks for that by accident.',
    },
    {
      type: 'note',
      text: 'When something has just broken, `tail` on the right log is usually the first command worth running. "What happened most recently?" is the question it answers.',
    },
    { type: 'heading', text: 'Numbering the lines' },
    {
      type: 'paragraph',
      text: '`nl` prints a file with a number against each line. It is useful when you need to tell somebody which line you mean.',
    },
    { type: 'heading', text: 'The one you cannot use here' },
    {
      type: 'paragraph',
      text: 'On a real machine there is a fourth tool: `less`. It opens the file in a viewer you can scroll through with the arrow keys, and search with `/`.',
    },
    {
      type: 'paragraph',
      text: 'You already know how to leave it. Chapter 1 said `q` quits a full-screen viewer — this is the viewer it meant.',
    },
    {
      type: 'warning',
      text: 'The practice terminal beside this lesson cannot run `less`. A full-screen viewer needs a screen to take over, and this is a scrolling record instead. Use it on your own machine — the homework below shows you how.',
    },
  ],
  commands: [
    { command: 'wc -l <file>', description: 'Count the lines in a file' },
    { command: 'wc <file>', description: 'Count lines, words and characters' },
    { command: 'head -n <number> <file>', description: 'Print the first lines' },
    { command: 'tail -n <number> <file>', description: 'Print the last lines' },
    { command: 'nl <file>', description: 'Print a file with numbered lines' },
  ],
  drills: [
    {
      id: 'count-the-lines',
      prompt: 'Count how many lines are in `/var/log/access.log`.',
      answer: 'wc -l /var/log/access.log',
      accept: ['^wc -l /var/log/access\\.log$'],
      reject: [
        'wc /var/log/access.log',
        'cat /var/log/access.log',
        'wc -w /var/log/access.log',
        'count /var/log/access.log',
      ],
      hint: 'Two letters for "word count", then the option for lines.',
      explain:
        'Ask the size before you open anything unfamiliar. It costs one command and saves a screen full of scrolling.',
    },
    {
      id: 'first-five',
      prompt: 'Print the first five lines of `/var/log/access.log`.',
      answer: 'head -n 5 /var/log/access.log',
      accept: ['^head -n 5 /var/log/access\\.log$', '^head -5 /var/log/access\\.log$'],
      reject: [
        'head /var/log/access.log',
        'tail -n 5 /var/log/access.log',
        'cat -n 5 /var/log/access.log',
        'head -n 5',
      ],
      hint: 'The command for the top, then the option that takes a number.',
      explain:
        'Without `-n` you get ten. The option is how you say how much of the top you actually want.',
    },
    {
      id: 'last-twenty',
      prompt: 'Print the last twenty lines of `/var/log/access.log`.',
      answer: 'tail -n 20 /var/log/access.log',
      accept: ['^tail -n 20 /var/log/access\\.log$', '^tail -20 /var/log/access\\.log$'],
      reject: [
        'head -n 20 /var/log/access.log',
        'tail /var/log/access.log',
        'tail -n 20',
        'last -n 20 /var/log/access.log',
      ],
      hint: 'The opposite of `head`, with the same option.',
      explain:
        'A log grows downwards, so its last lines are its newest. This is the command you reach for when something has just gone wrong.',
    },
  ],
  lab: {
    brief:
      'A file of two hundred lines, and four questions about it. Measure before you open, and never print the whole thing.',
    objectives: [
      {
        id: 'measured-it',
        text: 'Count the lines in `/var/log/access.log`',
        check: ({ line, output }) =>
          commandMatches(line, /^wc -l \/var\/log\/access\.log$/) && outputContains(output, '200'),
      },
      {
        id: 'read-the-top',
        text: 'Show the first three lines of it',
        check: ({ line, output }) =>
          commandMatches(line, /^head (-n )?-?3 \/var\/log\/access\.log$/) &&
          outputContains(output, '06:00:00'),
      },
      {
        id: 'read-the-bottom',
        text: 'Show the last three lines of it',
        check: ({ line, output }) =>
          commandMatches(line, /^tail (-n )?-?3 \/var\/log\/access\.log$/) &&
          outputContains(output, '06:49:45'),
      },
      {
        id: 'named-the-prober',
        text: 'The newest request was refused. Work out which address made it, and `echo` it back',
        check: ({ line }) => commandMatches(line, /^echo .*203\.0\.113\.44/),
      },
      {
        id: 'counted-your-own',
        text: 'Count the lines in your own `practice/todo.txt`',
        check: ({ line, output }) =>
          commandMatches(line, /^wc -l .*todo\.txt$/) && outputContains(output, 'todo.txt'),
      },
    ],
    solution: [
      'wc -l /var/log/access.log',
      'head -n 3 /var/log/access.log',
      'tail -n 3 /var/log/access.log',
      'echo 203.0.113.44',
      'mkdir -p practice',
      'echo Buy milk > practice/todo.txt',
      'wc -l practice/todo.txt',
    ],
  },
  quiz: [
    {
      id: 'why-not-cat',
      question: 'Why is `cat` the wrong command for a log with fifty thousand lines in it?',
      options: [
        'It refuses to open files that large',
        'It prints every line and leaves you at the bottom',
        'It can only read files you own',
        'It would take several minutes to finish',
      ],
      answer: 1,
      explain:
        'Nothing breaks. You get all of it, at speed, and then have to scroll back to find whatever you were after.',
    },
    {
      id: 'head-or-tail',
      question:
        'A service has just failed and you want to know what happened. Which do you run on its log?',
      options: [
        '`head`, because the log starts with the important part',
        '`wc`, because the size will show the problem',
        '`nl`, so the lines are numbered',
        '`tail`, because a log grows downwards and the newest lines are last',
      ],
      answer: 3,
      explain:
        'New entries are added to the end. "What happened most recently" and "what is at the bottom" are the same question.',
    },
    {
      id: 'what-n-means',
      question: 'What does the `5` do in `head -n 5 report.txt`?',
      options: [
        'Sets how many lines are printed',
        'Skips the first five lines',
        'Prints every fifth line',
        'Limits the output to five characters',
      ],
      answer: 0,
      explain: 'Without it you get ten lines, which is the default for both `head` and `tail`.',
    },
    {
      id: 'wc-numbers',
      question: '`wc notes.txt` prints three numbers. What are they?',
      options: [
        'Size, permissions and owner',
        'Lines, words and characters',
        'The three longest lines',
        'How many times the file has been opened',
      ],
      answer: 1,
      explain: '`-l` picks out the first of the three, and it is the one worth asking for by name.',
    },
  ],
  recap: {
    points: [
      '`wc -l <file>` counts the lines. Ask before you open something unfamiliar.',
      '`head` prints the top of a file, `tail` prints the bottom, and both give ten lines by default.',
      '`-n <number>` says how many lines you want.',
      '`tail` is the first command to reach for when something has just broken.',
      'On a real machine, `less` opens a long file in a viewer you leave with `q`.',
    ],
    homework:
      'On your own machine, run `wc -l` on a log in `/var/log`, then `tail -n 20` on the same file. Then open it with `less`, scroll with the arrow keys, search for a word by typing `/` and the word, and leave with `q`.',
  },
});
