import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `man`, and the shape every manual page shares.
 *
 * The payoff for Chapter 1's promise about `q`. It is also the first time the
 * learner is told that a page has a *structure* worth skimming rather than
 * reading — which is the difference between finding a manual useful and
 * finding it frightening.
 */
export default defineLesson({
  slug: 'the-manual',
  title: 'The manual',
  summary:
    'Every command on the machine has a manual page. Learn how one is laid out, and how to find the part you need.',
  minutes: 8,
  objectives: [
    'Open the manual for any command',
    'Name the sections of a manual page',
    'Say what a section number means',
  ],
  read: [
    {
      type: 'paragraph',
      text: '`--help` is a reminder. The manual is the whole story, and it is on the machine — no network needed.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ man wc',
        'WC(1)                           User Commands                           WC(1)',
        '',
        'NAME',
        '       wc - count lines, words and bytes',
        '',
        'SYNOPSIS',
        '       wc [-l] [-w] [-c] [FILE...]',
        '',
        'DESCRIPTION',
        '       Count lines, words and bytes.',
        'ash@linux-box:~$ ',
      ],
    },
    { type: 'heading', text: 'Every page has the same shape' },
    {
      type: 'paragraph',
      text: 'That is what makes manuals usable. Once you know the sections, you can skip to the one you want instead of reading from the top.',
    },
    {
      type: 'table',
      headers: ['Section', 'What is in it'],
      rows: [
        ['`NAME`', 'The command and one line saying what it does'],
        ['`SYNOPSIS`', 'How to type it. The next lesson is entirely about reading this'],
        ['`DESCRIPTION`', 'The full explanation, and usually every option'],
        ['`EXAMPLES`', 'Real commands you can copy. Start here if the page is long'],
        ['`SEE ALSO`', 'Related commands. This is how you find the one you actually wanted'],
      ],
    },
    {
      type: 'note',
      text: 'Read `NAME` and `SYNOPSIS`, then jump to `EXAMPLES`. Reading a manual page from the first line to the last is rarely the fastest way to an answer.',
    },
    { type: 'heading', text: 'The number in brackets' },
    {
      type: 'paragraph',
      text: 'The heading said `WC(1)`. That `1` is the section of the manual the page is in, and the same word can appear in more than one section.',
    },
    {
      type: 'table',
      headers: ['Section', 'Holds'],
      rows: [
        ['1', 'Commands you can type'],
        ['5', 'File formats, such as `/etc/passwd`'],
        ['8', 'Commands for the administrator'],
      ],
    },
    {
      type: 'paragraph',
      text: '`passwd` is both a command and a file, so it has two pages. Give the number first to choose.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ man 5 passwd',
        'PASSWD(5)                    File Formats Manual                    PASSWD(5)',
        '',
        'NAME',
        '       passwd - the password file',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Without the `5` you would get the command that changes a password, which is a different thing entirely.',
    },
    { type: 'heading', text: 'Leaving the manual' },
    {
      type: 'paragraph',
      text: 'On a real machine, `man` fills the screen with a viewer you scroll through. Chapter 1 told you how to leave it: press `q`.',
    },
    {
      type: 'table',
      headers: ['Key', 'What it does'],
      rows: [
        ['`q`', 'Quit and go back to the prompt'],
        ['Arrow keys', 'Move a line at a time'],
        ['`Space`', 'Move a whole screen'],
        ['`/word`', 'Search for a word, then `n` for the next match'],
      ],
    },
    {
      type: 'warning',
      text: 'The practice terminal beside this lesson prints the page straight out instead of opening a viewer, because it has no screen to take over. On your own machine you will need `q`.',
    },
    {
      type: 'note',
      text: 'The pages in this sandbox are shorter than real ones, and they say so at the bottom. Everything in them is true of this machine.',
    },
  ],
  commands: [
    { command: 'man <command>', description: 'Read the manual page for a command' },
    { command: 'man <section> <name>', description: 'Read a page from a chosen section' },
  ],
  drills: [
    {
      id: 'man-for-wc',
      prompt: 'Open the manual page for `wc`.',
      answer: 'man wc',
      accept: ['^man wc$'],
      reject: ['wc --help', 'man', 'manual wc', 'help wc', 'man -k wc'],
      hint: 'Three letters, then the command you want to read about.',
      explain:
        'Every command on a real machine has one of these, including ones nobody has ever taught you.',
    },
    {
      id: 'man-for-ls',
      prompt: 'Read the manual page for `ls`.',
      answer: 'man ls',
      accept: ['^man ls$'],
      reject: ['ls --help', 'man', 'man 5 ls', 'ls man'],
      hint: 'The same command, with the listing command as its target.',
      explain:
        'This page lists far more options than this course will ever teach. That is normal, and it is why skimming beats reading.',
    },
    {
      id: 'man-section-five',
      prompt:
        'Read the page describing the **file** `/etc/passwd`, not the command of the same name.',
      answer: 'man 5 passwd',
      accept: ['^man 5 passwd$'],
      reject: ['man passwd', 'man passwd 5', 'man /etc/passwd', 'cat /etc/passwd'],
      hint: 'The section number goes before the name.',
      explain:
        'Section 5 is file formats. Without the number you would get the command that changes your password.',
    },
  ],
  lab: {
    brief:
      'Read three manual pages, including one for a command you have never been taught. Everything here only reads.',
    objectives: [
      {
        id: 'read-a-man-page',
        text: 'Open the manual page for `wc`',
        check: ({ line, output }) =>
          commandMatches(line, /^man wc$/) && outputContains(output, 'SYNOPSIS'),
      },
      {
        id: 'found-the-file-page',
        text: 'Read the page about the **file** `/etc/passwd` rather than the command',
        check: ({ line, output }) =>
          commandMatches(line, /^man 5 passwd$/) && outputContains(output, 'File Formats'),
      },
      {
        id: 'read-about-something-new',
        text: 'Read the manual for `uniq`, which this course has not taught you',
        check: ({ line, output }) =>
          commandMatches(line, /^man uniq$/) && outputContains(output, 'NAME'),
      },
      {
        id: 'saw-see-also',
        text: 'Open the manual for `ls` and find the section that points at related commands',
        check: ({ line, output }) =>
          commandMatches(line, /^man ls$/) && outputContains(output, 'SEE ALSO'),
      },
    ],
    solution: ['man wc', 'man 5 passwd', 'man uniq', 'man ls'],
  },
  quiz: [
    {
      id: 'where-to-look-first',
      question: 'A manual page is four screens long and you only need an example. Where do you go?',
      options: [
        'Read from the top until you reach one',
        'The `EXAMPLES` section',
        'The `NAME` section',
        'There are never examples in a manual page',
      ],
      answer: 1,
      explain:
        'Pages have the same sections in the same order, so you can jump. Reading one end to end is rarely the fastest route.',
    },
    {
      id: 'what-the-number-means',
      question: 'What does the `(1)` in `WC(1)` tell you?',
      options: [
        'It is the first page of the manual',
        'The command takes one argument',
        'It is the section of the manual — section 1 is commands you can type',
        'The page has been rewritten once',
      ],
      answer: 2,
      explain:
        'The same name can appear in several sections. `passwd` is a command in section 1 and a file format in section 5.',
    },
    {
      id: 'leaving-the-viewer',
      question:
        'A manual page has filled your screen on a real machine. How do you get back to the prompt?',
      options: ['`Ctrl` + `D`', '`q`', 'Close the window', '`Ctrl` + `C`'],
      answer: 1,
      explain:
        'The same key Chapter 1 gave you for a full-screen viewer. This is the viewer it was talking about.',
    },
    {
      id: 'help-versus-man',
      question: 'When is `--help` the better choice over `man`?',
      options: [
        'When you have forgotten one option and want a quick reminder',
        'When you need every detail of how a command behaves',
        'When the command is one you have never used',
        '`--help` is always better',
      ],
      answer: 0,
      explain:
        'It is a reminder for something you already roughly understand. The manual is for when you need the whole story.',
    },
  ],
  recap: {
    points: [
      '`man <command>` opens the full manual page, with no network needed.',
      'Every page has the same sections: `NAME`, `SYNOPSIS`, `DESCRIPTION`, `EXAMPLES`, `SEE ALSO`.',
      'Skim rather than read. `NAME`, then `SYNOPSIS`, then `EXAMPLES`.',
      'The number in brackets is the section. 1 is commands, 5 is file formats.',
      'On a real machine, `q` leaves the viewer and `/word` searches it.',
    ],
    homework:
      'On your own machine, run `man ls` and press `q` to leave. Then run it again, type `/sort` to search for the word, and press `n` twice. Finish with `man 5 passwd` and compare it to `man passwd`.',
  },
});
