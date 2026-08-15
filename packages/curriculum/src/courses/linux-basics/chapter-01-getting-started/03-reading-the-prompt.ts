import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The prompt is the first thing on screen and the last thing anyone explains.
 *
 * Reading it is a real skill: `$` versus `#` is the difference between a
 * mistake and a disaster, and it is visible before you type anything. Taught
 * here, in lesson three, so it is in place long before the learner meets
 * `sudo`.
 */
export default defineLesson({
  slug: 'reading-the-prompt',
  title: 'Reading the prompt',
  summary:
    'The prompt tells you who you are, which machine you are on, and where you are standing. Learn to read all four parts.',
  minutes: 7,
  objectives: [
    'Name the four parts of the prompt and say what each one means',
    'Tell the difference between a normal user and root by looking at the prompt',
    'Check who you are and which machine you are on',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Before the blinking cursor, the shell prints some text. That text is called the **prompt**. It is not decoration. It answers three questions before you ask them.',
    },
    {
      type: 'terminal',
      caption: 'A typical Linux prompt',
      lines: ['ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'That short line has four parts. Here is what each one means.',
    },
    {
      type: 'table',
      headers: ['Part', 'What it means'],
      rows: [
        ['`ash`', 'The user you are acting as right now'],
        ['`linux-box`', 'The name of the machine you are on'],
        ['`~`', 'Where you are. `~` is short for your home directory'],
        ['`$`', 'You are a normal user'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The `@` and the `:` are only separators. They keep the parts apart so you can read them.',
    },
    {
      type: 'note',
      text: 'A **directory** is the same thing Windows calls a folder: a container holding files and other directories. This course says directory, because that is the word the commands use.',
    },
    { type: 'heading', text: 'The last character is the important one' },
    {
      type: 'paragraph',
      text: 'The prompt ends in either `$` or `#`. This is the single most useful thing on your screen.',
    },
    {
      type: 'table',
      headers: ['Ending', 'Meaning'],
      rows: [
        ['`$`', 'You are a normal user. You can only damage your own files'],
        ['`#`', 'You are **root**. You can change or delete anything on the machine'],
      ],
    },
    {
      type: 'paragraph',
      text: '**Root** is the name of the administrator account on Linux. Root is allowed to do everything, and nothing will stop it or ask you to confirm.',
    },
    {
      type: 'warning',
      text: 'If your prompt ends in `#`, read every command twice before pressing Enter. There is no undo and no confirmation.',
    },
    { type: 'heading', text: 'Checking who and where you are' },
    {
      type: 'paragraph',
      text: 'The prompt can be changed, and on some machines it shows less. Two commands give you the same answers directly.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ whoami',
        'ash',
        'ash@linux-box:~$ hostname',
        'linux-box',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`whoami` is the question spelled the way you would say it. `hostname` prints the name of the machine.',
    },
    {
      type: 'note',
      text: 'These look pointless now, because you only have one machine and one user. Later you will connect to other machines, and running `whoami` before something destructive becomes a habit worth having.',
    },
  ],
  commands: [
    { command: 'whoami', description: 'Print the name of the user you are acting as' },
    { command: 'hostname', description: 'Print the name of this machine' },
  ],
  drills: [
    {
      id: 'print-username',
      prompt: 'Print the name of the user you are acting as.',
      answer: 'whoami',
      accept: ['^whoami$'],
      reject: ['who', 'id', 'echo $USER', 'username', 'whois'],
      hint: 'One word. It is a question, spelled the way you would say it out loud.',
      explain:
        '`whoami` answers one question only. After you switch users, or connect to another machine, the answer is often not what you assumed.',
    },
    {
      id: 'print-hostname',
      prompt: 'Print the name of the machine you are on.',
      answer: 'hostname',
      accept: ['^hostname$'],
      reject: ['host', 'uname', 'whoami', 'echo $HOSTNAME', 'machine'],
      hint: 'One word. The name of a machine is its "host name".',
      explain:
        '`hostname` prints the machine name. Checking it before a destructive command is how people avoid wrecking the wrong server.',
    },
  ],
  lab: {
    brief:
      'The practice terminal below shows a prompt just like the one in this lesson. Read it, then prove what it says using commands.',
    objectives: [
      {
        id: 'confirm-user',
        text: 'Confirm which user you are acting as',
        check: ({ line, output }) =>
          commandMatches(line, /^whoami$/) && outputContains(output, 'ash'),
      },
      {
        id: 'confirm-machine',
        text: 'Confirm the name of the machine',
        check: ({ line, output }) =>
          commandMatches(line, /^hostname$/) && outputContains(output, 'linux-box'),
      },
    ],
    solution: ['whoami', 'hostname'],
  },
  quiz: [
    {
      id: 'prompt-hash',
      question: 'Your prompt ends in `#` instead of `$`. What does that tell you?',
      options: [
        'You are root, and nothing will ask you to confirm a command',
        'The shell is busy and cannot take input',
        'You are in a different folder than usual',
        'The last command failed',
      ],
      answer: 0,
      explain:
        '`#` means root: full power over the machine, with no undo and no confirmation step.',
    },
    {
      id: 'tilde-meaning',
      question: 'In the prompt `ash@linux-box:~$`, what does the `~` mean?',
      options: [
        'The machine is running slowly',
        'You are in your home directory',
        'You are logged in over the network',
        'There are unsaved changes',
      ],
      answer: 1,
      explain:
        '`~` is shorthand for your home directory. It is the part of the prompt that changes as you move around.',
    },
    {
      id: 'which-part-is-machine',
      question: 'In the prompt `ash@linux-box:~$`, which part is the machine name?',
      options: ['`ash`', '`~`', '`linux-box`', '`$`'],
      answer: 2,
      explain:
        'The user comes before the `@`, and the machine comes after it. So `ash` is the user and `linux-box` is the machine.',
    },
  ],
  recap: {
    points: [
      'The **prompt** has four parts: user, machine, where you are, and your power level.',
      '`~` means you are in your home **directory** — the Linux word for a folder.',
      '`$` means a normal user. `#` means **root**, who can change anything.',
      '`whoami` prints your user name. `hostname` prints the machine name.',
      'Reading the prompt before you type is a habit worth building now.',
    ],
    homework:
      'On your own machine, look at your prompt and name all four parts out loud. Then run `whoami` and `hostname` and check that the answers match what the prompt already told you.',
  },
});
