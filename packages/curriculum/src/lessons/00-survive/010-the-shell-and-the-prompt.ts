import { commandMatches, outputContains } from '../../checks';
import type { Lesson } from '../../types';

export const lesson: Lesson = {
  id: '00-010',
  slug: 'the-shell-and-the-prompt',
  phase: 0,
  title: 'The shell and the prompt',
  tagline: 'Before anything else: what is that blinking line actually asking you?',
  estimatedMinutes: 8,
  prerequisites: [],
  outcomes: [
    'Read every part of your shell prompt and say what it means',
    'Run your first three commands',
    'Explain the difference between the terminal, the shell, and Linux itself',
  ],
  body: [
    {
      type: 'paragraph',
      text: 'When you open a terminal on Linux Mint, you are looking at three separate things stacked on top of each other, and confusing them is the first thing that makes people feel lost.',
    },
    {
      type: 'list',
      items: [
        'The **terminal** is just a window. It draws text and takes your keystrokes. That is all it does.',
        'The **shell** is the program running inside that window. On Mint it is `bash`. It reads what you type, works out what you meant, and runs it.',
        'The **kernel** is Linux itself. It talks to the hardware. You will almost never address it directly.',
      ],
    },
    {
      type: 'paragraph',
      text: 'So when someone says "run this in Linux", they mean: type it into the shell, in the terminal. The thing you are learning in this course is the shell.',
    },
    { type: 'heading', text: 'Reading the prompt' },
    {
      type: 'paragraph',
      text: 'Before the cursor, bash prints a prompt. It is not decoration — it is a four-part status line telling you who and where you are.',
    },
    {
      type: 'terminal',
      caption: 'A default Mint prompt',
      lines: ['ash@mint-lab:~$ '],
    },
    {
      type: 'table',
      headers: ['Part', 'Meaning'],
      rows: [
        ['`ash`', 'The user you are currently acting as'],
        ['`mint-lab`', 'The machine you are on — which matters the moment you use SSH'],
        ['`~`', 'Where you are. `~` is shorthand for your home directory'],
        ['`$`', 'You are an ordinary user. A `#` here would mean you are root'],
      ],
    },
    {
      type: 'warning',
      text: 'That last one is worth burning in. If your prompt ends in `#`, every command you type runs with full power over the machine, and nothing will ask you to confirm.',
    },
    { type: 'heading', text: 'Getting unstuck' },
    {
      type: 'paragraph',
      text: 'You will get stuck in the first ten minutes. Everyone does. Three keys get you out of nearly everything:',
    },
    {
      type: 'table',
      headers: ['Keys', 'What it does'],
      rows: [
        ['`Ctrl-C`', 'Cancel whatever is running and give me my prompt back'],
        ['`q`', 'Quit a full-screen viewer such as `man` or `less`'],
        ['`Ctrl-D`', 'End of input — closes the shell if typed at an empty prompt'],
      ],
    },
    {
      type: 'note',
      text: 'Nothing you type in the sandbox below can break anything. That is the entire point of it. Try the wrong thing on purpose.',
    },
  ],
  commands: [
    { command: 'whoami', description: 'Print the username you are currently acting as' },
    { command: 'hostname', description: 'Print the name of this machine' },
    { command: 'pwd', description: 'Print the working directory — where you are right now' },
    { command: 'clear', description: 'Wipe the screen. Cosmetic only; nothing is lost' },
  ],
  drills: [
    {
      id: 'print-username',
      prompt: 'Print the name of the user you are currently acting as.',
      answer: 'whoami',
      accept: ['^whoami$'],
      reject: ['who', 'id', 'echo $USER', 'username'],
      hint: 'One word. It is a question, spelled the way you would say it out loud.',
      explain:
        '`whoami` answers exactly one question. It matters more than it looks: after `sudo`, or on a machine you have SSHed into, the answer is often not what you assumed.',
    },
    {
      id: 'print-hostname',
      prompt: 'Print the name of the machine you are on.',
      answer: 'hostname',
      accept: ['^hostname$'],
      reject: ['host', 'uname', 'whoami', 'echo $HOSTNAME'],
      explain:
        '`hostname` reads `/etc/hostname`. Once you manage more than one machine, checking this before running something destructive becomes a reflex.',
    },
    {
      id: 'print-working-directory',
      prompt: 'Print the full path of the directory you are currently in.',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls', 'cd', 'dir', 'path'],
      hint: 'Three letters, standing for "print working directory".',
      explain:
        '`pwd` prints an absolute path — one that starts at `/` and is true no matter where you are. The `~` in your prompt is a shortened display of the same thing.',
    },
  ],
  terminal: {
    brief:
      'A sandbox running a simulated Linux Mint machine. Nothing here is real, and nothing you do can break it. Work out who you are and where you are.',
    objectives: [
      {
        id: 'find-out-who-you-are',
        text: 'Find out which user you are acting as',
        check: ({ line, output }) =>
          commandMatches(line, /^whoami$/) && outputContains(output, 'ash'),
      },
      {
        id: 'find-out-where-you-are',
        text: 'Find out the full path of where you are',
        check: ({ output }) => outputContains(output, '/home/ash'),
      },
      {
        id: 'find-out-which-machine',
        text: 'Find out the name of the machine',
        check: ({ output }) => outputContains(output, 'mint-lab'),
      },
    ],
    solution: ['whoami', 'pwd', 'hostname'],
  },
  quiz: [
    {
      id: 'prompt-hash',
      question: 'Your prompt ends in `#` instead of `$`. What does that tell you?',
      options: [
        'You are running as root, and commands will not ask for confirmation',
        'The shell is busy and cannot accept input',
        'You are in a different directory than usual',
        'The previous command failed',
      ],
      answer: 0,
      explain:
        '`#` means root. There is no undo and no confirmation prompt, so read commands twice before pressing Enter.',
    },
    {
      id: 'terminal-vs-shell',
      question: 'What is the difference between the terminal and the shell?',
      options: [
        'The terminal is the window; the shell is the program inside it that runs your commands',
        'They are two names for the same thing',
        'The terminal runs commands; the shell draws the text',
        'The shell is part of the Linux kernel',
      ],
      answer: 0,
      explain:
        'The terminal only draws text and collects keystrokes. `bash` is the shell doing the actual work — which is why you can swap either one without touching the other.',
    },
    {
      id: 'escape-key',
      question: 'A command is running and will not stop. What do you press?',
      options: ['`Ctrl-C`', '`Ctrl-D`', '`q`', '`Ctrl-Z` then close the window'],
      answer: 0,
      explain:
        '`Ctrl-C` sends an interrupt signal. `Ctrl-D` means end of input, and `q` only quits full-screen viewers like `man`.',
    },
  ],
  realMachineLab:
    'Open a terminal on your own Mint laptop — `Ctrl-Alt-T`. Run `whoami`, `hostname` and `pwd`, and check the answers match what your prompt already told you. Then run `clear` so you know what it does before you need it.',
  seo: {
    description:
      'Learn what the Linux terminal prompt means, the difference between terminal and shell, and your first three commands: whoami, hostname and pwd.',
    keywords: [
      'linux terminal',
      'bash prompt',
      'whoami command',
      'pwd command',
      'linux for beginners',
    ],
  },
};
