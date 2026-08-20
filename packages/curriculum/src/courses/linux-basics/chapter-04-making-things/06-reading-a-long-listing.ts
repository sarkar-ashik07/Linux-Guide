import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The oldest unpaid debt in the course.
 *
 * `ls -l` has been on screen since Chapter 1, and five separate lessons have
 * told the learner that a later chapter would explain it. By now they own
 * files of their own, they have been refused twice, and they have every piece
 * needed to read the line — so it is explained here.
 *
 * **Reading only.** Changing permissions is a different skill with real
 * consequences, and it stays in Chapter 9. Reading is enough to predict every
 * refusal they have met, which is the whole point.
 *
 * The payoff is the pair at the end: `/var/log/auth.log` and `/etc/shadow`
 * carry identical permission letters, and Chapter 3 let them read one and
 * refused the other. The group column is the entire difference, and nothing
 * before this lesson could have explained it.
 */
export default defineLesson({
  slug: 'reading-a-long-listing',
  title: 'Reading a long listing',
  summary:
    'Since Chapter 1 you have been told to ignore the columns in ls -l. Here is what every one of them means.',
  minutes: 10,
  objectives: [
    'Name the parts of a line in `ls -l`',
    'Tell a file, a directory and a link apart at a glance',
    'Read the nine letters and say who may do what',
    'Explain a "Permission denied" you have already met',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every chapter so far has shown you `ls -l` and told you to ignore most of it. You have the pieces now, so here is the whole line.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l lab',
        'total 16',
        '-rwxr-xr-x  1 ash       ash           59 Aug 14 05:14 backup.sh',
        '-rw-r--r--  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'lrwxrwxrwx  1 ash       ash           30 Aug 14 05:14 readme -> /home/ash/notes/shell-notes.md',
        '-rw-r--r--  1 ash       ash          180 Aug 14 05:14 servers.csv',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Seven columns, always in the same order. Take one line and read it left to right.',
    },
    {
      type: 'table',
      headers: ['Column', 'In `-rw-r--r-- 1 ash ash 50 Aug 14 05:14 deploy.sh`'],
      rows: [
        ['Type and permissions', '`-rw-r--r--`'],
        ['Links', '`1` — leave this one alone for now'],
        ['Owner', '`ash`'],
        ['Group', '`ash`'],
        ['Size in bytes', '`50`'],
        ['Last changed', '`Aug 14 05:14`'],
        ['Name', '`deploy.sh`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'You already know three of those. The size was Lesson 2, the date was Lesson 2, and the name is the name.',
    },
    { type: 'heading', text: 'The first character' },
    {
      type: 'paragraph',
      text: 'The very first character is not a permission. It says what kind of thing this is.',
    },
    {
      type: 'table',
      headers: ['Character', 'What it is'],
      rows: [
        ['`-`', 'An ordinary file'],
        ['`d`', 'A directory'],
        ['`l`', 'A link, pointing somewhere else'],
      ],
    },
    {
      type: 'paragraph',
      text: 'In the listing above, `readme` starts with `l` and shows an arrow to where it points. That is the same shortcut idea you met at the top of the tree in Chapter 3.',
    },
    { type: 'heading', text: 'Nine letters, three groups of three' },
    {
      type: 'paragraph',
      text: 'After the first character come nine more. They are three groups of three, and each group is about different people.',
    },
    {
      type: 'terminal',
      caption: 'The same nine letters, split up',
      lines: [
        '-  rwx  r-x  r-x',
        '│   │    │    │',
        '│   │    │    └─ everyone else',
        '│   │    └────── people in the group',
        '│   └─────────── the owner',
        '└─────────────── the type',
      ],
    },
    {
      type: 'paragraph',
      text: 'Each group of three is always in the same order, and each letter means one thing.',
    },
    {
      type: 'table',
      headers: ['Letter', 'On a file it means'],
      rows: [
        ['`r`', 'May read it'],
        ['`w`', 'May change it'],
        ['`x`', 'May run it as a program'],
        ['`-`', 'May not do that'],
      ],
    },
    {
      type: 'note',
      text: 'A dash never means "unknown". It means "no". Reading a listing is a matter of ticking off letters that are there and dashes that are not.',
    },
    { type: 'heading', text: 'Two files, one difference' },
    {
      type: 'paragraph',
      text: 'Look again at those two scripts. Both belong to `ash`, both are shell scripts, and their permissions are not the same.',
    },
    {
      type: 'table',
      headers: ['File', 'Owner', 'Group', 'Everyone'],
      rows: [
        [
          '`backup.sh` — `-rwxr-xr-x`',
          '`rwx` read, change, run',
          '`r-x` read, run',
          '`r-x` read, run',
        ],
        ['`deploy.sh` — `-rw-r--r--`', '`rw-` read, change', '`r--` read', '`r--` read'],
      ],
    },
    {
      type: 'paragraph',
      text: '`backup.sh` can be run. `deploy.sh` cannot, by anybody, because there is no `x` anywhere in its nine letters. It is a program that is not allowed to be a program.',
    },
    {
      type: 'note',
      text: 'That is a real and common mistake. A script that will not run, when the file is plainly right there, is nearly always this.',
    },
    { type: 'heading', text: 'Which group of three applies to you' },
    {
      type: 'paragraph',
      text: 'Only one of the three ever applies. Linux checks them in order and stops at the first one that fits.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Are you the owner? Then the first three apply, and the rest are ignored.',
        'Otherwise, are you in the group? Then the middle three apply.',
        'Otherwise the last three apply.',
      ],
    },
    {
      type: 'warning',
      text: 'It stops at the first match, so being the owner can leave you with **less** access than a stranger. A file marked `----rw-rw-` gives its owner nothing at all.',
    },
    { type: 'heading', text: 'The mystery from Chapter 3' },
    {
      type: 'paragraph',
      text: 'Chapter 3 gave you the other half of this. You are in `ash`, `adm` and `sudo`, and `groups` prints them whenever you forget.',
    },
    {
      type: 'paragraph',
      text: 'It also left you with two files: you read `/var/log/auth.log` and you were refused `/etc/shadow`. Here they are side by side.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l /var/log/auth.log',
        '-rw-r-----  1 syslog    adm          942 Aug 14 05:14 /var/log/auth.log',
        'ash@linux-box:~$ ls -l /etc/shadow',
        '-rw-r-----  1 root      shadow        76 Aug 14 05:14 /etc/shadow',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The nine letters are **identical**. Owner may read and change, the group may read, everyone else gets nothing at all.',
    },
    {
      type: 'paragraph',
      text: 'You are not the owner of either. So the question is the group, and the groups are different: `adm` for one, `shadow` for the other.',
    },
    {
      type: 'paragraph',
      text: 'You are in `adm`, so the middle three apply to `auth.log` and you may read it. You are not in `shadow`, so the last three apply and you get nothing.',
    },
    {
      type: 'note',
      text: 'Chapter 3 could only tell you that one opened and one did not. You can now say exactly why, from the listing alone, without trying either of them.',
    },
    { type: 'heading', text: 'Directories are slightly different' },
    {
      type: 'paragraph',
      text: 'The same three letters mean related but different things on a directory.',
    },
    {
      type: 'table',
      headers: ['Letter', 'On a directory it means'],
      rows: [
        ['`r`', 'May list what is in it'],
        ['`w`', 'May add or remove things in it'],
        ['`x`', 'May go into it, and reach through it'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is why `/root` refused you in Chapter 3. Its last three letters are all dashes, so anybody who is not root cannot even look.',
    },
    {
      type: 'note',
      text: 'Reading these is a skill on its own, and it is the half that keeps you safe. Changing them is Chapter 9, once you can predict what a change would do.',
    },
  ],
  commands: [
    { command: 'ls -l <path>', description: 'List with type, permissions, owner and size' },
    { command: 'groups', description: 'Show which groups you are in' },
  ],
  drills: [
    {
      id: 'list-logs-with-owners',
      prompt: 'List `/var/log` so that the owner and permissions of each file are showing.',
      answer: 'ls -l /var/log',
      accept: ['^ls -l /var/log$'],
      reject: ['ls /var/log', 'ls -a /var/log', 'ls -l', 'cat /var/log', 'ls -lh'],
      hint: 'The long listing, then the directory holding the logs.',
      explain:
        'Two of those logs are owned by `syslog` and grouped to `adm`. That is the reason you can open them at all.',
    },
    {
      id: 'show-my-groups',
      prompt: 'Find out which groups you belong to.',
      answer: 'groups',
      accept: ['^groups$'],
      reject: ['group', 'whoami', 'id -g', 'cat /etc/group', 'members'],
      hint: 'One word, and it is the plural of the thing you are asking about.',
      explain:
        'Being in `adm` is what lets you read the logs. Membership is decided by the administrator, not by you.',
    },
    {
      id: 'inspect-one-file',
      prompt: 'Show the permissions of the single file `/etc/shadow`.',
      answer: 'ls -l /etc/shadow',
      accept: ['^ls -l /etc/shadow$'],
      reject: ['cat /etc/shadow', 'ls /etc/shadow', 'ls -l /etc', 'file /etc/shadow'],
      hint: 'The long listing works on one file, not only on a directory.',
      explain:
        'You may look at the line without being allowed to open the file. Permissions guard the contents, not the listing.',
    },
  ],
  lab: {
    brief:
      'Read the listing instead of running the file. By the end you should be able to say who may do what, and why one file in Chapter 3 opened and another did not.',
    objectives: [
      {
        id: 'saw-the-scripts',
        text: 'List your `lab` directory in long form, so the permissions are showing',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l (~\/)?lab$/) && outputContains(output, 'backup.sh'),
      },
      {
        id: 'found-my-groups',
        text: 'Show which groups you are in',
        check: ({ line, output }) =>
          commandMatches(line, /^groups$/) && outputContains(output, 'adm'),
      },
      {
        id: 'compared-the-two',
        text: 'Show the permissions of `/var/log/auth.log` without opening it',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l \/var\/log\/auth\.log$/) && outputContains(output, 'adm'),
      },
      {
        id: 'saw-the-other-one',
        text: 'Show the permissions of `/etc/shadow`, and notice its group is different',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l \/etc\/shadow$/) && outputContains(output, 'shadow'),
      },
      {
        id: 'confirmed-the-refusal',
        text: 'Now try to read `/etc/shadow` and confirm the listing predicted the answer',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        // Stating the finding, rather than the listing merely being on screen.
        id: 'named-the-group',
        text: 'Say which group lets you read `auth.log` — `echo` its name',
        check: ({ line }) => commandMatches(line, /^echo adm$/),
      },
    ],
    // `cat /etc/shadow` is refused on purpose: the refusal is the lesson.
    solution: [
      'ls -l lab',
      'groups',
      'ls -l /var/log/auth.log',
      'ls -l /etc/shadow',
      'cat /etc/shadow',
      'echo adm',
    ],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'first-character',
      question: 'A line in `ls -l` begins with `d`. What is it?',
      options: [
        'A file that can be deleted',
        'A directory',
        'A file owned by the administrator',
        'A file that has been changed today',
      ],
      answer: 1,
      explain:
        'The first character is the type, not a permission. `-` is a file, `d` is a directory and `l` is a link.',
    },
    {
      id: 'three-groups',
      question:
        'In `-rw-r--r--`, which three letters apply to you if you are not the owner and not in the group?',
      options: [
        'The first three, `rw-`',
        'The middle three, `r--`',
        'The last three, `r--`',
        'All nine apply to everybody',
      ],
      answer: 2,
      explain:
        'Owner first, then group, then everyone else. Linux stops at the first one that fits you, and only that one applies.',
    },
    {
      id: 'no-x-anywhere',
      question: 'A shell script shows `-rw-r--r--` and will not run. Why?',
      options: [
        'There is no `x` in its permissions, so nobody may run it',
        'Shell scripts cannot be run from a home directory',
        'The file is owned by the wrong user',
        'It needs to be renamed to end in `.sh`',
      ],
      answer: 0,
      explain:
        'The file is fine and the contents are fine. It has not been marked runnable, which is the single most common reason a script refuses.',
    },
    {
      id: 'same-letters-different-group',
      question:
        '`/var/log/auth.log` and `/etc/shadow` both show `-rw-r-----`, yet you may read one and not the other. What decides it?',
      options: [
        'The size of the file',
        'The directory each one is in',
        'The group each file belongs to, and which groups you are in',
        'The owner, since one is owned by root',
      ],
      answer: 2,
      explain:
        'You are in `adm` and not in `shadow`. Identical letters, different groups, opposite answers.',
    },
  ],
  recap: {
    points: [
      'The first character is the type: `-` file, `d` directory, `l` link.',
      'The next nine are three groups of three: owner, group, everyone else.',
      '`r` read, `w` change, `x` run. A dash means "no".',
      'Only one group of three applies to you — the first one that fits.',
      'A script with no `x` anywhere will not run, however correct its contents.',
      'The owner and group columns are why one file opens and another refuses.',
    ],
    homework:
      'On your own machine, run `ls -l` in your home directory. Read three lines out loud: the type, the owner, and what you are allowed to do. Then run `groups` and see which sets of people you belong to.',
  },
});
