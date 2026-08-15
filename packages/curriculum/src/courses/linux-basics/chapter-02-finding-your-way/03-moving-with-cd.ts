import { defineLesson } from '../../../authoring';
import { commandMatches, cwdIs, errorContains } from '../../../checks';

/**
 * The first command that changes something, even if only where you stand.
 *
 * Two failures are taught on purpose: a directory that does not exist, and a
 * path that is a file. Both produce clear messages, and meeting them here — in
 * a place where nothing is at stake — is cheaper than meeting them later.
 */
export default defineLesson({
  slug: 'moving-with-cd',
  title: 'Moving with cd',
  summary:
    'Move from one directory to another, confirm where you landed, and get back home from anywhere with a single word.',
  minutes: 7,
  objectives: [
    'Move into any directory by giving its path',
    'Confirm where you are after moving',
    'Return to your home directory from anywhere',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You are always standing in one directory. It is called your **working directory**. `cd` changes it.',
    },
    {
      type: 'paragraph',
      text: 'The name is short for "change directory". Give it a path, and that is where you go.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd /etc',
        'ash@linux-box:/etc$ pwd',
        '/etc',
        'ash@linux-box:/etc$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two things changed. The prompt now shows `/etc` instead of `~`, and `pwd` agrees. The prompt is telling you where you are, for free, after every command.',
    },
    {
      type: 'note',
      text: '`cd` prints nothing when it works. On Linux, silence usually means success. Commands speak up when something goes wrong.',
    },
    { type: 'heading', text: 'Getting home' },
    {
      type: 'paragraph',
      text: 'Your **home directory** is the one place on the machine that belongs to you. For a user called `ash` it is `/home/ash`.',
    },
    {
      type: 'paragraph',
      text: 'Typing `cd` with nothing after it takes you there, from anywhere, however lost you are.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:/etc$ cd', 'ash@linux-box:~$ pwd', '/home/ash', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'This is worth remembering now. It is the fastest way out of anywhere confusing.',
    },
    { type: 'heading', text: 'When it does not work' },
    {
      type: 'paragraph',
      text: 'Two mistakes are common, and both say exactly what is wrong.',
    },
    {
      type: 'terminal',
      caption: 'A directory that is not there',
      lines: [
        'ash@linux-box:~$ cd /hom',
        'bash: cd: /hom: No such file or directory',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Usually a typo. Check the spelling, and remember that capital letters count.',
    },
    {
      type: 'terminal',
      caption: 'A path that is a file, not a directory',
      lines: [
        'ash@linux-box:~$ cd report.txt',
        'bash: cd: report.txt: Not a directory',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You cannot stand inside a file. Use `ls -F` first if you are not sure which is which.',
    },
    {
      type: 'paragraph',
      text: 'Neither error changes anything. You stay where you were, and you can try again.',
    },
  ],
  commands: [
    { command: 'cd <path>', description: 'Move into the directory at that path' },
    { command: 'cd', description: 'Go straight to your home directory' },
    { command: 'pwd', description: 'Print the directory you are standing in' },
  ],
  drills: [
    {
      id: 'move-to-etc',
      prompt: 'Move into the `/etc` directory.',
      answer: 'cd /etc',
      accept: ['^cd /etc$'],
      reject: ['cd etc', 'ls /etc', 'cd', 'cd /etc/', 'move /etc'],
      hint: 'Two letters, then the full path starting from the top.',
      explain:
        '`/etc` holds the configuration for the whole machine. You will spend real time here in later chapters.',
    },
    {
      id: 'confirm-location',
      prompt: 'Print the full path of where you are now.',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls', 'cd', 'where', 'path', 'echo $PWD'],
      hint: 'You met this in Chapter 1. Three letters.',
      explain:
        'The prompt shortens your home directory to `~`. `pwd` never shortens anything, so it is the one to trust.',
    },
    {
      id: 'go-home',
      prompt: 'Return to your home directory, without typing any path.',
      answer: 'cd',
      accept: ['^cd$'],
      reject: ['cd ~', 'cd /home/ash', 'home', 'cd ..', 'cd -'],
      hint: 'The command on its own, with nothing after it.',
      explain:
        '`cd` with no argument always goes home. It works on any machine and for any user, which makes it the safest escape there is.',
    },
  ],
  lab: {
    brief:
      'Move around the tree and confirm each landing. Watch the prompt change as you go — it is telling you where you are.',
    objectives: [
      {
        id: 'reached-etc',
        text: 'Move into `/etc`',
        check: ({ shell }) => cwdIs(shell, '/etc'),
      },
      {
        id: 'reached-tmp',
        text: 'Move into `/tmp`',
        check: ({ shell }) => cwdIs(shell, '/tmp'),
      },
      {
        id: 'saw-a-bad-path',
        text: 'Try to move somewhere that does not exist, and read the error',
        check: ({ errorOutput }) => errorContains(errorOutput, 'No such file or directory'),
      },
      {
        id: 'returned-home',
        text: 'Get back home by typing `cd` on its own',
        check: ({ line }) => commandMatches(line, /^cd$/),
      },
    ],
    // `cd /nowhere` is meant to fail: meeting the error on purpose is the goal.
    solution: ['cd /etc', 'cd /tmp', 'cd /nowhere', 'cd'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'cd-silence',
      question: 'You run `cd /etc` and nothing is printed. What happened?',
      options: [
        'The command is still running',
        'The directory was empty',
        'The command failed but did not say so',
        'It worked — `cd` prints nothing on success',
      ],
      answer: 3,
      explain:
        'Silence means success for most Linux commands. Check the prompt, or run `pwd`, if you want confirmation.',
    },
    {
      id: 'fastest-way-home',
      question: 'You are lost somewhere deep in the tree. What is the quickest way home?',
      options: [
        'Type `cd` with nothing after it',
        'Restart the terminal',
        'Run `cd ..` repeatedly until the prompt looks right',
        'Run `pwd` and retype the whole path',
      ],
      answer: 0,
      explain:
        '`cd` on its own goes home from anywhere. The others all work, but this one takes two keystrokes.',
    },
    {
      id: 'not-a-directory',
      question: 'You run `cd report.txt` and see "Not a directory". What does that mean?',
      options: [
        'The file is corrupted',
        'You do not have permission to read the file',
        '`report.txt` is a file, and you cannot stand inside a file',
        'The file is in a different directory',
      ],
      answer: 2,
      explain:
        '`cd` only moves into directories. `ls -F` marks directories with a slash, so you can check first.',
    },
  ],
  recap: {
    points: [
      '`cd <path>` moves you into that directory.',
      '`cd` with nothing after it goes to your **home directory**, from anywhere.',
      '`pwd` confirms where you landed, without shortening anything.',
      'When `cd` works it prints nothing. Silence means success.',
      '"No such file or directory" is usually a typo. "Not a directory" means you aimed at a file.',
    ],
    homework:
      'On your own machine, `cd` into three different directories, running `pwd` after each one. Then get back home with `cd` on its own and check the prompt shows `~` again.',
  },
});
