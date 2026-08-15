import { defineLesson } from '../../../authoring';
import { isDirectoryAt, outputContains } from '../../../checks';

/**
 * Everything about names, in the lesson right after they start choosing them.
 *
 * The space trap has to be met here rather than discovered: `mkdir my notes`
 * silently makes two directories, and a beginner who does that on day one has
 * no way to work out what happened.
 *
 * The second half is the deeper idea — a name is a label, not a fact. `file`
 * is the command that answers what something actually is, and `/usr/bin/ls`
 * is the demonstration: no extension, and a program.
 */
export default defineLesson({
  slug: 'naming-things',
  title: 'Naming things',
  summary:
    'The rules for naming files and directories, and the reason a name never tells you what is really inside.',
  minutes: 8,
  objectives: [
    'Say what a space does to a name, and how to keep one',
    'Explain why `Notes` and `notes` can both exist',
    'Find out what a file really is, whatever it is called',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You are choosing names now, so the rules matter. There are only a few, and one of them catches everybody once.',
    },
    { type: 'heading', text: 'A space splits a name in two' },
    {
      type: 'paragraph',
      text: 'The shell splits your line on spaces. That is how it tells a command from its options and targets, and it does not stop doing it because you meant otherwise.',
    },
    {
      type: 'terminal',
      caption: 'One name, or two?',
      lines: [
        'ash@linux-box:~/practice$ mkdir my notes',
        'ash@linux-box:~/practice$ ls',
        'my  notes',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two directories, not one. Nothing went wrong as far as the shell is concerned: it was given two names and it made two directories.',
    },
    {
      type: 'paragraph',
      text: 'Quotes hold a name together, exactly as they did for `cd` in Chapter 2.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir "my notes"',
        'ash@linux-box:~/practice$ ls',
        'my  my notes  notes',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'warning',
      text: 'Names with spaces are legal and painful. Every command that touches one needs quotes, and forgetting once is enough. Use a dash or an underscore instead: `my-notes` or `my_notes`.',
    },
    { type: 'heading', text: 'Capital letters are different letters' },
    {
      type: 'paragraph',
      text: 'You met this with commands in Chapter 1. It is true of names as well: `Notes`, `notes` and `NOTES` are three different directories, and a machine can hold all three at once.',
    },
    {
      type: 'note',
      text: 'This is one of the sharpest differences from Windows, where those three are the same name. It is also why a file that "went missing" is often sitting there under a capital letter.',
    },
    { type: 'heading', text: 'A dot at the front hides it' },
    {
      type: 'paragraph',
      text: 'Chapter 2 taught you that a name beginning with a dot is hidden from `ls`. That rule works on names you choose too. Call something `.secret` and you will need `ls -a` to see it.',
    },
    {
      type: 'paragraph',
      text: 'Nothing is protected by this. It is tidiness, not security.',
    },
    { type: 'heading', text: 'The ending is a habit, not a rule' },
    {
      type: 'paragraph',
      text: 'On Windows, `.txt` at the end of a name decides which program opens the file. On Linux it decides nothing at all. It is a note to the human reading the list.',
    },
    {
      type: 'paragraph',
      text: 'You could rename `report.txt` to `report.mp3` and every command would treat it exactly as before, because nothing about the file has changed.',
    },
    {
      type: 'paragraph',
      text: 'So when the name is not enough, ask. `file` looks at what is inside and tells you what it found.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ file report.txt',
        'report.txt: ASCII text',
        'ash@linux-box:~$ file notes',
        'notes: directory',
        'ash@linux-box:~$ file lab/backup.sh',
        'lab/backup.sh: Bourne-Again shell script, ASCII text executable',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Now try it on a command. `ls` has no ending at all, and Chapter 3 told you it is a file in `/usr/bin`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ file /usr/bin/ls',
        '/usr/bin/ls: ELF 64-bit LSB pie executable, x86-64, dynamically linked',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A program, with no extension, sitting in a directory you have already visited. "ELF" is the shape a Linux program is built in.',
    },
    {
      type: 'warning',
      text: 'Do not run `cat` on a program. On a real machine it fills the screen with unreadable characters and can leave the terminal unable to draw text properly. If it happens, type `reset` and press Enter.',
    },
  ],
  commands: [
    { command: 'file <name>', description: 'Say what something actually is' },
    { command: 'mkdir "<a name>"', description: 'Keep a name with a space in it together' },
  ],
  drills: [
    {
      id: 'name-with-space',
      prompt: 'Make one directory called `my notes`, keeping the space in the name.',
      answer: 'mkdir "my notes"',
      accept: ['^mkdir "my notes"$', "^mkdir 'my notes'$", '^mkdir my\\\\ notes$'],
      reject: ['mkdir my notes', 'mkdir my-notes', 'mkdir my_notes', 'mkdir mynotes'],
      hint: 'Wrap the whole name so the shell cannot split it.',
      explain:
        'It works, and you will regret it. Every later command has to quote it too, which is why `my-notes` is the kinder choice.',
    },
    {
      id: 'ask-what-it-is',
      prompt: 'Find out what `report.txt` in your home directory actually is.',
      answer: 'file report.txt',
      accept: ['^file report\\.txt$'],
      reject: ['cat report.txt', 'ls report.txt', 'what report.txt', 'file', 'stat report.txt'],
      hint: 'One word, and it is the same word as the thing you are asking about.',
      explain:
        '`file` reads the beginning of the contents to decide. That is why it is right even when the name is a lie.',
    },
    {
      id: 'identify-a-program',
      prompt: 'Ask what kind of thing the `ls` command in `/usr/bin` is.',
      answer: 'file /usr/bin/ls',
      accept: ['^file /usr/bin/ls$'],
      reject: ['file ls', 'which ls', 'type ls', 'cat /usr/bin/ls', 'file /bin'],
      hint: 'The asking command, then the full path you found in Chapter 3.',
      explain:
        'No extension, and still a program. The name never decided anything; the contents always did.',
    },
  ],
  lab: {
    brief:
      'Meet the space trap on purpose, in a directory where it cannot matter. Then ask the machine what a few things really are.',
    objectives: [
      {
        id: 'split-by-a-space',
        text: 'In `practice`, run `mkdir my notes` and see how many directories you get',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/my') &&
          isDirectoryAt(shell, '/home/ash/practice/notes'),
      },
      {
        id: 'kept-the-space',
        text: 'Now make a single directory whose name really is `my notes`',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/practice/my notes'),
      },
      {
        id: 'made-a-better-name',
        text: 'Make one called `my-notes` as well — the name you should have used',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/practice/my-notes'),
      },
      {
        id: 'hid-something',
        text: 'Make a file whose name begins with a dot, then show it with `ls -a`',
        check: ({ output }) => outputContains(output, '.hidden'),
      },
      {
        id: 'asked-what-it-is',
        text: 'Ask what the `ls` command in `/usr/bin` really is',
        check: ({ output }) => outputContains(output, 'ELF'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'mkdir my notes',
      'mkdir "my notes"',
      'mkdir my-notes',
      'touch .hidden',
      'ls -a',
      'file /usr/bin/ls',
    ],
  },
  quiz: [
    {
      id: 'space-splits',
      question:
        'You run `mkdir holiday photos` in an empty directory. What do you have afterwards?',
      options: [
        'One directory called `holiday photos`',
        'Two directories, `holiday` and `photos`',
        'An error, because the name has a space',
        'One directory called `holidayphotos`',
      ],
      answer: 1,
      explain:
        'The shell splits on spaces before `mkdir` ever sees the line. It was handed two names, so it made two directories.',
    },
    {
      id: 'extension-means-nothing',
      question: 'You rename a text file from `report.txt` to `report.mp3`. What changes?',
      options: [
        'Only the name — nothing about the file itself is different',
        'The file becomes unreadable until it is renamed back',
        'Linux converts the file to audio',
        'The file can no longer be opened by `cat`',
      ],
      answer: 0,
      explain:
        'The ending is a note to whoever reads the listing. Linux decides what a file is by looking inside it.',
    },
    {
      id: 'ask-the-machine',
      question:
        'Somebody hands you a file called `data` with no extension. How do you find out what it is?',
      options: [
        'Guess from the size in `ls -l`',
        'Rename it until something opens it',
        'Run `file data`, which looks at the contents',
        'You cannot — a file with no extension has no type',
      ],
      answer: 2,
      explain:
        'It reads the start of the file and reports what it recognises. It is the honest answer where the name is only a guess.',
    },
    {
      id: 'case-in-names',
      question: 'Can a single directory hold both `Notes` and `notes`?',
      options: [
        'No, they are the same name',
        'Only if one of them is hidden',
        'Only for the administrator',
        'Yes — capital letters are different letters, so they are two names',
      ],
      answer: 3,
      explain:
        'The same rule that makes `PWD` fail where `pwd` works. It catches everybody arriving from Windows.',
    },
  ],
  recap: {
    points: [
      'A space splits a name into two names. Quotes hold it together.',
      'Prefer `my-notes` or `my_notes` to a name with a space in it.',
      '`Notes` and `notes` are different names, on the same machine at the same time.',
      'A leading dot hides a name from `ls`. It protects nothing.',
      'The ending of a name decides nothing. `file` tells you what something really is.',
    ],
    homework:
      'On your own machine, run `file` on five things: a text file, a directory, a picture, a program in `/usr/bin`, and something with no extension. Then rename a text file to end in `.png` and run `file` on it again.',
  },
});
