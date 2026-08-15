import { commandMatches, errorContains } from '../../../checks';
import { defineLesson } from '../../../authoring';

/**
 * First contact with a prompt.
 *
 * One command, `date`, chosen because it always produces output, cannot fail,
 * and changes nothing. The learner needs to see the machine answer them before
 * anything else is asked of them.
 */
export default defineLesson({
  slug: 'opening-the-terminal',
  title: 'Opening the terminal',
  summary:
    'Open a terminal window on Linux and run your very first command. Learn the difference between a terminal and a shell.',
  minutes: 6,
  objectives: [
    'Open a terminal window on Linux',
    'Run a command and read its answer',
    'Explain the difference between a terminal and a shell',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A **terminal** is a window where you type commands. On most Linux desktops you can open one in two ways.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Press `Ctrl` and `Alt` and `T` together.',
        'Or open the menu, type "terminal", and click Terminal.',
      ],
    },
    {
      type: 'paragraph',
      text: 'A black window opens with some text in it and a blinking cursor. That is the terminal.',
    },
    { type: 'heading', text: 'Two things, not one' },
    {
      type: 'paragraph',
      text: 'People say "the terminal" for the whole thing. It is really two programs stacked together, and telling them apart makes later lessons easier.',
    },
    {
      type: 'table',
      headers: ['Name', 'What it does'],
      rows: [
        ['**Terminal**', 'The window. It shows text and collects what you type. That is all.'],
        [
          '**Shell**',
          'The program inside the window. It reads your command, works out what you meant, and runs it.',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: 'The most common shell is called `bash`. When this course says "type a command", it means: type it into the shell, inside the terminal window.',
    },
    { type: 'heading', text: 'Running your first command' },
    {
      type: 'paragraph',
      text: 'A **command** is a word you type that tells the shell to do something. You type it, then press `Enter`.',
    },
    {
      type: 'paragraph',
      text: 'Try `date`. It asks the machine what the time is.',
    },
    {
      type: 'terminal',
      caption: 'Typing date and pressing Enter',
      lines: ['ash@linux-box:~$ date', 'Tue 12 Aug 2025 11:04:23 UTC', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'Three things happened. You typed a command. The shell ran it and printed an answer. Then it gave you a fresh line, ready for the next command.',
    },
    {
      type: 'note',
      text: 'The shell waits for `Enter` before it does anything. Until you press it you can fix your typing freely.',
    },
    { type: 'heading', text: 'Spelling matters' },
    {
      type: 'paragraph',
      text: 'The shell does not guess. `date` works. `Date` does not, because Linux treats capital letters as different letters.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ Date', 'bash: Date: command not found', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: '"command not found" means the shell has no command by that name. It is the most common message you will see this week. It is harmless.',
    },
  ],
  commands: [
    { command: 'date', description: 'Print the current date and time' },
    { command: 'clear', description: 'Empty the screen. Nothing is deleted' },
  ],
  drills: [
    {
      id: 'run-date',
      prompt: 'Ask the machine for the current date and time.',
      answer: 'date',
      accept: ['^date$'],
      reject: ['time', 'Date', 'now', 'clock'],
      hint: 'One word. It is the thing you are asking for.',
      explain:
        '`date` prints the time the machine believes it is. On a server in another country, that is often not your local time.',
    },
    {
      id: 'clear-screen',
      prompt: 'Empty the terminal screen.',
      answer: 'clear',
      accept: ['^clear$'],
      reject: ['cls', 'clean', 'reset', 'empty'],
      hint: 'One word, meaning to make something empty.',
      explain:
        '`clear` only scrolls the old text out of view. Nothing is deleted, and you can scroll back up to find it.',
    },
  ],
  lab: {
    brief:
      'Beside this lesson is a practice terminal. It behaves like a real Linux machine, but it is a simulation. Nothing you type there can break anything. Run a command and see the machine answer.',
    objectives: [
      {
        id: 'ran-date',
        text: 'Ask the machine for the date',
        check: ({ line }) => commandMatches(line, /^date$/),
      },
      {
        id: 'saw-command-not-found',
        text: 'Type a word that is not a command, and read the error it gives you',
        check: ({ errorOutput }) => errorContains(errorOutput, 'command not found'),
      },
      {
        id: 'cleared-screen',
        text: 'Clear the screen',
        check: ({ line }) => commandMatches(line, /^clear$/),
      },
    ],
    // `banana` is meant to fail. Meeting an error on purpose, in a place where
    // it cannot matter, is the point of the objective.
    solution: ['date', 'banana', 'clear'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'terminal-vs-shell',
      question: 'What is the difference between the terminal and the shell?',
      options: [
        'They are two words for the same thing',
        'The terminal is the window. The shell is the program inside it that runs your commands',
        'The terminal runs your commands. The shell draws the text',
        'The shell is part of the Linux kernel',
      ],
      answer: 1,
      explain:
        'The terminal only shows text and collects keystrokes. `bash`, the shell, does the actual work.',
    },
    {
      id: 'enter-key',
      question: 'You have typed a command but not pressed Enter yet. What has happened so far?',
      options: [
        'The command has already run',
        'The command runs one letter at a time as you type',
        'Nothing. The shell waits for Enter before it runs anything',
        'The shell has saved the command but will not run it until you restart',
      ],
      answer: 2,
      explain:
        'Nothing runs until you press `Enter`. That is why you can always fix a typo before committing to it.',
    },
    {
      id: 'command-not-found',
      question: 'The terminal prints "command not found". What does that mean?',
      options: [
        'Your internet connection has dropped',
        'The command ran but produced no output',
        'You do not have permission to run that command',
        'The shell has no command with that name, often because of a typo',
      ],
      answer: 3,
      explain:
        'It means the name was not recognised. Check your spelling, and remember that capital letters count.',
    },
  ],
  recap: {
    points: [
      'Open a terminal on most Linux desktops with `Ctrl` + `Alt` + `T`.',
      'The **terminal** is the window. The **shell** is the program inside it, usually `bash`.',
      'Type a command, then press `Enter`. Nothing runs before that.',
      'Capital letters matter. `date` is not the same as `Date`.',
      '"command not found" means a name was not recognised. It is harmless.',
    ],
    homework:
      'On your own machine, press `Ctrl` + `Alt` + `T` to open a terminal. Run `date`. Then type `Date` with a capital D and read the error. Finish with `clear` so you know what an empty screen looks like.',
  },
});
