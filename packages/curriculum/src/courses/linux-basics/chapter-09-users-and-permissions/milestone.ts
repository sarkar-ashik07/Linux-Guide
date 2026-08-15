import { commandMatches, errorContains, isExecutableAt, outputContains } from '../../../checks';
import type { MilestoneInput } from '../../../types';

/**
 * The gate at the end of Chapters 7, 8 and 9.
 *
 * These three compose better than any other run in the course. Searching finds
 * things, pipelines summarise them, and permissions explain why half of what
 * you find is closed to you — so an item can ask about all three without
 * feeling assembled.
 *
 * Every item needs more than one of them. "Why did a recursive search skip
 * part of the tree" is Chapter 7 and Chapter 9 together; "what does a pipeline
 * do with a refusal" is Chapter 8 and Chapter 9. Anything one chapter could
 * have asked belongs in that chapter's test.
 *
 * The terminal stage starts in `/var/spool`, which nothing has mentioned and
 * which the learner cannot write to. Milestone 1 used `/usr/share/doc` and
 * Milestone 2 used `/var/www/html`, so this is a third unfamiliar place.
 */
const milestone: MilestoneInput = {
  title: 'Milestone: finding, joining and permitting',
  intro:
    'This exam covers Chapters 7, 8 and 9 at once. Every question needs more than one of them. It ends in a terminal, in a directory nobody has mentioned, where the first thing you try will be refused.',
  items: [
    {
      kind: 'quiz',
      id: 'm3-incomplete-search',
      question:
        'A recursive search prints results and two "Permission denied" lines. What have you actually established?',
      options: [
        'That the text is nowhere on the machine',
        'That the search covered everything it was pointed at',
        'That the results are only from the parts you were allowed to read',
        'That the two named files are empty',
      ],
      answer: 2,
      explain:
        'A search is only as complete as your access. Those two lines are the boundary of what it could see.',
    },
    {
      kind: 'quiz',
      id: 'm3-refusals-in-a-pipeline',
      question:
        'You run `find / -name "*.conf" 2> /dev/null | wc -l`. What have you thrown away along with the noise?',
      options: [
        'Some of the matching file names',
        'The count itself, which now includes errors',
        'Nothing — errors never reach `wc` anyway',
        'The warning that parts of the machine were unreadable',
      ],
      answer: 3,
      explain:
        'The count is honest about what was found and silent about what was never searched. That is the cost of the tidy output.',
    },
    {
      kind: 'quiz',
      id: 'm3-why-search-missed-it',
      question:
        'You search your whole home directory for a file you are certain exists, and find nothing. Which of these would NOT explain it?',
      options: [
        'The pattern was unquoted and the shell expanded it first',
        'The capitals differ from what you typed',
        'A directory on the way lacks `x`, so the search could not pass through it',
        'The file is owned by root, so `find` cannot see its name',
      ],
      answer: 3,
      explain:
        'Listing a name needs `r` on the directory, not ownership of the file. The other three are all real causes.',
    },
    {
      kind: 'quiz',
      id: 'm3-perm-search-meaning',
      question: 'What does `find /usr/bin -perm 4755` look for, and why would you care?',
      options: [
        'Files anybody may write — a mistake worth finding',
        'Files that run as their owner — each one a deliberate hole in the permission system',
        'Directories that cannot be entered',
        'Files larger than 4755 bytes',
      ],
      answer: 1,
      explain:
        'The leading 4 is the bit that shows as `s` in a listing. `passwd` and `sudo` both carry it.',
    },
    {
      kind: 'quiz',
      id: 'm3-tally-the-shells',
      question:
        'You run `cut -d : -f 7 /etc/passwd | sort | uniq -c` on an unfamiliar machine. What question are you answering?',
      options: [
        'How many accounts exist in total',
        'Which accounts may use `sudo`',
        'How many accounts are people rather than programs',
        'Which groups each account belongs to',
      ],
      answer: 2,
      explain:
        'Field 7 is the login program. Counting `nologin` against `/bin/bash` separates the programs from the humans.',
    },
    {
      kind: 'quiz',
      id: 'm3-pipeline-needs-sudo',
      question: 'A pipeline reading a root-only file gives nothing. Where does `sudo` belong?',
      options: [
        'In front of the whole line, covering every stage',
        'At the end, after the last stage',
        'In front of the stage that reads the file',
        'It cannot be used inside a pipeline at all',
      ],
      answer: 2,
      explain:
        'It elevates one command. The stage that is refused is the one that needs it, and the rest run as you.',
    },
    {
      kind: 'quiz',
      id: 'm3-search-then-fix',
      question:
        'A search turns up three scripts you own showing `-rw-r--r--`. What is stopping them running, and what fixes it?',
      options: [
        'Their owner is wrong — use `chown`',
        'They lack `x` — use `chmod u+x`',
        'They are in the wrong directory — move them',
        'They need root — run them with `sudo`',
      ],
      answer: 1,
      explain:
        'Nothing about the contents or the location. One missing letter, and one command that adds it.',
    },
    {
      kind: 'quiz',
      id: 'm3-grep-refused',
      question: 'Why does `grep -r password /etc` print refusals for some files but not others?',
      options: [
        'Those files are binary rather than text',
        'They are larger than `grep` will open',
        'They are owned by a group you are in',
        'It refuses anything it cannot read, exactly as `cat` would',
      ],
      answer: 3,
      explain:
        'A recursive search obeys the same permissions as any other read. `/etc/shadow` is the usual example.',
    },
    {
      kind: 'quiz',
      id: 'm3-directory-blocks-both',
      question:
        'A directory gives you `r--`. What happens when you search inside it for a file, and why?',
      options: [
        'The search works, because `r` allows listing',
        'The search finds names but cannot go any deeper, because `x` is what lets you pass through',
        'The search is refused entirely, because `r` alone means nothing',
        'The search works only with `sudo`',
      ],
      answer: 1,
      explain:
        '`r` lets you read the list of names. `x` is what lets you go through to anything they refer to.',
    },
    {
      kind: 'quiz',
      id: 'm3-save-what-you-found',
      question:
        'You want a pipeline’s results in a file and its refusals on screen. What do you write on the end?',
      options: [
        '`&> results.txt`',
        '`2> results.txt`',
        '`> results.txt`',
        '`| tee results.txt 2>&1`',
      ],
      answer: 2,
      explain:
        'The plain arrow moves stdout only, which is exactly the split you want — answers filed, problems visible.',
    },
    {
      kind: 'quiz',
      id: 'm3-count-then-decide',
      question:
        'Before opening an unfamiliar log you run `grep -c error` on it and get `0`. What would make that answer untrustworthy?',
      options: [
        'The file being larger than a few thousand lines',
        'The file writing "Error" with a capital, since the search is case-sensitive',
        'The count being taken before the file was read',
        'The log being owned by `syslog`',
      ],
      answer: 1,
      explain: '`-i` is the fix, and it is worth using by habit whenever you search for a word.',
    },
    {
      kind: 'command',
      id: 'm3-cmd-find-runnable',
      prompt:
        'Find every file in `/home/ash/lab` that has been marked runnable, ignoring directories.',
      answer: 'find /home/ash/lab -type f -perm 755',
      accept: ['^find /home/ash/lab -type f -perm 755$', '^find ~/lab -type f -perm 755$'],
      reject: [
        'find /home/ash/lab -perm 755',
        'find /home/ash/lab -type f',
        'ls -l /home/ash/lab',
        'find /home/ash/lab -type d -perm 755',
      ],
      explain:
        'Without `-type f` the directory comes back too, because a directory you can enter is `755` as well.',
    },
    {
      kind: 'command',
      id: 'm3-cmd-tally-shells',
      prompt:
        'Tally the login programs in `/etc/passwd` — field 7 — so the commonest is at the top.',
      answer: 'cut -d : -f 7 /etc/passwd | sort | uniq -c | sort -rn',
      accept: [
        '^cut -d : -f 7 /etc/passwd \\| sort \\| uniq -c \\| sort -rn$',
        '^cut -d : -f 7 /etc/passwd \\| sort \\| uniq -c \\| sort -nr$',
      ],
      reject: [
        'cut -d : -f 7 /etc/passwd | uniq -c | sort -rn',
        'cut -d : -f 1 /etc/passwd | sort | uniq -c | sort -rn',
        'cut -d : -f 7 /etc/passwd | sort | uniq -c',
        'grep nologin /etc/passwd | wc -l',
      ],
      explain: 'It separates the humans from the programs, on any machine, in one line.',
    },
    {
      kind: 'command',
      id: 'm3-cmd-quiet-search',
      prompt:
        'Search the whole machine for anything named `sudoers`, with the refusals thrown away.',
      answer: 'find / -name sudoers 2> /dev/null',
      accept: ['^find / -name sudoers 2> /dev/null$', '^find / -name "sudoers" 2> /dev/null$'],
      reject: [
        'find / -name sudoers > /dev/null',
        'find / -name sudoers',
        'find / -name sudoers &> /dev/null',
        'grep -r sudoers /etc 2> /dev/null',
      ],
      explain: 'Aiming stream 1 at nowhere instead would discard the answer and keep the noise.',
    },
    {
      kind: 'command',
      id: 'm3-cmd-elevate-one-stage',
      prompt:
        'Count how many lines `/etc/shadow` has, given that your own account may not read it.',
      answer: 'sudo cat /etc/shadow | wc -l',
      accept: ['^sudo cat /etc/shadow \\| wc -l$', '^sudo wc -l /etc/shadow$'],
      reject: [
        'cat /etc/shadow | wc -l',
        'sudo chmod 644 /etc/shadow',
        'wc -l /etc/shadow',
        'cat /etc/shadow | sudo wc -l',
      ],
      explain:
        'Elevate the stage that is refused. Changing the file’s mode instead would expose every hash on the machine.',
    },
    {
      kind: 'command',
      id: 'm3-cmd-lock-a-file',
      prompt:
        'Set `keys.txt` so that its owner may read and write it and nobody else may do anything.',
      answer: 'chmod 600 keys.txt',
      accept: ['^chmod 600 keys\\.txt$', '^chmod go-rwx keys\\.txt$'],
      reject: [
        'chmod 644 keys.txt',
        'chmod 700 keys.txt',
        'chmod 660 keys.txt',
        'chmod u+rw keys.txt',
      ],
      explain: '4 + 2 for the owner, then nothing twice. The usual mode for anything private.',
    },
  ],
  lab: {
    /*
     * Nothing has mentioned this directory, and the learner cannot write to
     * it. The exam opens on a refusal they now have four questions for.
     */
    cwd: '/var/spool',
    brief:
      'You have been dropped into a directory nobody has mentioned. Work out where you are and what you may do here, then go and answer three questions about this machine. Nothing below tells you which commands to use.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'm3-lab-where',
        text: 'Find out which directory you have landed in',
        check: ({ output }) => outputContains(output, '/var/spool'),
      },
      {
        id: 'm3-lab-may-i-write',
        text: 'Show this directory’s own line, and see who owns it',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \.$/) && outputContains(output, 'root'),
      },
      {
        id: 'm3-lab-refused',
        text: 'Try to make a file here, and read the refusal you were expecting',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'm3-lab-count-humans',
        text: 'Tally the login programs in `/etc/passwd` so you can see how many accounts are people',
        check: ({ line, output }) => line.includes('uniq -c') && outputContains(output, 'nologin'),
      },
      {
        id: 'm3-lab-find-setuid',
        text: 'Find the programs on this machine that run as their owner',
        check: ({ output }) => outputContains(output, '/usr/bin/sudo'),
      },
      {
        id: 'm3-lab-read-the-locked-file',
        text: 'Read the password file your own account is refused',
        check: ({ output }) => outputContains(output, 'rounds=656000'),
      },
      {
        id: 'm3-lab-fix-a-script',
        text: 'In `~/practice`, copy `~/lab/deploy.sh` and make it runnable',
        check: ({ shell }) => isExecutableAt(shell, '/home/ash/practice/deploy.sh'),
      },
      {
        id: 'm3-lab-run-it',
        text: 'Run it, and see what it says',
        check: ({ output }) => outputContains(output, 'deploying'),
      },
    ],
    solution: [
      'pwd',
      'ls -ld .',
      'touch note.txt',
      'cut -d : -f 7 /etc/passwd | sort | uniq -c | sort -rn',
      'lsuid',
      'sudo cat /etc/shadow',
      'mkdir -p ~/practice',
      'cp ~/lab/deploy.sh ~/practice/',
      'cd ~/practice',
      'chmod u+x deploy.sh',
      './deploy.sh',
    ],
  },
};

export default milestone;
