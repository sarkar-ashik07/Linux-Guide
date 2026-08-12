import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The shape of a command: name, then options, then targets.
 *
 * Every command in the rest of the course follows this one pattern, so the
 * pattern is taught explicitly here rather than absorbed by osmosis over
 * twenty lessons. `echo` and `ls` are the examples because neither can do any
 * harm.
 */
export default defineLesson({
  slug: 'your-first-commands',
  title: 'Your first commands',
  summary:
    'Learn the shape every Linux command shares: the name, then its options, then what it acts on. Practise with four safe commands.',
  minutes: 8,
  objectives: [
    'Name the three parts of a command',
    'Add an option to a command to change what it does',
    'List the files in a folder and find out where you are',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every Linux command is built the same way. Once you see the pattern, an unfamiliar command stops looking like a secret code.',
    },
    {
      type: 'terminal',
      caption: 'The three parts',
      lines: [
        'ls -l /etc',
        '│  │   │',
        '│  │   └─ what to act on',
        '│  └───── an option',
        '└──────── the command name',
      ],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'The **command** is what you want to do. It always comes first.',
        'An **option** changes how the command behaves. Options start with a `-`.',
        'The **target** is what the command should act on. Many commands work fine without one.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Spaces separate the parts. That is why spacing matters and `ls-l` does not work.',
    },
    { type: 'heading', text: 'Where am I?' },
    {
      type: 'paragraph',
      text: 'On Linux you are always standing somewhere in the system. That place is called your **working folder**. `pwd` prints it.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ pwd', '/home/ash', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'So `~` in the prompt is really `/home/ash`. The prompt shows the short version. `pwd` shows the full one.',
    },
    { type: 'heading', text: 'What is here?' },
    {
      type: 'paragraph',
      text: '`ls` lists what is in your working folder. The name is short for "list".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls',
        'Desktop  Documents  Downloads  Music  notes.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Now add an option. `-l` stands for "long", and it shows one item per line with extra detail.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l',
        'drwxr-xr-x 2 ash ash 4096 Aug 10 09:14 Desktop',
        'drwxr-xr-x 2 ash ash 4096 Aug 10 09:14 Documents',
        '-rw-r--r-- 1 ash ash  220 Aug 11 18:02 notes.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: 'You do not need to understand those columns yet. A later chapter explains every one of them. For now, notice only that one option changed the whole output.',
    },
    { type: 'heading', text: 'Printing text' },
    {
      type: 'paragraph',
      text: '`echo` prints whatever you give it. It looks useless on its own, and it becomes one of the most used commands later.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ echo hello', 'hello', 'ash@linux-box:~$ '],
    },
  ],
  commands: [
    { command: 'pwd', description: 'Print the full path of the folder you are in' },
    { command: 'ls', description: 'List what is in the current folder' },
    { command: 'ls -l', description: 'List in long form, one item per line with detail' },
    { command: 'echo', description: 'Print the text you give it' },
  ],
  drills: [
    {
      id: 'print-working-directory',
      prompt: 'Print the full path of the folder you are standing in.',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls', 'cd', 'dir', 'path', 'where'],
      hint: 'Three letters. They stand for "print working directory".',
      explain:
        '`pwd` always prints a full path starting from `/`. That path is true no matter which folder you were in before.',
    },
    {
      id: 'list-files',
      prompt: 'List what is in the folder you are in.',
      answer: 'ls',
      accept: ['^ls$'],
      reject: ['list', 'dir', 'ls -l', 'show'],
      hint: 'Two letters, short for "list".',
      explain:
        '`ls` on its own gives the short view. It is the command you will type more than any other.',
    },
    {
      id: 'list-files-long',
      prompt: 'List the folder in long form, so each item is on its own line with extra detail.',
      answer: 'ls -l',
      accept: ['^ls -l$'],
      reject: ['ls', 'ls -a', 'ls long', 'ls --long', 'll'],
      hint: 'Same command as before, plus one option. The option is a dash and a letter.',
      explain:
        'The `-l` option means "long". Options nearly always start with a dash, and they go between the command and its target.',
    },
    {
      id: 'echo-text',
      prompt: 'Print the word `hello` on the screen.',
      answer: 'echo hello',
      accept: ['^echo hello$'],
      reject: ['echo', 'print hello', 'say hello', 'hello'],
      hint: 'One command, then the word you want printed.',
      explain:
        'Here `hello` is the target. `echo` becomes genuinely useful once you start saving output into files.',
    },
  ],
  lab: {
    brief:
      'Use the practice terminal to find out where you are and what is around you. Try each command with and without its option, and watch the output change.',
    objectives: [
      {
        id: 'found-location',
        text: 'Find the full path of the folder you are in',
        check: ({ line, output }) =>
          commandMatches(line, /^pwd$/) && outputContains(output, '/home/ash'),
      },
      {
        id: 'listed-folder',
        text: 'List what is in the folder',
        check: ({ line }) => commandMatches(line, /^ls$/),
      },
      {
        id: 'listed-long',
        text: 'List the same folder again in long form',
        check: ({ line }) => commandMatches(line, /^ls -l$/),
      },
      {
        id: 'printed-text',
        text: 'Print any text of your choice with echo',
        check: ({ line }) => commandMatches(line, /^echo .+$/),
      },
    ],
    solution: ['pwd', 'ls', 'ls -l', 'echo hello'],
  },
  quiz: [
    {
      id: 'command-shape',
      question: 'In `ls -l /etc`, which part is the option?',
      options: ['`ls`', '`/etc`', 'There is no option', '`-l`'],
      answer: 3,
      explain:
        'Options start with a dash and sit between the command name and its target. Here `ls` is the command and `/etc` is the target.',
    },
    {
      id: 'pwd-purpose',
      question: 'What does `pwd` tell you?',
      options: [
        'Your password',
        'A list of the files around you',
        'The full path of the folder you are currently in',
        'Which user you are',
      ],
      answer: 2,
      explain:
        '`pwd` stands for "print working directory". Your working directory is the folder you are standing in.',
    },
    {
      id: 'why-spaces',
      question: 'Why does `ls-l` not work when `ls -l` does?',
      options: [
        'Options must always come last',
        'Spaces separate the parts of a command, so without one it reads as a single unknown name',
        'Linux does not allow dashes in commands',
        'It does work, but only for root',
      ],
      answer: 1,
      explain:
        'The shell splits your line on spaces. With no space it looks for a command called `ls-l`, which does not exist.',
    },
  ],
  recap: {
    points: [
      'Every command is **name**, then **options**, then **targets**, separated by spaces.',
      'Options start with a dash, like `-l`.',
      '`pwd` prints the full path of where you are.',
      '`ls` lists what is around you. `ls -l` shows the same thing with more detail.',
      '`echo` prints the text you give it.',
    ],
    homework:
      'On your own machine, run `pwd` and check it matches the `~` in your prompt. Then run `ls`, and `ls -l`, and compare the two outputs side by side.',
  },
});
