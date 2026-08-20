import { defineLesson } from '../../../authoring';
import { cwdIs, errorContains, outputContains } from '../../../checks';

/**
 * The one directory that belongs to the learner.
 *
 * Chapter 2 showed dotfiles exist; this explains what they are for and why
 * editing them is safe. That matters because `.bashrc` is the first file most
 * beginners are told to change, usually with no idea what it does.
 *
 * `/root` earns a mention here because the permission error it produces is the
 * clearest possible demonstration that home directories are private.
 */
export default defineLesson({
  slug: 'your-home-directory',
  title: 'Your home directory',
  summary:
    'One directory on the machine belongs to you. Learn what is in it, what the dotfiles do, and why you cannot read anyone else’s.',
  minutes: 7,
  objectives: [
    'Say which parts of the machine you can change without permission',
    'Explain what a dotfile is for',
    'Show that other users’ home directories are private',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Almost everything outside `/home` needs administrator rights to change. Your home directory is the exception. It is yours.',
    },
    {
      type: 'paragraph',
      text: 'For a user called `ash` it is `/home/ash`, and `~` is the short way to write it.',
    },
    { type: 'heading', text: 'What is in it' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -a ~',
        '.  ..  .bash_history  .bashrc  lab  notes  .profile  report.txt',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two kinds of thing. The visible ones are your own files and directories. The ones starting with a dot are settings.',
    },
    { type: 'heading', text: 'Dotfiles are settings' },
    {
      type: 'paragraph',
      text: 'A **dotfile** is a configuration file for one program, kept in your home directory so it applies to you and nobody else.',
    },
    {
      type: 'table',
      headers: ['File', 'What it configures'],
      rows: [
        ['`.bashrc`', 'Your shell — shortcuts, colours, settings'],
        ['`.profile`', 'Things applied once, when you log in'],
        ['`.bash_history`', 'The commands you have typed before'],
      ],
    },
    {
      type: 'paragraph',
      text: 'They are hidden so that `ls` stays readable. A home directory with twenty programs installed can hold dozens of them.',
    },
    {
      type: 'note',
      text: 'Nothing in a dotfile is required. Delete `.bashrc` and your shell still starts, with plainer settings. That is why editing one is a safe thing to learn on.',
    },
    { type: 'heading', text: 'Home directories are private' },
    {
      type: 'paragraph',
      text: 'Each user gets one directory under `/home`, and cannot read the others. The administrator has one too, at `/root`.',
    },
    {
      type: 'terminal',
      caption: 'Trying to look inside the administrator’s home',
      lines: ['ash@linux-box:~$ ls /root', 'ls: /root: Permission denied', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: '"Permission denied" means the file is there and you are not allowed to see it. That is different from "No such file or directory", which means it is not there at all.',
    },
    {
      type: 'warning',
      text: 'Read those two messages carefully. Confusing them sends you looking for a missing file that was never missing.',
    },
    { type: 'heading', text: 'Why `/root` is separate' },
    {
      type: 'paragraph',
      text: "The administrator's home sits at `/root`, not `/home/root`. `/home` is often on a different disk, and the administrator has to be able to log in even when that disk is unavailable.",
    },
  ],
  commands: [
    { command: 'ls -a ~', description: 'List your home directory, dotfiles included' },
    { command: 'cat ~/.bashrc', description: 'Read your shell settings' },
  ],
  drills: [
    {
      id: 'list-home-hidden',
      prompt: 'List your home directory including its settings files, using the home shortcut.',
      answer: 'ls -a ~',
      accept: ['^ls -a ~$'],
      reject: ['ls -a', 'ls ~', 'ls -a /home', 'ls -A ~'],
      hint: 'The listing command, the "all" option, then the shortcut for home.',
      explain:
        'Using `~` rather than `ls -a` alone means this works from anywhere, not only when you are already home.',
    },
    {
      id: 'read-bashrc',
      prompt: 'Read your shell settings file.',
      answer: 'cat ~/.bashrc',
      accept: ['^cat ~/\\.bashrc$'],
      reject: ['cat .bashrc', 'cat ~/bashrc', 'ls ~/.bashrc', 'cat ~/.profile'],
      hint: 'The reading command, then the hidden shell settings file inside home.',
      explain:
        'Reading it before changing it is the habit worth having. You will edit this file in Chapter 12.',
    },
  ],
  lab: {
    brief:
      'Look at what belongs to you, then try to look at what does not. The refusal is the point of the second half.',
    objectives: [
      {
        id: 'saw-dotfiles',
        text: 'List your home directory with its dotfiles showing',
        check: ({ output, line }) =>
          /(^|\s)ls\b/.test(line) &&
          outputContains(output, '.bashrc') &&
          outputContains(output, '.profile'),
      },
      {
        id: 'read-a-dotfile',
        text: 'Read the contents of `.bashrc`',
        check: ({ output }) => outputContains(output, 'alias'),
      },
      {
        id: 'denied-at-root',
        text: 'Try to list `/root`, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'back-in-own-space',
        text: 'Move into your `notes` directory',
        check: ({ shell }) => cwdIs(shell, '/home/ash/notes'),
      },
    ],
    // `ls /root` is refused on purpose: the error is the lesson.
    solution: ['ls -a ~', 'cat ~/.bashrc', 'ls /root', 'cd ~/notes'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'what-is-a-dotfile',
      question: 'What is a dotfile in your home directory?',
      options: [
        'A file that has been deleted but not yet removed',
        'A backup the system makes automatically',
        'A settings file for one program, applying to you alone',
        'A file that only the administrator can read',
      ],
      answer: 2,
      explain:
        'They are hidden to keep `ls` readable, not to protect them. Your own dotfiles are yours to edit.',
    },
    {
      id: 'denied-versus-missing',
      question: 'You run `ls /root` and see "Permission denied". What does that tell you?',
      options: [
        'The directory exists, and you are not allowed to look inside it',
        'The directory does not exist',
        'The directory is empty',
        'You typed the path wrongly',
      ],
      answer: 0,
      explain:
        '"No such file or directory" is the message for something that is not there. This one means it is there and shut.',
    },
    {
      id: 'safe-to-edit',
      question: 'Why is `.bashrc` a safe file for a beginner to experiment with?',
      options: [
        'The system keeps a backup of it automatically',
        'It cannot be deleted',
        'Only the administrator can break it',
        'It only affects your own shell, and the shell still works without it',
      ],
      answer: 3,
      explain:
        'Nothing outside your session depends on it. A broken `.bashrc` affects you and nobody else.',
    },
  ],
  recap: {
    points: [
      'Your home directory belongs to you. Almost everything else needs administrator rights.',
      'A **dotfile** is a settings file for one program, hidden to keep `ls` readable.',
      '`.bashrc` configures your shell. Nothing breaks if it is missing.',
      'Other users’ home directories are private, and the administrator’s is `/root`.',
      '"Permission denied" means it exists and is shut. "No such file" means it is not there.',
    ],
    homework:
      'On your own machine, run `ls -a ~` and count your dotfiles. Pick one you recognise and read it with `cat`. Then run `ls /root` and confirm you are refused.',
  },
});
