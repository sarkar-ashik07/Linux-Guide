import { defineLesson } from '../../../authoring';
import { fileContains, isDirectoryAt, isFileAt, pathExists } from '../../../checks';

/**
 * `mv` is two jobs wearing one name, and beginners are usually taught only one
 * of them. The lesson leads with the fact that Linux has no rename command,
 * because that single sentence explains the whole of the command's behaviour.
 *
 * The trailing-slash habit is the point of the lesson. `mv notes.txt backup`
 * with no `backup` directory silently produces a *file* called `backup`, and
 * the learner then cannot find their file. Writing `backup/` turns that into a
 * refusal. The emulator was corrected to enforce this, because a sandbox that
 * accepted the slash quietly would have taught the habit as pointless.
 */
export default defineLesson({
  slug: 'moving-and-renaming',
  title: 'Moving and renaming',
  summary:
    'Move a file somewhere else, rename it, and learn the one keystroke that stops a move turning into a rename by accident.',
  minutes: 9,
  objectives: [
    'Rename a file, and move one into a directory',
    'Understand why Linux has no separate rename command',
    'Move a whole directory without `-r`',
    'Use a trailing slash so a failed move fails loudly',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Linux has no rename command. It does not need one, and the reason is worth a minute.',
    },
    {
      type: 'paragraph',
      text: 'Chapter 3 said a directory is a list of names. A file’s name is not part of the file. It is an entry in the list held by the directory above it.',
    },
    {
      type: 'paragraph',
      text: 'So renaming a file means changing an entry in one list. Moving a file means taking the entry out of one list and putting it in another. Those are the same kind of act, and `mv` does both.',
    },
    { type: 'heading', text: 'Renaming' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ echo draft one > draft.txt',
        'ash@linux-box:~/practice$ mv draft.txt final.txt',
        'ash@linux-box:~/practice$ ls',
        'final.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'There is one file, not two. Nothing was copied. The same file answers to a different name.',
    },
    { type: 'heading', text: 'Moving' },
    {
      type: 'paragraph',
      text: 'Give `mv` a directory as its destination and the file goes inside, keeping its name. This is exactly the rule you met with `cp`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir archive',
        'ash@linux-box:~/practice$ mv final.txt archive',
        'ash@linux-box:~/practice$ ls',
        'archive',
        'ash@linux-box:~/practice$ ls archive',
        'final.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It is gone from where it was. That is the difference from `cp`: a copy leaves the original behind, a move does not.',
    },
    { type: 'heading', text: 'The mistake everybody makes' },
    {
      type: 'paragraph',
      text: 'The destination decides the behaviour, and the destination is decided by the machine, not by what you meant. Watch what happens when the directory is not there.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo notes > notes.txt',
        'ash@linux-box:~/practice$ mv notes.txt backup',
        'ash@linux-box:~/practice$ ls',
        'archive  backup',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You meant "put this in the backup directory". There was no backup directory, so `mv` did the other thing it does and renamed the file to `backup`.',
    },
    {
      type: 'paragraph',
      text: 'Nothing was lost, but `notes.txt` is now a file called `backup` with no extension. Somebody looking for their notes would not find them.',
    },
    {
      type: 'paragraph',
      text: 'One keystroke prevents this. End the destination with a slash and you have said "this is a directory".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mv backup notes.txt',
        'ash@linux-box:~/practice$ mv notes.txt backup/',
        "mv: cannot move 'notes.txt' to 'backup/': Not a directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'Make this automatic. A trailing slash on a destination costs nothing when you are right, and turns a silent surprise into a clear refusal when you are wrong.',
    },
    { type: 'heading', text: 'Moving over something that exists' },
    {
      type: 'paragraph',
      text: '`mv` writes over an existing file, in the same silence as `cp`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo keep > a.txt',
        'ash@linux-box:~/practice$ echo lose > b.txt',
        'ash@linux-box:~/practice$ mv a.txt b.txt',
        'ash@linux-box:~/practice$ cat b.txt',
        'keep',
        'ash@linux-box:~/practice$ ls',
        'archive  b.txt  notes.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'This one is worse than the `cp` version. The old `b.txt` was written over, and `a.txt` is gone as well. Two files went in and one came out.',
    },
    {
      type: 'paragraph',
      text: '`mv -i` asks first, the same way `cp -i` does.',
    },
    { type: 'heading', text: 'Directories need no option' },
    {
      type: 'paragraph',
      text: '`cp` needed `-r` for a directory. `mv` does not, and the reason is the one from the top of the lesson.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mv archive old-work',
        'ash@linux-box:~/practice$ ls',
        'b.txt  notes.txt  old-work',
        'ash@linux-box:~/practice$ ls old-work',
        'final.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Copying a directory means reading everything inside it and writing it all out again. Moving one changes a single entry in a list, however much is below it.',
    },
    { type: 'heading', text: 'Several at once' },
    {
      type: 'paragraph',
      text: 'Like most commands, `mv` takes more than one thing to work on. When it does, the last argument must be a directory that exists.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mv b.txt notes.txt old-work/',
        'ash@linux-box:~/practice$ ls old-work',
        'b.txt  final.txt  notes.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the safe shape, and it is worth preferring. With a trailing slash on the end, a wrong destination cannot quietly become a rename.',
    },
  ],
  commands: [
    { command: 'mv <old> <new>', description: 'Rename a file or directory' },
    { command: 'mv <file> <directory>/', description: 'Move a file into a directory' },
    { command: 'mv <a> <b> <directory>/', description: 'Move several things into one directory' },
    { command: 'mv -i <file> <file>', description: 'Ask before writing over the destination' },
  ],
  drills: [
    {
      id: 'rename-a-file',
      prompt: 'Rename `draft.txt` to `final.txt`.',
      answer: 'mv draft.txt final.txt',
      accept: ['^mv draft\\.txt final\\.txt$'],
      reject: [
        'rename draft.txt final.txt',
        'cp draft.txt final.txt',
        'mv final.txt draft.txt',
        'mv draft.txt',
      ],
      hint: 'There is no rename command. The one that moves things does this too.',
      explain:
        'A name is an entry in the directory above the file. Changing that entry is what renaming is.',
    },
    {
      id: 'move-with-slash',
      prompt:
        'Move `notes.txt` into the `archive` directory, in the way that fails loudly if `archive` is not there.',
      answer: 'mv notes.txt archive/',
      accept: ['^mv notes\\.txt archive/$'],
      reject: [
        'mv notes.txt archive',
        'cp notes.txt archive/',
        'mv archive/ notes.txt',
        'mv -r notes.txt archive/',
      ],
      hint: 'One extra character on the end of the destination.',
      explain:
        'Without the slash, a missing `archive` turns this into a rename and your file is somewhere you did not expect.',
    },
    {
      id: 'move-a-directory',
      prompt: 'Rename the directory `archive` to `old-work`.',
      answer: 'mv archive old-work',
      accept: ['^mv archive old-work$'],
      reject: [
        'mv -r archive old-work',
        'cp -r archive old-work',
        'mv old-work archive',
        'rmdir archive',
      ],
      hint: 'The same command as for a file, and it needs no option.',
      explain:
        'Moving a directory changes one entry in a list. Nothing inside it is read, copied or moved.',
    },
    {
      id: 'move-two-in',
      prompt:
        'Move both `a.txt` and `b.txt` into the existing directory `old-work`, failing loudly if it is missing.',
      answer: 'mv a.txt b.txt old-work/',
      accept: ['^mv a\\.txt b\\.txt old-work/$'],
      reject: [
        'mv a.txt b.txt old-work',
        'mv old-work/ a.txt b.txt',
        'cp a.txt b.txt old-work/',
        'mv a.txt old-work/',
      ],
      hint: 'All the things to move, then the destination last, with a slash.',
      explain:
        'With more than one thing to move, the destination has to be a directory. The slash says you knew that.',
    },
  ],
  lab: {
    brief:
      'Tidy a small pile of files into a directory. Use the trailing slash every time, so that a wrong name stops you instead of surprising you.',
    objectives: [
      {
        id: 'ch6-l2-make-files',
        text: 'In `~/practice`, make `draft.txt` holding the line `version one`',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/draft.txt', 'version one'),
      },
      {
        id: 'ch6-l2-rename',
        text: 'Rename it to `final.txt`, so that `draft.txt` no longer exists',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/final.txt', 'version one') &&
          !pathExists(shell, '/home/ash/practice/draft.txt'),
      },
      {
        id: 'ch6-l2-make-archive',
        text: 'Make a directory called `archive`',
        check: ({ shell }) => isDirectoryAt(shell, '/home/ash/practice/archive'),
      },
      {
        id: 'ch6-l2-move-in',
        text: 'Move `final.txt` into `archive`, writing the destination with a trailing slash',
        check: ({ line, shell }) =>
          line.trim().endsWith('archive/') &&
          isFileAt(shell, '/home/ash/practice/archive/final.txt') &&
          !pathExists(shell, '/home/ash/practice/final.txt'),
      },
      {
        id: 'ch6-l2-rename-directory',
        text: 'Rename `archive` to `old-work`, with `final.txt` still inside it',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/old-work/final.txt', 'version one') &&
          !pathExists(shell, '/home/ash/practice/archive'),
      },
      {
        id: 'ch6-l2-move-two',
        text: 'Make `one.txt` and `two.txt`, then move both into `old-work` with a single command',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/old-work/one.txt') &&
          isFileAt(shell, '/home/ash/practice/old-work/two.txt') &&
          !pathExists(shell, '/home/ash/practice/one.txt'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'echo version one > draft.txt',
      'mv draft.txt final.txt',
      'mkdir archive',
      'mv final.txt archive/',
      'mv archive old-work',
      'touch one.txt two.txt',
      'mv one.txt two.txt old-work/',
    ],
  },
  quiz: [
    {
      id: 'ch6-l2-no-rename',
      question: 'Why does Linux have no rename command?',
      options: [
        'Renaming is done by the file manager, not the shell',
        'A name is an entry in the directory above the file, so renaming and moving are the same act',
        'You are expected to copy the file and delete the original',
        'It has one, but only the administrator may use it',
      ],
      answer: 1,
      explain:
        'The file itself never holds its own name. `mv` edits the list that does, wherever that list is.',
    },
    {
      id: 'ch6-l2-missing-destination',
      question:
        'You run `mv notes.txt backup` meaning to file it away, but there is no `backup` directory. What do you end up with?',
      options: [
        'An error, and `notes.txt` untouched',
        'A directory called `backup` holding `notes.txt`',
        'A file called `backup` holding your notes, and no `notes.txt`',
        'Two files, `notes.txt` and `backup`',
      ],
      answer: 2,
      explain:
        'It renamed rather than moved. Writing `backup/` would have refused instead, which is why the slash is a habit worth having.',
    },
    {
      id: 'ch6-l2-no-r-needed',
      question: '`cp` needs `-r` for a directory and `mv` does not. Why?',
      options: [
        '`mv` is newer and has better defaults',
        'Copying reads and writes everything inside, while moving changes one entry in a list',
        '`mv` quietly uses `-r` for you',
        'Moving a directory moves only the directory, leaving its contents behind',
      ],
      answer: 1,
      explain:
        'The size of the job is the difference. A move of a huge directory is the same small amount of work as a move of an empty one.',
    },
  ],
  recap: {
    points: [
      'Linux has no rename command, because renaming and moving are the same act.',
      '`mv <old> <new>` renames. `mv <file> <directory>/` moves.',
      'End a destination with `/` so a missing directory refuses instead of renaming.',
      '`mv` writes over an existing destination in silence. `-i` makes it ask.',
      'A directory needs no `-r` with `mv`, however much is inside it.',
    ],
    homework:
      'On your own machine, make two files and a directory, then move both files in with one command and a trailing slash. Try it once with the directory name spelled wrong, and read what it says.',
  },
});
