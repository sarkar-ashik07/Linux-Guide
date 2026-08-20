import { defineLesson } from '../../../authoring';
import { errorContains, fileContains, isFileAt, outputContains, pathExists } from '../../../checks';

/**
 * The chapter ends on habits rather than on a command, for the same reason
 * Chapter 5 ended on error messages: this is where beginners actually get
 * hurt, and no further command would help them.
 *
 * The honest answer to "how do I get it back" is "from the copy you made", so
 * the lesson refuses to pretend otherwise and spends itself on the five
 * seconds beforehand instead. Every habit here uses only what Chapters 1 to 6
 * have taught.
 *
 * The diagnosis table mirrors Chapter 5 lesson 5 deliberately. Each message in
 * it is produced by the sandbox, not written from memory.
 */
export default defineLesson({
  slug: 'not-losing-your-work',
  title: 'Not losing your work',
  summary:
    'What can and cannot be recovered, the five habits that make this chapter safe, and how to read the errors these commands produce.',
  minutes: 10,
  objectives: [
    'Say honestly what can be recovered after a mistake',
    'Use the habits that stop the mistake happening',
    'Diagnose every error message this chapter can produce',
    'Know what to do in the first minute after a wrong command',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Three lessons ago you could not lose anything. Now you can lose everything you own with eight characters. This lesson is the balance.',
    },
    { type: 'heading', text: 'What can actually be recovered' },
    {
      type: 'paragraph',
      text: 'The honest answer is short, and it is better to hear it now than to find it out later.',
    },
    {
      type: 'table',
      headers: ['What you did', 'Can you get it back?'],
      rows: [
        ['Removed a file with `rm`', 'Only from a copy you made yourself'],
        ['Wrote over a file with `cp` or `mv`', 'Only from a copy you made yourself'],
        ['Wrote over a file with `>`', 'Only from a copy you made yourself'],
        ['Moved a file somewhere odd', 'Yes — it still exists, and Chapter 7 finds it'],
        ['Renamed something by accident', 'Yes — rename it back'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Two of those five are fine. The other three have the same answer, and it is the reason this chapter opened with `cp` instead of `rm`.',
    },
    {
      type: 'note',
      text: 'There are tools that scrape deleted data off a disk. They need the machine stopped at once, they need luck, and they are not something a beginner should plan around. Treat `rm` as final, because it is.',
    },
    { type: 'heading', text: 'The five habits' },
    {
      type: 'paragraph',
      text: 'None of these is advice about being careful. Each one is a specific thing to type, and together they cover every way this chapter can hurt you.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        '**Look first.** Run the pattern with `ls`, read the list, then press Up and change the command.',
        '**Press Tab.** A name you completed is a name that exists. A name you typed might be a name you invented.',
        '**Copy before you change.** `cp report.txt report.bak` costs one command and answers the whole table above.',
        '**End a destination with a slash.** `mv notes.txt archive/` refuses when `archive` is missing, instead of renaming your file.',
        '**Check where you are.** `pwd` before a pattern. The same `rm *.txt` is harmless in one directory and painful in another.',
      ],
    },
    {
      type: 'paragraph',
      text: 'The second one deserves a demonstration, because it is the habit people skip.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ touch quarterly-report.txt',
        'ash@linux-box:~/practice$ ls',
        'quarterly-report.txt',
        'ash@linux-box:~/practice$ rm quarterly-reprot.txt',
        "rm: cannot remove 'quarterly-reprot.txt': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A typo in a name is usually harmless, because the name does not exist. Tab completion from Chapter 2 means you never type the name at all.',
    },
    {
      type: 'paragraph',
      text: 'A typo in an **option** is a different matter. `rm -r` and `rm -rf` are one character apart, and the second says nothing when it is wrong.',
    },
    { type: 'heading', text: 'Reading this chapter’s errors' },
    {
      type: 'paragraph',
      text: 'Chapter 5 taught you that a message names the thing that stopped it. These are the six you will meet here.',
    },
    {
      type: 'table',
      headers: ['Message', 'What it means', 'What to do'],
      rows: [
        [
          "`cannot remove 'x': Is a directory`",
          '`rm` will not take a directory without being told',
          'Use `rmdir` if it is empty, `rm -r` if you mean it',
        ],
        [
          "`cannot remove 'x': No such file or directory`",
          'That name is not here',
          'Check the spelling, then check `pwd`',
        ],
        [
          "`cannot remove 'x': Permission denied`",
          'You may not change this directory’s list of names',
          'Run `ls -ld` on the directory and look for `w`',
        ],
        [
          "`-r not specified; omitting directory 'x'`",
          '`cp` copied nothing and stopped',
          'Add `-r` and run it again',
        ],
        [
          "`cannot move 'x' to 'y/': Not a directory`",
          'The destination directory does not exist',
          'Your trailing slash just saved you a search',
        ],
        [
          "`cannot access '*.zip': No such file or directory`",
          'Nothing matched, so the pattern was passed through as text',
          'Nothing is wrong. There are no such files',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: 'Notice that four of the six mean nothing happened. An error message from these commands is usually good news.',
    },
    { type: 'heading', text: 'The first minute after a mistake' },
    {
      type: 'paragraph',
      text: 'If you run something you did not mean to, the instinct is to type more. That instinct is wrong.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Stop typing. Nothing you run next will bring a file back, and something you run next might make it worse.',
        'Read the last command. Press Up and look at what you actually typed, not at what you meant.',
        'Work out what it matched. Run the same pattern with `ls` or `echo` and see the list.',
        'Check whether it moved rather than went. `mv` to the wrong place is a search, not a loss.',
        'Say what happened. If the file was shared, the cost of saying so now is far lower than in a week.',
      ],
    },
    {
      type: 'note',
      text: 'Every one of those is something you can already do. Nothing in this chapter needed a tool the course has not taught you.',
    },
    { type: 'heading', text: 'One more thing to leave with' },
    {
      type: 'paragraph',
      text: 'On your own machine, put a copy of what matters somewhere else. Another disk, another machine, anywhere that is not the disk holding the original.',
    },
    {
      type: 'paragraph',
      text: 'A `.bak` beside the file protects you from `rm` and from your own editing. It does not protect you from losing the disk. Both problems are real, and only one of them is solved by this chapter.',
    },
  ],
  commands: [
    { command: 'ls <pattern>', description: 'See what a pattern matches before acting on it' },
    { command: 'echo <pattern>', description: 'See an expansion without touching any file' },
    { command: 'cp <file> <file>.bak', description: 'Make the copy that answers most mistakes' },
    { command: 'pwd', description: 'Check where a pattern is about to be applied' },
    {
      command: 'ls -ld <directory>',
      description: 'Find out whether you may delete things in here',
    },
  ],
  drills: [
    {
      id: 'backup-before-change',
      prompt: 'Make a spare copy of `report.txt` called `report.bak` before you edit it.',
      answer: 'cp report.txt report.bak',
      accept: ['^cp report\\.txt report\\.bak$'],
      reject: [
        'mv report.txt report.bak',
        'cp report.bak report.txt',
        'touch report.bak',
        'cp report.txt',
      ],
      hint: 'One command, and it is the answer to three of the five rows in the table.',
      explain:
        'This is the only recovery a beginner actually has. It costs a second and it works every time.',
    },
    {
      id: 'check-before-acting',
      prompt: 'Before removing every `.log` file, check which files that would be.',
      answer: 'ls *.log',
      accept: ['^ls \\*\\.log$'],
      reject: ['rm *.log', 'ls *.txt', 'ls -l', 'echo rm *.log'],
      hint: 'Use the harmless command with the same pattern you are about to hand to the dangerous one.',
      explain:
        'Then press Up and change `ls` to `rm`. The pattern is already correct, so there is nothing left to mistype.',
    },
    {
      id: 'where-am-i',
      prompt: 'You are about to run a pattern and want to be sure which directory it applies to.',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls', 'cd', 'whoami', 'ls -l'],
      hint: 'Three letters, from Chapter 1.',
      explain:
        'A pattern is applied where you are standing. The same command is harmless in one directory and costly in another.',
    },
    {
      id: 'why-refused',
      prompt: '`rm` said "Permission denied" for a file in `/etc`. Show what decides that.',
      answer: 'ls -ld /etc',
      accept: ['^ls -ld /etc$', '^ls -dl /etc$'],
      reject: ['ls -l /etc', 'ls /etc', 'ls -ld /etc/hostname', 'cat /etc/hostname'],
      hint: 'The answer is a property of the directory, not of the file.',
      explain:
        'Deleting changes the directory’s list of names, so `w` on the directory is what you need. `-d` shows that line.',
    },
  ],
  lab: {
    brief:
      'Practise the habits on real files. Two of these goals are checked on what you typed, not only on what you ended up with, because the habit is the thing being learned.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch6-l5-setup',
        text: 'In `~/practice`, put the line `important` into `report.txt`',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.txt', 'important'),
      },
      {
        id: 'ch6-l5-backup',
        text: 'Make the spare copy `report.bak` before touching anything else',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.bak', 'important'),
      },
      {
        id: 'ch6-l5-destroy',
        text: 'Now write over `report.txt` with the single line `oops`, using the arrow from Chapter 4',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/report.txt', 'oops') &&
          !fileContains(shell, '/home/ash/practice/report.txt', 'important'),
      },
      {
        id: 'ch6-l5-recover',
        text: 'Get the original back from your copy, so `report.txt` says `important` again',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.txt', 'important'),
      },
      {
        id: 'ch6-l5-look-first',
        text: 'Make `a.log` and `b.log`, then list what `*.log` matches before removing anything',
        check: ({ line, output }) =>
          line.trim().startsWith('ls') &&
          outputContains(output, 'a.log') &&
          outputContains(output, 'b.log'),
      },
      {
        id: 'ch6-l5-then-remove',
        text: 'Now remove those two files with the same pattern, leaving `report.txt` alone',
        check: ({ shell }) =>
          !pathExists(shell, '/home/ash/practice/a.log') &&
          !pathExists(shell, '/home/ash/practice/b.log') &&
          isFileAt(shell, '/home/ash/practice/report.txt'),
      },
      {
        id: 'ch6-l5-slash-saves',
        text: 'Try to move `report.txt` into `nowhere/`, and read the refusal your slash bought you',
        check: ({ errorOutput, shell }) =>
          errorContains(errorOutput, 'Not a directory') &&
          isFileAt(shell, '/home/ash/practice/report.txt'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'echo important > report.txt',
      'cp report.txt report.bak',
      'echo oops > report.txt',
      'cp report.bak report.txt',
      'touch a.log b.log',
      'ls *.log',
      'rm *.log',
      'mv report.txt nowhere/',
    ],
  },
  quiz: [
    {
      id: 'ch6-l5-recovery',
      question:
        'You removed a file with `rm` an hour ago and there was no backup. What are your options?',
      options: [
        'Run `rm --undo` within the same session',
        'Look in the hidden trash directory in your home',
        'There are none worth relying on — the copy you did not make was the option',
        'Restart the machine, which restores anything deleted since boot',
      ],
      answer: 2,
      explain:
        'This is why `cp` is the first lesson of the chapter and not the last. The recovery has to happen before the mistake.',
    },
    {
      id: 'ch6-l5-tab',
      question: 'Why does pressing Tab make deleting safer?',
      options: [
        'It asks for confirmation before completing',
        'A completed name is one that exists, so you cannot act on a name you invented',
        'It refuses to complete names in system directories',
        'It adds `-i` to the command for you',
      ],
      answer: 1,
      explain:
        'The shell can only complete what is there. It removes a whole category of mistake without any care on your part.',
    },
    {
      id: 'ch6-l5-good-news',
      question:
        'You run a `cp` and see "-r not specified; omitting directory \'work\'". What happened to `work`?',
      options: [
        'It was copied without its contents',
        'Nothing at all — the command stopped and copied none of it',
        'It was copied, and the message is only a warning',
        'It was moved instead of copied',
      ],
      answer: 1,
      explain:
        'Four of the six messages in this chapter mean nothing happened. Read them before assuming the worst.',
    },
    {
      id: 'ch6-l5-first-move',
      question:
        'You have just run a command you did not mean to run. What is the first thing to do?',
      options: [
        'Run the opposite command straight away',
        'Stop typing, then press Up and read what you actually ran',
        'Close the terminal so nothing else runs',
        'Restart the machine to stop the change being written',
      ],
      answer: 1,
      explain:
        'Nothing you type next brings a file back, and something you type next could make it worse. Read first.',
    },
  ],
  recap: {
    points: [
      'Removing and overwriting are recoverable only from a copy you made first.',
      'Moving and renaming are recoverable, because the file still exists somewhere.',
      'The five habits: look first, press Tab, copy before you change, end destinations with a slash, and check `pwd`.',
      'Four of the six errors in this chapter mean nothing happened. Read them before panicking.',
      'After a mistake: stop, read what you ran, work out what it matched, then say so.',
    ],
    homework:
      'On your own machine, pick a directory you care about and copy it somewhere else with `cp -r`. Then practise the `ls` before `rm` habit on a directory of rubbish until it is automatic.',
  },
});
