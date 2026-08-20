import { defineLesson } from '../../../authoring';
import { cwdIs, fileContains, isDirectoryAt, isFileAt } from '../../../checks';

/**
 * `cp` comes first in the chapter, and that order is the whole argument.
 *
 * This is the chapter that can destroy work. The learner meets the one command
 * that makes a spare copy before they meet either of the two that can take the
 * original away, so that by the time `rm` arrives they already know what to do
 * five seconds beforehand.
 *
 * The overwrite is taught here rather than saved for the deleting lesson. `cp`
 * onto an existing file is the first quiet loss in the course after `>`, and it
 * is worth showing while the stakes are a file made ten seconds ago.
 */
export default defineLesson({
  slug: 'copying-a-file',
  title: 'Copying a file',
  summary:
    'Make a second copy of a file or a directory, and learn the one habit that makes the rest of this chapter safe.',
  minutes: 9,
  objectives: [
    'Copy a file to a new name, and into a directory',
    'Copy a whole directory and everything inside it',
    'See what a copy keeps from the original',
    'Know that copying can quietly destroy the file you copy onto',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You can make files and you can read them. Until now nothing you have typed could take anything away.',
    },
    {
      type: 'paragraph',
      text: 'That ends in this chapter. Before it does, you get the command that undoes the damage in advance.',
    },
    {
      type: 'paragraph',
      text: '`cp` copies. Its name is short for "copy". You give it two things: what to copy, and where to put it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ echo hello > notes.txt',
        'ash@linux-box:~/practice$ cp notes.txt notes.bak',
        'ash@linux-box:~/practice$ ls',
        'notes.bak  notes.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It printed nothing, which by now you read as success. There are two files, and the original is untouched.',
    },
    {
      type: 'note',
      text: 'The name `notes.bak` means nothing to Linux. It is a habit people share: `.bak` says "this is my spare copy" to the next human who looks.',
    },
    { type: 'heading', text: 'Two shapes, one command' },
    {
      type: 'paragraph',
      text: 'What you just did was the first shape. The second argument was a name that did not exist, so `cp` made a file with that name.',
    },
    {
      type: 'paragraph',
      text: 'If the second argument is a directory that already exists, `cp` puts the copy inside it and keeps the original name.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir backup',
        'ash@linux-box:~/practice$ cp notes.txt backup',
        'ash@linux-box:~/practice$ ls backup',
        'notes.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One command, two behaviours, and the difference is not in what you typed. It is in whether the destination is already a directory.',
    },
    {
      type: 'paragraph',
      text: 'That is worth saying again, because it is the root of most `cp` accidents. The command asks the machine what the destination is, and behaves accordingly.',
    },
    { type: 'heading', text: 'Copying onto a file that already exists' },
    {
      type: 'paragraph',
      text: 'Here is the part that costs people work. If the destination is a file that already exists, `cp` writes over it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo keep > a.txt',
        'ash@linux-box:~/practice$ echo lose > b.txt',
        'ash@linux-box:~/practice$ cp a.txt b.txt',
        'ash@linux-box:~/practice$ cat b.txt',
        'keep',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The word `lose` is gone. There was no warning and no question. This is the same silence you met with `>` in Chapter 4.',
    },
    {
      type: 'paragraph',
      text: 'The `-i` option changes that. The `i` stands for "interactive", which here means "ask me first".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ cp -i a.txt b.txt',
        "cp: overwrite 'b.txt'? ",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'This practice terminal runs one command and ends, so there is nowhere for you to type an answer. A real terminal with no answer available reads that as "no" and leaves the file alone, which is what happened here.',
    },
    {
      type: 'paragraph',
      text: 'On your own machine you would type `y` and press Enter, or `n` to stop. Many people set `-i` on permanently, and Chapter 12 shows how.',
    },
    { type: 'heading', text: 'Copying a directory' },
    { type: 'paragraph', text: 'Point `cp` at a directory and it refuses.' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ cp backup archive',
        "cp: -r not specified; omitting directory 'backup'",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A directory holds other things, and those may hold more. Copying one means walking the whole tree below it, so `cp` wants you to say that is what you meant.',
    },
    {
      type: 'paragraph',
      text: '`-r` says it. It stands for "recursive", which is the word for a command that walks down into everything it finds.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ cp -r backup archive',
        'ash@linux-box:~/practice$ tree archive',
        'archive',
        '└── notes.txt',
        '',
        '0 directories, 1 file',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'You will meet `-r` on several commands. It always means the same thing: go down into directories instead of stopping at them.',
    },
    { type: 'heading', text: 'What a copy keeps' },
    {
      type: 'paragraph',
      text: 'A copy is a genuinely separate file. Changing one does nothing to the other. It does start with the same permissions, though, and Chapter 4 taught you to read those.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ cp ~/lab/backup.sh runner.sh',
        'ash@linux-box:~/practice$ ls -l runner.sh',
        '-rwxr-xr-x  1 ash       ash           59 Aug 14 05:14 runner.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The `x` letters came along with it. The copy of a script you can run is a script you can run.',
    },
    { type: 'heading', text: 'The habit' },
    {
      type: 'paragraph',
      text: 'Copy a file before you change it. It costs one short command, and it is the only thing standing between you and the two lessons after this one.',
    },
  ],
  commands: [
    { command: 'cp <file> <newname>', description: 'Copy a file to a new name' },
    {
      command: 'cp <file> <directory>',
      description: 'Copy a file into a directory, keeping its name',
    },
    { command: 'cp -r <dir> <newdir>', description: 'Copy a directory and everything inside it' },
    { command: 'cp -i <file> <file>', description: 'Ask before writing over the destination' },
  ],
  drills: [
    {
      id: 'copy-to-new-name',
      prompt: 'Make a spare copy of `notes.txt` called `notes.bak`.',
      answer: 'cp notes.txt notes.bak',
      accept: ['^cp notes\\.txt notes\\.bak$'],
      reject: [
        'cp notes.bak notes.txt',
        'copy notes.txt notes.bak',
        'cp notes.txt',
        'mv notes.txt notes.bak',
      ],
      hint: 'Two letters, then what to copy, then what to call the copy.',
      explain:
        'The order matters and never changes: the thing that exists comes first, the new name second.',
    },
    {
      id: 'copy-into-directory',
      prompt: 'Copy `notes.txt` into a directory called `backup` that already exists.',
      answer: 'cp notes.txt backup',
      accept: ['^cp notes\\.txt backup/?$'],
      reject: [
        'cp backup notes.txt',
        'cp -r notes.txt backup',
        'mv notes.txt backup',
        'cp notes.txt',
      ],
      hint: 'The same two arguments. The destination is a directory this time.',
      explain:
        'Because `backup` exists and is a directory, the copy goes inside it and keeps the name `notes.txt`.',
    },
    {
      id: 'copy-a-directory',
      prompt: 'Copy the whole `backup` directory, with everything inside it, to `archive`.',
      answer: 'cp -r backup archive',
      accept: ['^cp -r backup archive$', '^cp -R backup archive$'],
      reject: [
        'cp backup archive',
        'cp -p backup archive',
        'mv backup archive',
        'cp -r archive backup',
      ],
      hint: 'The option means "go down into directories rather than stopping at them".',
      explain:
        'Without `-r`, `cp` refuses and tells you which directory it left alone. It never half-copies one.',
    },
    {
      id: 'copy-asking-first',
      prompt: 'Copy `a.txt` onto `b.txt`, but be asked before anything is written over.',
      answer: 'cp -i a.txt b.txt',
      accept: ['^cp -i a\\.txt b\\.txt$'],
      reject: ['cp a.txt b.txt', 'cp -f a.txt b.txt', 'cp -r a.txt b.txt', 'cp -i b.txt a.txt'],
      hint: 'One letter, and it stands for "interactive".',
      explain:
        'Without it, `cp` writes over `b.txt` and says nothing at all. The contents of `b.txt` would be gone.',
    },
  ],
  lab: {
    brief:
      'Set yourself up a copy of everything before the next two lessons teach you how to lose it.',
    objectives: [
      {
        id: 'ch6-l1-in-practice',
        text: 'Make a `practice` directory in your home if you do not have one, and stand in it',
        check: ({ shell }) => cwdIs(shell, '/home/ash/practice'),
      },
      {
        id: 'ch6-l1-make-original',
        text: 'Put the line `original` into a file called `notes.txt`',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/notes.txt', 'original'),
      },
      {
        id: 'ch6-l1-spare',
        text: 'Make a spare copy of it called `notes.bak`, leaving `notes.txt` where it is',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/notes.bak', 'original') &&
          isFileAt(shell, '/home/ash/practice/notes.txt'),
      },
      {
        id: 'ch6-l1-into-directory',
        text: 'Make a directory called `backup`, then copy `notes.txt` into it',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/backup') &&
          fileContains(shell, '/home/ash/practice/backup/notes.txt', 'original'),
      },
      {
        id: 'ch6-l1-whole-directory',
        text: 'Copy the whole `backup` directory to `archive`, with the file still inside it',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/archive') &&
          fileContains(shell, '/home/ash/practice/archive/notes.txt', 'original'),
      },
      {
        id: 'ch6-l1-kept-the-x',
        text: 'Copy `~/lab/backup.sh` here as `runner.sh`, then show that the copy can still be run',
        check: ({ shell, output }) =>
          isFileAt(shell, '/home/ash/practice/runner.sh') && output.includes('-rwx'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'echo original > notes.txt',
      'cp notes.txt notes.bak',
      'mkdir backup',
      'cp notes.txt backup',
      'cp -r backup archive',
      'cp ~/lab/backup.sh runner.sh',
      'ls -l runner.sh',
    ],
  },
  quiz: [
    {
      id: 'ch6-l1-destination-decides',
      question:
        'You run `cp notes.txt backup` and `backup` is a directory that already exists. What happens?',
      options: [
        'A copy called `notes.txt` appears inside `backup`',
        'A file called `backup` is made, holding the same text',
        'The command fails, because a directory is not a file name',
        '`backup` is written over and becomes a file',
      ],
      answer: 0,
      explain:
        'When the destination is an existing directory, the copy goes inside it and keeps its own name.',
    },
    {
      id: 'ch6-l1-overwrite-is-silent',
      question:
        '`cp a.txt b.txt` runs, where `b.txt` already held a week of notes. What have you lost?',
      options: [
        'Nothing — `cp` refuses to write over a file',
        'Nothing, but you now have a file called `a.txt b.txt`',
        'Every line that was in `b.txt`, with no warning given',
        'Only the lines that differed between the two files',
      ],
      answer: 2,
      explain:
        'It writes over the destination in silence. `-i` is what makes it ask, and this is why people turn it on.',
    },
    {
      id: 'ch6-l1-why-dash-r',
      question: 'Why does `cp` refuse a directory until you add `-r`?',
      options: [
        'Directories can only be copied by the administrator',
        'It cannot know the new directory’s name in advance',
        'A directory holds other things, so copying one means walking everything below it',
        'Directories are copied with `mkdir` instead',
      ],
      answer: 2,
      explain:
        'The refusal asks you to confirm the size of the job. `-r` means "go down into what you find".',
    },
  ],
  recap: {
    points: [
      '`cp <file> <newname>` makes a copy under a new name.',
      '`cp <file> <directory>` puts the copy inside the directory, keeping its name.',
      '`cp -r` copies a directory and everything below it.',
      '`cp` writes over an existing destination without asking. `-i` makes it ask.',
      'A copy starts with the same contents and the same permissions, then lives its own life.',
    ],
    homework:
      'On your own machine, copy a file you care about to `<name>.bak` before your next edit. Then run `ls -l` on both and check that the permissions match.',
  },
});
