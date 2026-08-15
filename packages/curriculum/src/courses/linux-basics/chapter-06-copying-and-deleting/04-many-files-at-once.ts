import { defineLesson } from '../../../authoring';
import {
  errorContains,
  isDirectoryAt,
  isFileAt,
  outputContains,
  pathExists,
} from '../../../checks';

/**
 * Wildcards are placed after `rm` on purpose.
 *
 * A pattern is a multiplier. Taught before the learner knows what `rm` does,
 * it is a neat trick; taught after, it is a thing to be careful with, and the
 * `echo` and `ls` habits have an obvious reason to exist.
 *
 * The lesson leads with *who* expands the pattern, because every surprising
 * behaviour in it follows from the answer. The command never sees the star.
 */
export default defineLesson({
  slug: 'many-files-at-once',
  title: 'Many files at once',
  summary:
    'Use `*`, `?` and `[...]` to name a whole group of files, and check what a pattern means before handing it to something dangerous.',
  minutes: 11,
  objectives: [
    'Match many files with `*`, `?` and `[...]`',
    'Explain who expands a pattern, and when',
    'Check what a pattern matches before acting on it',
    'Recognise the two mistakes that make a pattern destructive',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Copying, moving and deleting one file at a time is fine until there are forty of them. A pattern names a group.',
    },
    {
      type: 'paragraph',
      text: 'Before the patterns themselves, one fact that explains all of their behaviour: the command never sees them.',
    },
    {
      type: 'note',
      text: 'The shell expands a pattern into a list of real names **before** the command starts. By the time `rm` runs, there is no star left in what it was given.',
    },
    {
      type: 'paragraph',
      text: 'You met this idea in Chapter 4 with `>`. The shell reads the line first and acts on parts of it itself. This is the second thing it takes for its own.',
    },
    { type: 'heading', text: 'The star' },
    {
      type: 'paragraph',
      text: '`*` stands for any run of characters, including none at all.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ touch report1.txt report2.txt report10.txt notes.md',
        'ash@linux-box:~/practice$ ls',
        'notes.md  report10.txt  report1.txt  report2.txt',
        'ash@linux-box:~/practice$ ls *.txt',
        'report10.txt',
        'report1.txt',
        'report2.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Ordinary `ls` prints across the screen. Given names to list, it prints one per line, which is the shape you are seeing here.',
    },
    {
      type: 'paragraph',
      text: 'Look at the order. `report10.txt` comes before `report1.txt`, which looks wrong and is not.',
    },
    {
      type: 'paragraph',
      text: 'Sorting ignores the dot, so the comparison reaches `0` against `t`. Digits come before letters, so `report10` wins.',
    },
    {
      type: 'paragraph',
      text: 'Every listing on a real machine does this. It is worth knowing before it surprises you in a file you care about.',
    },
    {
      type: 'paragraph',
      text: 'To see the expansion itself, hand it to `echo`, which prints whatever it is given.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ echo *.txt',
        'report10.txt report1.txt report2.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`echo` was never told about a pattern. It was handed three names, exactly as if you had typed all three yourself.',
    },
    { type: 'heading', text: 'The question mark and the brackets' },
    {
      type: 'paragraph',
      text: '`?` stands for exactly one character. It is how you say "a single digit here", not "any number of them".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls report?.txt',
        'report1.txt',
        'report2.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`report10.txt` is missing because it has two characters where the pattern allows one.',
    },
    {
      type: 'paragraph',
      text: 'Square brackets hold a list of characters, and match any single one of them.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls report[13].txt',
        'report1.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'There is no `report3.txt`, so only one name came back. A pattern reports what exists, never what you hoped for.',
    },
    { type: 'heading', text: 'Two things a star does not do' },
    {
      type: 'paragraph',
      text: 'A leading dot is not matched by `*`. Hidden files stay hidden, which is why `rm *` does not remove your `.bashrc`.',
    },
    {
      type: 'paragraph',
      text: 'And a pattern that matches nothing is not an error. The shell hands the pattern to the command unchanged, and the command complains about a file with a star in its name.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls *.zip',
        "ls: cannot access '*.zip': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'That message confuses people for years. It is not `ls` failing to understand the pattern. It is `ls` being handed the literal text `*.zip`, because nothing matched.',
    },
    { type: 'heading', text: 'The habit' },
    {
      type: 'paragraph',
      text: 'A pattern is a multiplier, and the last lesson gave you something worth multiplying carefully. There is one habit, and it takes three seconds.',
    },
    {
      type: 'note',
      text: 'Run the pattern with `ls` first. Read the list. Then press the Up arrow and change `ls` to the command you meant.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls *.txt',
        'report10.txt',
        'report1.txt',
        'report2.txt',
        'ash@linux-box:~/practice$ rm *.txt',
        'ash@linux-box:~/practice$ ls',
        'notes.md',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You saw exactly what would go before it went. That is the whole technique, and it is the one professionals actually use.',
    },
    { type: 'heading', text: 'The space' },
    {
      type: 'paragraph',
      text: 'One more thing to watch, and it is the mistake that ends worst. The shell splits a line on spaces, which you learned in Chapter 4 when `mkdir summer holiday` made two directories.',
    },
    {
      type: 'paragraph',
      text: 'Put a space in the middle of a pattern and it stops being one pattern.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ touch report1.txt report2.txt',
        'ash@linux-box:~/practice$ ls',
        'notes.md  report1.txt  report2.txt',
        'ash@linux-box:~/practice$ rm * .txt',
        "rm: cannot remove '.txt': No such file or directory",
        'ash@linux-box:~/practice$ ls',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read that carefully. The error is about `.txt`, and everything else is gone.',
    },
    {
      type: 'paragraph',
      text: '`rm` was handed two arguments. The first was `*`, which the shell had already turned into every name in the directory. The second was `.txt`, which does not exist.',
    },
    {
      type: 'paragraph',
      text: 'The error message you get is about the only part that did no damage. This is why the `ls` habit matters more here than anywhere else in the course.',
    },
  ],
  commands: [
    { command: '*', description: 'Any run of characters, including none' },
    { command: '?', description: 'Exactly one character' },
    { command: '[abc]', description: 'Any single one of the characters listed' },
    { command: 'echo <pattern>', description: 'Show what a pattern expands to' },
    { command: 'ls <pattern>', description: 'Check a pattern before acting on it' },
  ],
  drills: [
    {
      id: 'star-txt',
      prompt: 'List every file whose name ends in `.txt`.',
      answer: 'ls *.txt',
      accept: ['^ls \\*\\.txt$'],
      reject: ['ls .txt', 'ls *txt*', 'ls ?.txt', 'ls *'],
      hint: 'One character stands for any run of characters. Put it where the varying part is.',
      explain:
        'The shell turns `*.txt` into the matching names before `ls` starts. `ls` is handed a plain list.',
    },
    {
      id: 'see-the-expansion',
      prompt: 'Show what `*.txt` becomes, without running any command on the files.',
      answer: 'echo *.txt',
      accept: ['^echo \\*\\.txt$'],
      reject: ['ls *.txt', 'echo "*.txt"', 'cat *.txt', "echo '*.txt'"],
      hint: 'The command from Chapter 1 that prints back whatever it is handed.',
      explain:
        'This is the safest way to read a pattern, because `echo` cannot change anything whatever it is given.',
    },
    {
      id: 'single-character',
      prompt: 'List `report1.txt` and `report2.txt` but not `report10.txt`, using a pattern.',
      answer: 'ls report?.txt',
      accept: ['^ls report\\?\\.txt$'],
      reject: ['ls report*.txt', 'ls report[0-9]*.txt', 'ls report1.txt report2.txt', 'ls *.txt'],
      hint: 'One character stands for exactly one character.',
      explain:
        '`report10.txt` has two characters where the pattern allows one, so it does not match.',
    },
    {
      id: 'check-then-delete',
      prompt: 'You have just run `ls *.log` and read the list. Now remove those files.',
      answer: 'rm *.log',
      accept: ['^rm \\*\\.log$'],
      reject: ['rm * .log', 'rm -r *.log', 'rm *', 'rm -f *.log'],
      hint: 'The same pattern, with the command changed. Keep it in one piece.',
      explain:
        'Checking with `ls` and then reusing the same pattern is the habit. A space in the middle would make it a different command entirely.',
    },
  ],
  lab: {
    brief:
      'Sort a pile of files with patterns. Look before you act on every one of them — the goals are built so that a careless pattern takes the wrong things.',
    objectives: [
      {
        id: 'ch6-l4-build',
        text: 'In `~/practice`, make `report1.txt`, `report2.txt`, `report10.txt` and `notes.md`',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/report1.txt') &&
          isFileAt(shell, '/home/ash/practice/report10.txt') &&
          isFileAt(shell, '/home/ash/practice/notes.md'),
      },
      {
        id: 'ch6-l4-see-expansion',
        text: 'Show what `*.txt` expands to, using the command that only prints',
        check: ({ line, output }) =>
          line.trim().startsWith('echo') && outputContains(output, 'report10.txt'),
      },
      {
        id: 'ch6-l4-single-char',
        text: 'List the two reports with a single digit, leaving `report10.txt` out',
        check: ({ output }) =>
          outputContains(output, 'report1.txt') &&
          outputContains(output, 'report2.txt') &&
          !outputContains(output, 'report10.txt'),
      },
      {
        id: 'ch6-l4-collect',
        text: 'Make a directory `texts`, then move every `.txt` file into it with one command',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/texts') &&
          isFileAt(shell, '/home/ash/practice/texts/report1.txt') &&
          isFileAt(shell, '/home/ash/practice/texts/report10.txt') &&
          !pathExists(shell, '/home/ash/practice/report2.txt'),
      },
      {
        id: 'ch6-l4-untouched',
        text: 'Check that `notes.md` is still where it was, because the pattern never named it',
        check: ({ shell, output }) =>
          isFileAt(shell, '/home/ash/practice/notes.md') && outputContains(output, 'notes.md'),
      },
      {
        id: 'ch6-l4-no-match',
        text: 'Run a listing for `*.zip`, and read what the shell does when nothing matches',
        check: ({ errorOutput }) => errorContains(errorOutput, '*.zip'),
      },
    ],
    solutionMayFail: true,
    solution: [
      'mkdir -p practice',
      'cd practice',
      'touch report1.txt report2.txt report10.txt notes.md',
      'echo *.txt',
      'ls report?.txt',
      'mkdir texts',
      'mv *.txt texts/',
      'ls',
      'ls *.zip',
    ],
  },
  quiz: [
    {
      id: 'ch6-l4-who-expands',
      question: 'When you run `rm *.txt`, what does `rm` actually receive?',
      options: [
        'The text `*.txt`, which it matches against the directory itself',
        'A list of the matching file names, with no star left in it',
        'A request to the kernel to find matching files',
        'The first matching name only',
      ],
      answer: 1,
      explain:
        'The shell expands the pattern before the command starts. This is why every command works with patterns without being written for them.',
    },
    {
      id: 'ch6-l4-no-match',
      question: 'Why does `ls *.zip` say "cannot access \'*.zip\'" when there are no zip files?',
      options: [
        '`ls` does not understand patterns with no match',
        'The shell found no match, so it passed the pattern through unchanged',
        'Zip files are hidden from patterns',
        'The pattern needed quotes around it',
      ],
      answer: 1,
      explain:
        'Nothing matched, so `ls` was handed the literal text and looked for a file with a star in its name.',
    },
    {
      id: 'ch6-l4-the-space',
      question: 'What is the difference between `rm *.txt` and `rm * .txt`?',
      options: [
        'Nothing — the shell ignores extra spaces',
        'The second is clearer to read and does the same thing',
        'The second removes everything in the directory, then complains about a missing `.txt`',
        'The second removes only files that begin with a dot',
      ],
      answer: 2,
      explain:
        'The space splits it into two arguments. The error you see is about the harmless one.',
    },
    {
      id: 'ch6-l4-hidden',
      question: 'Does `rm *` remove your `.bashrc`?',
      options: [
        'Yes, `*` matches every name in the directory',
        'No, a leading dot is never matched by `*`',
        'Only if you add `-f`',
        'Only when you are in your home directory',
      ],
      answer: 1,
      explain:
        'Patterns skip names beginning with a dot. That is the same rule that keeps them out of plain `ls`.',
    },
  ],
  recap: {
    points: [
      'The shell expands a pattern before the command runs, so the command never sees it.',
      '`*` is any run of characters, `?` is exactly one, `[abc]` is one from a list.',
      'A pattern that matches nothing is passed through as text, which is where the odd error comes from.',
      'Names beginning with a dot are never matched by `*`.',
      'Run the pattern with `ls` first, then change the command. A space in the middle makes it two arguments.',
    ],
    homework:
      'On your own machine, run `echo *` in three different directories and read what comes back. Then find a directory with several file types and practise matching only one of them.',
  },
});
