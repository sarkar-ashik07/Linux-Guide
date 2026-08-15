import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `--help`, and the habit of asking the command instead of asking a person.
 *
 * This is the most-used tool in the chapter by a wide margin, so it comes
 * first and stays short. The manual is thorough; this is what you actually
 * type when you have forgotten which letter does what.
 */
export default defineLesson({
  slug: 'the-quick-answer',
  title: 'The quick answer',
  summary:
    'Almost every command will describe itself if you ask it. Learn the question, and stop guessing at options.',
  minutes: 6,
  objectives: [
    'Ask any command to describe itself',
    'Read the usage line it prints back',
    'Say why this is the first thing to try',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You now know around twenty-five commands, and most of them have options you have not met. Guessing is a bad way to find them.',
    },
    {
      type: 'paragraph',
      text: 'Nearly every command will tell you about itself. Add `--help` and ask.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ mkdir --help',
        'Usage: mkdir [-p] DIRECTORY...',
        'Create a directory.',
        '',
        'Run `man mkdir` for the full page.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Three things came back: how to use it, what it does, and where to read more. That is the shape of nearly every `--help` you will ever see.',
    },
    { type: 'heading', text: 'Two dashes, not one' },
    {
      type: 'paragraph',
      text: 'Options with a whole word after them take two dashes. Options that are a single letter take one.',
    },
    {
      type: 'table',
      headers: ['You type', 'What it is'],
      rows: [
        ['`-l`', 'A single-letter option, one dash'],
        ['`--help`', 'A word option, two dashes'],
        ['`-h`', 'A single letter — and on `ls` it does **not** mean help'],
      ],
    },
    {
      type: 'warning',
      text: 'Do not assume `-h` means help. On `ls` and several other commands it means "human readable sizes". `--help` is the one that is safe to try on anything.',
    },
    { type: 'heading', text: 'It works on commands you have never met' },
    {
      type: 'paragraph',
      text: 'This is the real point. You do not need to have been taught a command to find out what it does.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ head --help',
        'Usage: head [-n COUNT] [-c BYTES] [FILE...]',
        'Print the first lines of a file.',
        '',
        'Run `man head` for the full page.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: 'Try `--help` before you search the internet for an answer. It is faster, it works with no network, and it describes the version of the command actually installed on the machine in front of you.',
    },
    { type: 'heading', text: 'The other question worth asking' },
    {
      type: 'paragraph',
      text: '`--version` works the same way and answers a different question: which version of this command is installed here.',
    },
    {
      type: 'paragraph',
      text: 'That matters when you are following instructions written by somebody else. Half the advice on the internet is about a version you are not running.',
    },
    { type: 'heading', text: 'When it is not enough' },
    {
      type: 'paragraph',
      text: '`--help` is a reminder, not an explanation. It assumes you already know roughly what the command is for.',
    },
    {
      type: 'paragraph',
      text: 'The full story is the manual: every option, every unusual case, and examples. That is the next lesson.',
    },
  ],
  commands: [{ command: '<command> --help', description: 'Ask a command to describe itself' }],
  drills: [
    {
      id: 'help-on-mkdir',
      prompt: 'Ask `mkdir` to describe itself.',
      answer: 'mkdir --help',
      accept: ['^mkdir --help$'],
      reject: ['mkdir -help', 'mkdir -h', 'help mkdir', 'man mkdir', 'mkdir --Help'],
      hint: 'The command, then two dashes and the word.',
      explain:
        'One dash and a word is a different thing entirely, and most commands will reject it. Word options take two.',
    },
    {
      id: 'help-on-head',
      prompt: 'Find out how to use `head` without leaving the terminal.',
      answer: 'head --help',
      accept: ['^head --help$'],
      reject: ['head -h', 'head', 'man head', 'help head', 'head --usage'],
      hint: 'The same question you asked `mkdir`.',
      explain:
        'The answer names the option `-n` and shows where it goes. That is usually all you needed.',
    },
    {
      id: 'help-on-wc',
      prompt: 'Ask `wc` what options it takes.',
      answer: 'wc --help',
      accept: ['^wc --help$'],
      reject: ['wc -h', 'wc --options', 'man wc', 'wc'],
      hint: 'Two dashes, then the word.',
      explain:
        'You met `-l` in Chapter 4. The usage line shows that `-w` and `-c` exist as well, which nobody had to tell you.',
    },
  ],
  lab: {
    brief:
      'Ask three commands about themselves — including one this course has never mentioned. Nothing here changes a file.',
    objectives: [
      {
        id: 'asked-mkdir',
        text: 'Ask `mkdir` to describe itself',
        check: ({ line, output }) =>
          commandMatches(line, /^mkdir --help$/) && outputContains(output, 'Usage: mkdir'),
      },
      {
        id: 'asked-wc',
        text: 'Ask `wc` what options it takes',
        check: ({ line, output }) =>
          commandMatches(line, /^wc --help$/) && outputContains(output, 'Usage: wc'),
      },
      {
        // A command they have never been taught. Finding out what it does
        // without being told is the whole skill this chapter is about.
        id: 'asked-something-new',
        text: 'Ask `sort` what it does — a command this course has not taught you',
        check: ({ line, output }) =>
          commandMatches(line, /^sort --help$/) && outputContains(output, 'Usage: sort'),
      },
      {
        id: 'proved-h-is-different',
        text: 'Run `ls -h` and notice it is not help at all',
        check: ({ line }) => commandMatches(line, /^ls -h$/),
      },
    ],
    solution: ['mkdir --help', 'wc --help', 'sort --help', 'ls -h'],
  },
  quiz: [
    {
      id: 'two-dashes',
      question: 'Why is it `--help` and not `-help`?',
      options: [
        'Options spelled as a word take two dashes; single letters take one',
        'Two dashes mean the command is safe to run',
        'One dash is for old commands and two is for new ones',
        'There is no difference — both work',
      ],
      answer: 0,
      explain:
        'One dash and several letters is read as several single-letter options, which is a different request entirely.',
    },
    {
      id: 'h-is-not-help',
      question: 'What does `-h` do when you run `ls -h`?',
      options: [
        'The same as `--help`',
        'Nothing, because `ls` has no `-h`',
        'Prints sizes in a form that is easier to read',
        'Hides files that start with a dot',
      ],
      answer: 2,
      explain:
        'It is short for "human readable". Assuming `-h` means help is a good way to run something you did not intend.',
    },
    {
      id: 'help-first',
      question:
        'You have forgotten which option makes `head` print twenty lines. What is quickest?',
      options: [
        'Search the internet',
        'Try options at random until one works',
        'Ask somebody who knows',
        'Run `head --help` and read the usage line',
      ],
      answer: 3,
      explain:
        'It needs no network, it takes a second, and it describes the exact version of the command on this machine.',
    },
  ],
  recap: {
    points: [
      '`<command> --help` makes almost any command describe itself.',
      'It prints how to use it, what it does, and where to read more.',
      'Word options take **two** dashes. Single letters take one.',
      '`-h` is not help. On `ls` it means human-readable sizes.',
      'It works on commands nobody has taught you, which is the point.',
    ],
    homework:
      'On your own machine, run `--help` on three commands you have never used: `du`, `df` and `uptime`. Read only the first two lines of each, and see how much you can work out.',
  },
});
