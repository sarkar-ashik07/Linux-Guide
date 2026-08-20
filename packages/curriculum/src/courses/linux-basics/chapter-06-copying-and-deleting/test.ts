import { errorContains, fileContains, isDirectoryAt, isFileAt, pathExists } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 6.
 *
 * Nothing here is copied from the lessons. The lessons taught `-i` by name, so
 * the test describes being tired at the end of a day and asks which letter;
 * the lessons showed the trailing slash working, so the test shows it missing
 * and asks where the file went.
 *
 * The terminal stage is a small recovery story rather than a list of commands.
 * A learner who has the habits finishes it without thinking; one who learned
 * six commands and no habits loses the file in goal four and cannot pass.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch6-copy-or-move',
      question:
        'After `cp a.txt b.txt` and after `mv a.txt b.txt`, how many files called `a.txt` are left?',
      options: [
        'One after `cp`, none after `mv`',
        'None after either',
        'One after either',
        'None after `cp`, one after `mv`',
      ],
      answer: 0,
      explain:
        'A copy leaves the original where it was. A move does not, which is the only real difference between them.',
    },
    {
      kind: 'quiz',
      id: 'ch6-destination-is-a-directory',
      question:
        'Why does `cp notes.txt backup` sometimes make a file called `backup` and sometimes put a copy inside it?',
      options: [
        'It depends on whether `notes.txt` is empty',
        'It depends on whether `backup` already exists as a directory',
        'It depends on which directory you are standing in',
        'The behaviour changed between versions of `cp`',
      ],
      answer: 1,
      explain:
        'The machine decides, not your intention. A trailing slash is how you say which one you meant.',
    },
    {
      kind: 'quiz',
      id: 'ch6-missing-slash',
      question:
        'You run `mv budget.xlsx finance` meaning to file it away, but `finance` does not exist. Where is your spreadsheet?',
      options: [
        'Deleted — `mv` removed it when the destination failed',
        'Still called `budget.xlsx`, because the command failed',
        'Inside a new directory called `finance`',
        'Renamed to `finance`, with no extension left',
      ],
      answer: 3,
      explain:
        'It became a rename. Writing `finance/` would have refused instead, which is the whole reason for the habit.',
    },
    {
      kind: 'quiz',
      id: 'ch6-why-mv-no-r',
      question:
        'Moving a directory of ten thousand files takes no longer than moving an empty one. Why?',
      options: [
        'The files are moved in the background after the command returns',
        'Nothing inside is touched — only an entry in a list of names changes',
        '`mv` compresses the directory before moving it',
        'It does take longer, but the command returns before it finishes',
      ],
      answer: 1,
      explain:
        'That is also why `mv` needs no `-r` and `cp` does. Copying has to read and write everything.',
    },
    {
      kind: 'quiz',
      id: 'ch6-tired-at-six',
      question:
        'It is the end of a long day and you are about to remove several files. Which option do you add?',
      options: ['`-f`', '`-r`', '`-i`', '`-v`'],
      answer: 2,
      explain:
        'It asks before each one, and the name in the question is the name being removed. Read it before answering.',
    },
    {
      kind: 'quiz',
      id: 'ch6-what-f-does',
      question:
        'A colleague tells you to add `-f` because `rm` "keeps complaining". What are you agreeing to?',
      options: [
        'Removing the files faster, by skipping a check',
        'Removing them so they cannot be recovered',
        'Being told nothing when the thing you named is not there',
        'Removing directories as well as files',
      ],
      answer: 2,
      explain:
        'The complaint was information. `-f` turns off the message, not the risk, which is why it belongs in scripts.',
    },
    {
      kind: 'quiz',
      id: 'ch6-permission-on-directory',
      question:
        'You may read `/etc/hostname` perfectly well, but `rm` refuses it. What is actually stopping you?',
      options: [
        'The file has no `w` for you',
        'The directory `/etc` has no `w` for you',
        'The file is being used by the system',
        'Only root may remove files ending without an extension',
      ],
      answer: 1,
      explain:
        'Removing a name changes the directory’s list, so the directory’s letters decide. `ls -ld` is how you see them.',
    },
    {
      kind: 'quiz',
      id: 'ch6-delete-unreadable',
      question:
        'Can you delete a file you are not allowed to read, sitting in a directory you own?',
      options: [
        'No — you cannot remove what you cannot read',
        'Only with `sudo`',
        'Yes, because deleting changes the directory and never touches the file',
        'Only if you own the file as well',
      ],
      answer: 2,
      explain:
        'It follows directly from what deleting is. The file’s own permissions are not consulted at all.',
    },
    {
      kind: 'quiz',
      id: 'ch6-who-expands',
      question:
        'A command is written by someone who never thought about wildcards. Will it still work with `*.txt`?',
      options: [
        'Yes — the shell expands the pattern before the command starts',
        'No, each command has to support patterns itself',
        'Only if the command reads its arguments as a list',
        'Only for commands that take file names',
      ],
      answer: 0,
      explain:
        'The command receives ordinary names. That single fact is why patterns work everywhere without exception.',
    },
    {
      kind: 'quiz',
      id: 'ch6-unmatched-pattern',
      question:
        'In a directory with no `.zip` files, `ls *.zip` reports that it cannot access `*.zip`. What went wrong?',
      options: [
        'The pattern needed quotes',
        '`ls` cannot read patterns that match nothing',
        'Nothing went wrong — no match means the pattern is passed on as plain text',
        'The directory is not readable',
      ],
      answer: 2,
      explain:
        'The shell hands the pattern through untouched, so `ls` looked for a file with a star in its name.',
    },
    {
      kind: 'quiz',
      id: 'ch6-stray-space',
      question:
        'In a directory of thirty files you type `rm * .bak` instead of `rm *.bak`. What happens?',
      options: [
        'Nothing — the shell rejects the extra space',
        'Only the `.bak` files go, as intended',
        'All thirty files go, and the error names `.bak`',
        'The command asks for confirmation because of the space',
      ],
      answer: 2,
      explain:
        'The space made two arguments. The message you get is about the one that did no damage.',
    },
    {
      kind: 'quiz',
      id: 'ch6-hidden-from-star',
      question: 'You run `rm *` in your home directory. What survives?',
      options: [
        'Nothing at all',
        'Everything beginning with a dot, and every directory',
        'Everything beginning with a dot, such as `.bashrc`',
        'Only files you do not own',
      ],
      answer: 2,
      explain:
        'A leading dot is never matched by `*`. Directories are not protected — they fail only for want of `-r`.',
    },
    {
      kind: 'command',
      id: 'ch6-test-backup',
      prompt:
        'You are about to edit `deploy.sh` and want the usual spare copy of it, named in the usual way.',
      answer: 'cp deploy.sh deploy.sh.bak',
      accept: ['^cp deploy\\.sh deploy\\.sh\\.bak$', '^cp deploy\\.sh deploy\\.bak$'],
      reject: [
        'mv deploy.sh deploy.sh.bak',
        'cp deploy.sh.bak deploy.sh',
        'touch deploy.sh.bak',
        'cp deploy.sh',
      ],
      explain: 'One command, and it is the only recovery this chapter actually offers you.',
    },
    {
      kind: 'command',
      id: 'ch6-test-copy-tree',
      prompt:
        'Copy the directory `site`, with everything inside it, to a new directory `site-old`.',
      answer: 'cp -r site site-old',
      accept: ['^cp -r site site-old$', '^cp -R site site-old$'],
      reject: [
        'cp site site-old',
        'mv site site-old',
        'cp -r site-old site',
        'cp -p site site-old',
      ],
      explain: 'Without the option it copies nothing and tells you which directory it left alone.',
    },
    {
      kind: 'command',
      id: 'ch6-test-safe-move',
      prompt:
        'Move `invoice.pdf` into the existing directory `sent`, written so that a missing `sent` refuses instead of renaming your file.',
      answer: 'mv invoice.pdf sent/',
      accept: ['^mv invoice\\.pdf sent/$'],
      reject: [
        'mv invoice.pdf sent',
        'cp invoice.pdf sent/',
        'mv sent/ invoice.pdf',
        'mv -r invoice.pdf sent/',
      ],
      explain: 'The slash is the whole answer. Without it, a typo in `sent` costs you a search.',
    },
    {
      kind: 'command',
      id: 'ch6-test-look-first',
      prompt:
        'Before deleting every file ending in `.tmp`, show which files that would actually be.',
      answer: 'ls *.tmp',
      accept: ['^ls \\*\\.tmp$', '^echo \\*\\.tmp$'],
      reject: ['rm *.tmp', 'ls *.txt', 'ls -l *.log', 'rm -i *.tmp'],
      explain:
        'Then press Up and change the command. The pattern is already right, so nothing can be mistyped.',
    },
    {
      kind: 'command',
      id: 'ch6-test-remove-tree',
      prompt:
        'Remove the directory `build` and everything inside it, without being asked about each file.',
      answer: 'rm -r build',
      accept: ['^rm -r build$', '^rm -R build$'],
      reject: ['rm build', 'rmdir build', 'rm -i -r build', 'rm -rf build'],
      explain:
        'It reports nothing and asks nothing. Run `ls build` first if you are not certain what is in there.',
    },
    {
      kind: 'command',
      id: 'ch6-test-who-decides',
      prompt:
        '`rm` refused a file in `/var/log` with "Permission denied". Show the one line that explains why.',
      answer: 'ls -ld /var/log',
      accept: ['^ls -ld /var/log$', '^ls -dl /var/log$'],
      reject: ['ls -l /var/log', 'ls /var/log', 'ls -ld /var/log/*', 'cat /var/log/auth.log'],
      explain:
        'Deleting changes the directory’s list of names, so the directory’s own line is the one that decides.',
    },
  ],
  lab: {
    brief:
      'A small piece of work goes wrong and you put it right. Every goal is checked against the machine, and the file you need at the end is one you have to protect at the start.',
    objectives: [
      {
        id: 'ch6-lab-build',
        text: 'In `~/practice`, put the line `quarter one` into `report.txt`',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.txt', 'quarter one'),
      },
      {
        id: 'ch6-lab-protect',
        text: 'Make the spare copy `report.bak` before anything else happens to it',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.bak', 'quarter one'),
      },
      {
        id: 'ch6-lab-ruin',
        text: 'Write over `report.txt` so that it holds only the line `wrong file`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/report.txt', 'wrong file') &&
          !fileContains(shell, '/home/ash/practice/report.txt', 'quarter one'),
      },
      {
        id: 'ch6-lab-restore',
        text: 'Put the original back from your copy',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/report.txt', 'quarter one'),
      },
      {
        id: 'ch6-lab-tidy',
        text: 'Make `a.tmp`, `b.tmp` and `notes.md`, then remove both `.tmp` files with one pattern',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/notes.md') &&
          !pathExists(shell, '/home/ash/practice/a.tmp') &&
          !pathExists(shell, '/home/ash/practice/b.tmp'),
      },
      {
        id: 'ch6-lab-collect',
        text: 'Make a directory `final`, and move `report.txt` into it with a trailing slash',
        check: ({ line, shell }) =>
          line.trim().endsWith('final/') &&
          isFileAt(shell, '/home/ash/practice/final/report.txt') &&
          !pathExists(shell, '/home/ash/practice/report.txt'),
      },
      {
        id: 'ch6-lab-archive',
        text: 'Copy the whole `final` directory to `final-archive`, with the report still inside',
        check: ({ shell }) =>
          isDirectoryAt(shell, '/home/ash/practice/final-archive') &&
          fileContains(shell, '/home/ash/practice/final-archive/report.txt', 'quarter one'),
      },
      {
        id: 'ch6-lab-refused',
        text: 'Try to move `notes.md` into `missing/`, and be refused rather than surprised',
        check: ({ errorOutput, shell }) =>
          errorContains(errorOutput, 'Not a directory') &&
          isFileAt(shell, '/home/ash/practice/notes.md'),
      },
    ],
    solutionMayFail: true,
    solution: [
      'mkdir -p practice',
      'cd practice',
      'echo quarter one > report.txt',
      'cp report.txt report.bak',
      'echo wrong file > report.txt',
      'cp report.bak report.txt',
      'touch a.tmp b.tmp notes.md',
      'rm *.tmp',
      'mkdir final',
      'mv report.txt final/',
      'cp -r final final-archive',
      'mv notes.md missing/',
    ],
  },
};

export default test;
