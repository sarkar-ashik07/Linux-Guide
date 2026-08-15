import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The chapter's failure-case ending, matching Chapters 5, 6, 7 and 8.
 *
 * "Permission denied" has been appearing since Chapter 3 and the learner has
 * been given one more piece of the answer each time. This gathers all of them
 * into a routine that works: four questions, in order, each with a command.
 *
 * The setuid section is here because it is the one thing a long listing can
 * show that Chapter 4 could not explain, and because it makes the "you may not
 * give a file away" rule from lesson 2 land properly.
 */
export default defineLesson({
  slug: 'diagnosing-a-refusal',
  title: 'Diagnosing a refusal',
  summary:
    'Work out exactly why something was refused, in four questions, and meet the one letter in a listing you have not seen explained.',
  minutes: 11,
  objectives: [
    'Diagnose a refusal in a fixed order',
    'Tell a file problem from a directory problem',
    'Read a mode with `stat` as well as `ls -l`',
    'Recognise a program that runs as somebody else',
  ],
  read: [
    {
      type: 'paragraph',
      text: '"Permission denied" has followed you since Chapter 3. You now have every piece needed to answer it properly, so here is the routine.',
    },
    { type: 'heading', text: 'Four questions, in order' },
    {
      type: 'table',
      headers: ['Ask', 'With', 'If that is the problem'],
      rows: [
        [
          'Who am I, and in which groups?',
          '`whoami`, `groups`',
          'You were looking at the wrong three letters',
        ],
        ['What are the file’s letters?', '`ls -l <file>`', '`chmod` it, if you own it'],
        [
          'What are the **directory’s** letters?',
          '`ls -ld <dir>`',
          'Creating or deleting needs `w` there',
        ],
        [
          'Does this genuinely need root?',
          '`sudo <command>`',
          'Elevate one command, not a session',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: 'Work down, not across. Most refusals are answered by question two or three, and reaching for the fourth first is the habit lesson 3 warned about.',
    },
    { type: 'heading', text: 'The file or the directory' },
    {
      type: 'paragraph',
      text: 'Chapter 6 taught that deleting is a change to the directory, not to the file. That is the distinction people miss most often.',
    },
    {
      type: 'table',
      headers: ['What you are doing', 'What must allow it'],
      rows: [
        ['Reading a file', '`r` on the file'],
        ['Changing a file’s contents', '`w` on the file'],
        ['Running a file', '`x` on the file'],
        ['Creating, deleting or renaming', '`w` on the **directory**'],
        ['Entering a directory at all', '`x` on the directory'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The last row catches people. A directory without `x` cannot be entered, so nothing inside it can be reached — however open the files themselves are.',
    },
    { type: 'heading', text: 'A closer look than `ls -l`' },
    {
      type: 'paragraph',
      text: '`stat` shows the same facts with the number and the letters side by side, which is useful when you are about to type a `chmod`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ stat /etc/shadow',
        '  File: /etc/shadow',
        '  Size: 76\tBlocks: 8\tIO Block: 4096\tregular file',
        'Access: (00640/-rw-r-----)  Uid: (root)   Gid: (shadow)',
        'Modify: 2026-08-14 05:14:00.000000000 +0000',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`640` and `-rw-r-----` are the same statement twice. Owner `root`, group `shadow` — and `groups` says you are in neither.',
    },
    { type: 'heading', text: 'The letter you have not been told about' },
    {
      type: 'paragraph',
      text: 'Chapter 4 taught you nine letters and one at the front. There is a tenth thing a listing can show, and it explains something odd.',
    },
    {
      type: 'paragraph',
      text: 'Changing your password rewrites `/etc/shadow`, which only root may write. Yet an ordinary user can change their own password. Look at the program that does it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l /usr/bin/passwd',
        '-rwsr-xr-x  1 root      root           4 Aug 14 05:14 /usr/bin/passwd',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'There is an `s` where the owner’s `x` should be. That marks a program which runs as **its owner** rather than as whoever started it.',
    },
    {
      type: 'paragraph',
      text: 'So when you run `passwd`, it runs as root for as long as it takes to change your password, and then stops. That is how a narrow piece of root access is handed out safely.',
    },
    {
      type: 'note',
      text: 'This is why lesson 2 said you may not give a file away. If you could write a program and then hand it to root, that `s` would turn it into a way to become root.',
    },
    {
      type: 'paragraph',
      text: 'They are worth being able to list. Each one is a small, deliberate hole in the permission system.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ lsuid',
        '/usr/bin/mount',
        '/usr/bin/passwd',
        '/usr/bin/sudo',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`sudo` is on that list, which is the answer to a question you may already have had. Elevating needs root, and `sudo` is itself a program that runs as root.',
    },
    { type: 'heading', text: 'Putting it together' },
    {
      type: 'paragraph',
      text: 'A worked example. You cannot delete a file in `/etc`, and the file itself looks readable.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -ld /etc',
        'drwxr-xr-x  2 root      root        4096 Aug 14 05:14 /etc',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Owner `root`, group `root`, and you are neither — so the last three apply: `r-x`. You may list it and enter it. There is no `w`, so you may not add or remove names.',
    },
    {
      type: 'paragraph',
      text: 'Question three answered it, and no amount of `chmod` on the file would have helped. That is the whole value of asking in order.',
    },
  ],
  commands: [
    { command: 'stat <file>', description: 'Show the mode as a number and as letters' },
    { command: 'ls -ld <directory>', description: 'Check the directory rather than its contents' },
    { command: 'lsuid', description: 'List programs that run as their owner' },
    { command: 'id', description: 'Show your account and every group id at once' },
  ],
  drills: [
    {
      id: 'stat-a-file',
      prompt: 'Show the mode of `/etc/shadow` as a number and as letters together.',
      answer: 'stat /etc/shadow',
      accept: ['^stat /etc/shadow$'],
      reject: ['ls -l /etc/shadow', 'cat /etc/shadow', 'stat /etc', 'umask /etc/shadow'],
      hint: 'One word, then the path.',
      explain: 'It prints `00640` beside `-rw-r-----`, which is the same fact written twice.',
    },
    {
      id: 'check-the-directory',
      prompt:
        'You cannot delete a file in `/etc`. Show the line that explains why, rather than the file’s.',
      answer: 'ls -ld /etc',
      accept: ['^ls -ld /etc$', '^ls -dl /etc$'],
      reject: ['ls -l /etc', 'ls /etc', 'stat /etc/hostname', 'ls -l /etc/hostname'],
      hint: 'Deleting changes the directory, so look at the directory.',
      explain:
        'No `w` in the last three letters. Nothing you do to the file itself would change that.',
    },
    {
      id: 'list-setuid',
      prompt: 'List the programs on this machine that run as their owner rather than as you.',
      answer: 'lsuid',
      accept: ['^lsuid$'],
      reject: ['ls -l /usr/bin', 'getcap', 'lsuid /usr/bin', 'find / -perm 4755'],
      hint: 'One word. The name is short for "list set-user-id".',
      explain: 'Three of them, and `sudo` is one — which is how elevating is possible at all.',
    },
    {
      id: 'full-identity',
      prompt: 'Show your account and every group you belong to, with their numbers.',
      answer: 'id',
      accept: ['^id$'],
      reject: ['whoami', 'groups', 'id -u', 'cat /etc/passwd'],
      hint: 'Two letters. It is `whoami` and `groups` in one line, with the numbers.',
      explain: 'The numbers are what the machine actually compares. The names are printed for you.',
    },
  ],
  lab: {
    brief:
      'Diagnose two refusals properly, then find the programs that are allowed to break the rules.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch9-l5-identity',
        text: 'Start where the routine starts: show your account and your groups with their numbers',
        check: ({ line, output }) =>
          commandMatches(line, /^id$/) && outputContains(output, 'uid=1000(ash)'),
      },
      {
        id: 'ch9-l5-stat',
        text: 'Show the mode of `/etc/shadow` as a number and as letters',
        check: ({ output }) => outputContains(output, '00640'),
      },
      {
        id: 'ch9-l5-directory',
        text: 'Show why you cannot remove anything from `/etc`, using the directory’s own line',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \/etc$/) && outputContains(output, 'drwxr-xr-x'),
      },
      {
        id: 'ch9-l5-setuid-listing',
        text: 'Show the long listing of `/usr/bin/passwd` and find the `s`',
        check: ({ output }) => outputContains(output, '-rwsr-xr-x'),
      },
      {
        id: 'ch9-l5-setuid-list',
        text: 'List every program on the machine that runs as its owner',
        check: ({ line, output }) =>
          commandMatches(line, /^lsuid$/) && outputContains(output, '/usr/bin/sudo'),
      },
      {
        id: 'ch9-l5-elevate',
        text: 'Read the password file that only root may open',
        check: ({ output }) => outputContains(output, 'rounds=656000'),
      },
    ],
    solution: [
      'id',
      'stat /etc/shadow',
      'ls -ld /etc',
      'ls -l /usr/bin/passwd',
      'lsuid',
      'sudo cat /etc/shadow',
    ],
  },
  quiz: [
    {
      id: 'ch9-l5-which-question',
      question:
        'You cannot create a file in a directory, though the files already in it are readable. Which question answers it?',
      options: [
        'What are the file’s letters?',
        'What are the directory’s letters?',
        'Which groups am I in?',
        'Does this need root?',
      ],
      answer: 1,
      explain:
        'Creating and deleting change the directory’s list of names, so `w` there is what decides.',
    },
    {
      id: 'ch9-l5-no-x-on-directory',
      question: 'A directory has `r--` for you. What can you actually do?',
      options: [
        'Read every file in it',
        'List the names, but not enter it or reach anything inside',
        'Nothing at all',
        'Enter it, but not list what is there',
      ],
      answer: 1,
      explain:
        '`x` on a directory is what lets you go through it. Without it, the files inside are unreachable however open they are.',
    },
    {
      id: 'ch9-l5-what-s-means',
      question: 'What does an `s` where the owner’s `x` should be tell you?',
      options: [
        'The file is a shortcut to another program',
        'The file may only be run by root',
        'The file is shared between several users',
        'The program runs as its owner, not as whoever started it',
      ],
      answer: 3,
      explain:
        'It is how `passwd` writes a file only root may write. Each one is a deliberate hole in the system.',
    },
    {
      id: 'ch9-l5-why-not-give-away',
      question: 'How does that letter explain why you may not give a file away?',
      options: [
        'Because a file with `s` cannot be moved between owners',
        'Because giving a program to root would make it run as root',
        'Because ownership is stored inside the program itself',
        'Because `s` files must belong to the group `root`',
      ],
      answer: 1,
      explain:
        'Write a program, set that bit, hand it to root, run it — and you would be root. Hence the rule in lesson 2.',
    },
  ],
  recap: {
    points: [
      'Diagnose in order: who am I, the file’s letters, the **directory’s** letters, then root.',
      'Reading, changing and running need permission on the file; creating and deleting need `w` on the directory.',
      '`x` on a directory is what lets you pass through it at all.',
      '`stat` shows the mode as a number and as letters, which helps before a `chmod`.',
      'An `s` in place of `x` means the program runs as its owner — `lsuid` lists them.',
    ],
    homework:
      'On your own machine, run `ls -l /usr/bin/passwd` and find the `s`. Then pick a refusal you have hit before and work down the four questions until you can say which one answered it.',
  },
});
