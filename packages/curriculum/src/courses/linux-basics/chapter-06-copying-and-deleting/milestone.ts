import {
  commandMatches,
  errorContains,
  fileContains,
  isFileAt,
  outputContains,
  pathExists,
} from '../../../checks';
import type { MilestoneInput } from '../../../types';

/**
 * The gate at the end of Chapters 4 to 6.
 *
 * Milestone 1 asked whether the first three chapters were still there. This one
 * asks a harder question, because Chapter 6 is the first chapter where
 * forgetting costs the learner something. Every habit in it — look before you
 * delete, the trailing slash, copy before you change — survives a test taken
 * ten minutes later and evaporates by the following week. A delayed exam is the
 * only thing in the course that tests decay, and this is where decay matters.
 *
 * Every item needs more than one of the three chapters. Reading `ls -l` is
 * Chapter 4 and deleting is Chapter 6, so "may I remove this" needs both;
 * looking a flag up is Chapter 5 and knowing you need one is Chapter 6.
 * Anything a single chapter could have asked belongs in that chapter's test.
 *
 * Nothing is recycled from the three chapter tests or their lessons — a gate
 * checks the wording and the ids, because at a hundred per cent a repeated
 * question is a free pass.
 *
 * The terminal stage starts in `/var/www/html`, which nothing has mentioned. It
 * holds one file the learner did not make and cannot remove, so the exam opens
 * on the Chapter 6 question — who decides — and answers it with the Chapter 4
 * skill of reading a listing. Only then does the work move somewhere they can
 * actually write.
 */
const milestone: MilestoneInput = {
  title: 'Milestone: making, looking up and losing things',
  intro:
    'This exam covers Chapters 4, 5 and 6 at once. Every question needs more than one of them. It ends in a terminal, in a directory nobody has mentioned, holding a file that is not yours.',
  items: [
    {
      kind: 'quiz',
      id: 'm2-look-it-up-first',
      question:
        'You must remove a directory that still has files in it. You cannot recall the option and there is no internet. What do you do?',
      options: [
        'Run `man rm` and read what the options do',
        'Try `rm -a`, then `rm -x`, until one works',
        'Delete every file inside it first, one at a time',
        'Wait until you can search for the answer online',
      ],
      answer: 0,
      explain:
        'Chapter 5 exists so that Chapter 6 is survivable. The manual is on the machine, and it is complete.',
    },
    {
      kind: 'quiz',
      id: 'm2-copy-keeps-the-letters',
      question:
        'A script lists as `-rwxr-xr-x`. You copy it with `cp`. What do the first ten characters of the copy show?',
      options: [
        '`-rw-r--r--`, because a new file is never made runnable',
        '`----------`, until you set them yourself',
        '`drwxr-xr-x`, because a copy is made as a directory first',
        '`-rwxr-xr-x`, the same as the file it came from',
      ],
      answer: 3,
      explain:
        'A copy takes the permission bits of its source. The copy of a script you can run is a script you can run.',
    },
    {
      kind: 'quiz',
      id: 'm2-a-copy-is-yours',
      question:
        'You copy a file owned by `root` into a directory of your own. `ls -l` on the copy shows which owner?',
      options: [
        '`root`, because a copy carries everything the original had',
        'You, because a copy is a new file and you are the one who made it',
        'Nobody, until somebody claims it',
        '`root`, until you are given permission to take it',
      ],
      answer: 1,
      explain:
        'This is where `cp` and `mv` differ. A move is the same file under a new name, so it keeps its owner. A copy is a new file.',
    },
    {
      kind: 'quiz',
      id: 'm2-put-it-back',
      question:
        'You ran `echo done > notes.txt` on a file holding a week of work. That morning you had run `cp notes.txt notes.bak`. What puts it back?',
      options: [
        '`cp notes.bak notes.txt`',
        '`cp notes.txt notes.bak`',
        '`touch notes.txt`',
        '`rm notes.txt`',
      ],
      answer: 0,
      explain:
        'The second one would finish the job by copying the ruined file over your only good version. Read the order before you press Enter.',
    },
    {
      kind: 'quiz',
      id: 'm2-name-it-properly',
      question:
        '`file holiday.txt` reports that it is a PNG image. Which single command leaves you with one file, correctly named?',
      options: [
        '`cp holiday.txt holiday.png`',
        '`touch holiday.png`',
        '`mv holiday.txt holiday.png`',
        '`file -n holiday.png`',
      ],
      answer: 2,
      explain:
        'Copying would leave you with two files and the wrong name still there. Renaming is what you meant, and it is one command.',
    },
    {
      kind: 'quiz',
      id: 'm2-take-the-whole-path-back',
      question:
        'You built `reports/2026/q1` with one command and put a file in `q1`. Which single command removes all three directories?',
      options: ['`rmdir reports`', '`rmdir -p reports/2026/q1`', '`rm -r reports`', '`rm reports`'],
      answer: 2,
      explain:
        'Both `rmdir` answers refuse, because something is inside. That refusal is the reason `rmdir` is the safe one.',
    },
    {
      kind: 'quiz',
      id: 'm2-what-the-dots-mean',
      question:
        'The synopsis for `rm` reads `rm [OPTION]... FILE...`. What does the second set of dots tell you?',
      options: [
        'The name may be shortened if it is long',
        'The file has to exist already',
        'There are more options than the page lists',
        'You may name more than one file in the same command',
      ],
      answer: 3,
      explain:
        'Dots after a word mean "more of these are allowed". Square brackets around one mean it is optional.',
    },
    {
      kind: 'quiz',
      id: 'm2-counting-across-a-pattern',
      question:
        'A directory holds `a.log` and `b.log`, one line each. What does `wc -l *.log` print?',
      options: [
        'A single line reading `2`',
        'One line per file, then a third line totalling them',
        'One line per file, and nothing else',
        'An error, because `wc` takes one file',
      ],
      answer: 1,
      explain:
        'The shell handed `wc` two names, so `wc` counted both and added a total. It never saw the pattern.',
    },
    {
      kind: 'quiz',
      id: 'm2-rename-where-you-may-not-write',
      question:
        'You own a file, and it sits in a directory owned by `root` that you may not write. Can you rename it?',
      options: [
        'Yes — you own the file, so its name is yours to change',
        'No — a name lives in the directory, and you may not change that list',
        'Only if the file itself has a `w` for you',
        'Only when you are in the same group as `root`',
      ],
      answer: 1,
      explain:
        'Renaming and deleting are the same kind of act: both edit the directory’s list of names. `ls -ld` tells you whether you may.',
    },
    {
      kind: 'quiz',
      id: 'm2-newest-line-of-a-copy',
      question:
        'A log has 500 lines. You append one with `>>`, copy the file to `old.log`, then run `tail -n 1 old.log`. What do you see?',
      options: [
        'The line you appended',
        'The first line of the file',
        'All 501 lines',
        'Nothing, because the copy was made before the append',
      ],
      answer: 0,
      explain:
        'The copy was made after the append, so it holds the new line too. `tail` reads from the end, where new lines land.',
    },
    {
      kind: 'quiz',
      id: 'm2-reminder-or-explanation',
      question:
        'You want the full explanation of every option `rm` takes, not a one-line reminder. Which do you run?',
      options: ['`whatis rm`', '`apropos rm`', '`man rm`', '`rm --help`'],
      answer: 2,
      explain:
        '`--help` is the reminder and the manual is the explanation. `whatis` gives you one line, and `apropos` searches those lines.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-ask-cp-itself',
      prompt:
        'You need `cp` to take a whole directory and cannot recall the option. Ask the command itself for its short reminder.',
      answer: 'cp --help',
      accept: ['^cp --help$'],
      reject: ['man cp', 'cp -h', 'whatis cp', 'apropos copy', 'help cp'],
      explain:
        'Every command carries this. It is the fastest answer when you already know the command and want one flag.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-full-page-for-rmdir',
      prompt:
        'You want to know exactly when `rmdir` refuses, in full rather than in one line. Open its manual page.',
      answer: 'man rmdir',
      accept: ['^man rmdir$', '^man 1 rmdir$'],
      reject: ['rmdir --help', 'whatis rmdir', 'apropos rmdir', 'rmdir', 'help rmdir'],
      explain:
        'Section 1 is commands. The page tells you it removes an empty directory, which is the whole of when it refuses.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-count-the-spare',
      prompt: 'Count the lines in your spare copy, `report.bak`.',
      answer: 'wc -l report.bak',
      accept: ['^wc -l report\\.bak$'],
      reject: ['wc report.bak', 'wc -l report.txt', 'wc -w report.bak', 'cat report.bak'],
      explain:
        'Counting the copy rather than the original is how you check a backup is what you think it is.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-collect-the-logs',
      prompt:
        'Move every file ending in `.log` into the existing directory `archive`, written so that a missing `archive` refuses rather than renaming anything.',
      answer: 'mv *.log archive/',
      accept: ['^mv \\*\\.log archive/$'],
      reject: ['mv *.log archive', 'cp *.log archive/', 'mv * .log archive/', 'mv archive/ *.log'],
      explain:
        'The pattern names the files and the slash names the destination as a directory. Both halves matter.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-may-i-delete-here',
      prompt:
        'Before removing anything from `/var/www`, show that directory’s own line so you can see whether you are allowed.',
      answer: 'ls -ld /var/www',
      accept: ['^ls -ld /var/www$', '^ls -dl /var/www$'],
      reject: ['ls -l /var/www', 'ls /var/www', 'ls -ld /var/www/html', 'ls -a /var/www'],
      explain:
        'Without `-d` you get what is inside, which is the one thing that cannot answer the question.',
    },
    {
      kind: 'command',
      id: 'm2-cmd-last-two-of-a-copy',
      prompt: 'Show the last two lines of the copy you made, `old.log`.',
      answer: 'tail -n 2 old.log',
      accept: ['^tail -n 2 old\\.log$', '^tail -2 old\\.log$'],
      reject: ['head -n 2 old.log', 'tail old.log', 'tail -n 2', 'cat old.log'],
      explain:
        'A log grows downwards, so the end is the newest part. `-n` is how many lines you want from it.',
    },
  ],
  lab: {
    /*
     * Nothing in the course has mentioned this directory. It holds one file
     * the learner did not make, in a directory they cannot write — so the exam
     * opens on the Chapter 6 question and is answered with Chapter 4 reading.
     */
    cwd: '/var/www/html',
    brief:
      'You have been dropped into a directory nobody has mentioned, holding a file that is not yours. Work out what you are allowed to do here, take a copy somewhere you can work, and put right what you break. Nothing below tells you which command to use.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'm2-lab-where-am-i',
        text: 'Find out which directory you have landed in',
        check: ({ output }) => outputContains(output, '/var/www/html'),
      },
      {
        id: 'm2-lab-what-is-here',
        text: 'Show the one file here with its owner and permissions',
        check: ({ output }) =>
          outputContains(output, 'index.html') && outputContains(output, 'root'),
      },
      {
        // The composition: Chapter 6 says the directory decides, Chapter 4
        // taught the reading that shows it.
        id: 'm2-lab-who-owns-the-place',
        text: 'Show this directory’s own line, rather than what is inside it',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \.$/) && outputContains(output, 'drwxr-xr-x'),
      },
      {
        id: 'm2-lab-be-refused',
        text: 'Try to remove `index.html`, and read the refusal you were expecting',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'm2-lab-take-a-copy',
        text: 'Copy it into a `practice` directory in your home, making that directory if you need to',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/index.html'),
      },
      {
        id: 'm2-lab-make-it-yours',
        text: 'Go there and give the copy the name `home.html`, leaving nothing called `index.html`',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/home.html') &&
          !pathExists(shell, '/home/ash/practice/index.html'),
      },
      {
        id: 'm2-lab-protect-it',
        text: 'Make a spare copy of it called `home.bak` before you touch it',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/home.bak', 'it works'),
      },
      {
        id: 'm2-lab-ruin-it',
        text: 'Write over `home.html` so that it holds only the line `broken`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/practice/home.html', 'broken') &&
          !fileContains(shell, '/home/ash/practice/home.html', 'it works'),
      },
      {
        id: 'm2-lab-put-it-right',
        text: 'Put the original contents back from your spare copy',
        check: ({ shell }) => fileContains(shell, '/home/ash/practice/home.html', 'it works'),
      },
      {
        id: 'm2-lab-tidy-up',
        text: 'Make `one.tmp` and `two.tmp`, then remove both with a single pattern, leaving the rest alone',
        check: ({ shell }) =>
          !pathExists(shell, '/home/ash/practice/one.tmp') &&
          !pathExists(shell, '/home/ash/practice/two.tmp') &&
          isFileAt(shell, '/home/ash/practice/home.html') &&
          isFileAt(shell, '/home/ash/practice/home.bak'),
      },
    ],
    solution: [
      'pwd',
      'ls -l',
      'ls -ld .',
      'rm index.html',
      'mkdir -p ~/practice',
      'cp index.html ~/practice/',
      'cd ~/practice',
      'mv index.html home.html',
      'cp home.html home.bak',
      'echo broken > home.html',
      'cp home.bak home.html',
      'touch one.tmp two.tmp',
      'rm *.tmp',
    ],
  },
};

export default milestone;
