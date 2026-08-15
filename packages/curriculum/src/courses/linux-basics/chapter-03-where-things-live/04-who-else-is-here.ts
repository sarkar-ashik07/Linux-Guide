import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The lesson that pays off the previous one.
 *
 * Lesson 3 ends on `cat /etc/shadow` being refused and leaves the learner with
 * the fact rather than the reason. It also puts `/etc/passwd` on the screen
 * with its group number labelled, and the log listing in the next lesson shows
 * an `adm` group nobody has explained. Three screens of unexplained nouns.
 *
 * So this is not new material bolted on — it is the explanation of things
 * already in front of them, which is the rule the whole course is built on.
 *
 * It carries no `chmod`, no `sudo` and no `useradd`. A user is a line in a
 * file, a group is a line in another file, and you can look yourself up in
 * both. That is the whole lesson, and it is exactly what Chapter 4 needs
 * before it teaches the nine letters of a long listing.
 */
export default defineLesson({
  slug: 'who-else-is-here',
  title: 'Who else is on this machine',
  summary:
    'Find out who has an account here and which of them are people. Then use the groups you belong to to explain a refusal.',
  minutes: 10,
  objectives: [
    'Read the list of accounts on the machine',
    'Tell a person’s account from a program’s',
    'Find out which groups you are in',
    'Explain why one file opens for you and another does not',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Last lesson ended with a refusal. You ran `cat /etc/shadow` and the machine said no. This lesson is the reason.',
    },
    {
      type: 'paragraph',
      text: 'Linux was built for machines with many people on them at once. Every file belongs to somebody, and every question about permission starts with who you are.',
    },
    { type: 'heading', text: 'Everyone with an account' },
    {
      type: 'paragraph',
      text: 'You have already seen `/etc/passwd`. Look at it again, and this time count the lines rather than reading the fields.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/passwd',
        'root:x:0:0:root:/root:/bin/bash',
        'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
        'bin:x:2:2:bin:/bin:/usr/sbin/nologin',
        'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
        'sshd:x:110:65534::/run/sshd:/usr/sbin/nologin',
        'ash:x:1000:1000:Ash,,,:/home/ash:/bin/bash',
        'backup-svc:x:1001:1001::/home/backup-svc:/bin/bash',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Seven accounts, and only one of them is you. Nobody else is sitting at this machine, so what are the rest?',
    },
    { type: 'heading', text: 'Most accounts are not people' },
    {
      type: 'paragraph',
      text: 'Look at the end of each line. That last part is the program the account gets when it logs in.',
    },
    {
      type: 'paragraph',
      text: 'Yours says `/bin/bash`, which is the shell you have been typing into since Chapter 1. Four of them say `/usr/sbin/nologin`, which is a program whose only job is to refuse.',
    },
    {
      type: 'note',
      text: '`nologin` is how you spot an account that was never meant for a human. `www-data` runs the web server, `sshd` handles connections from other machines. Each gets its own account so that a program can only reach its own files.',
    },
    {
      type: 'paragraph',
      text: 'That is a real design decision, not bookkeeping. If the web server is broken into, the attacker gets what `www-data` can reach — not what you can reach, and not what `root` can.',
    },
    { type: 'heading', text: 'The number is the real name' },
    {
      type: 'paragraph',
      text: 'The first number on each line is the user id. Linux works with that number, not with the name. The name is there so the file is readable by you.',
    },
    {
      type: 'paragraph',
      text: 'Two of them are worth remembering. `root` is **0**, the account with no restrictions at all. The first human account made on a machine is **1000**, and on this one that is you.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ whoami', 'ash', 'ash@linux-box:~$ '],
    },
    { type: 'heading', text: 'Groups' },
    {
      type: 'paragraph',
      text: 'One account at a time is not enough. Several people may need the same log, so Linux lets accounts be gathered into named groups.',
    },
    {
      type: 'paragraph',
      text: 'You listed `/etc/group` last lesson without opening it. Open it now.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/group',
        'root:x:0:',
        'adm:x:4:ash,syslog',
        'sudo:x:27:ash',
        'disk:x:6:',
        'ash:x:1000:',
        'docker:x:998:backup-svc',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A name, a number, and then the members. `adm` holds `ash` and `syslog`. `docker` holds `backup-svc`. Some, like `disk`, have nobody in them at all.',
    },
    {
      type: 'paragraph',
      text: 'You have a group of your own called `ash`, made when the account was made. That is normal: on most machines every user gets a group named after them.',
    },
    {
      type: 'paragraph',
      text: 'Rather than reading the file to find yourself, ask.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ groups', 'ash adm sudo', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: 'Three groups. You can check that against the file you just read: `ash` from your own line, and your name inside the `adm` and `sudo` lines.',
    },
    { type: 'heading', text: 'Now the refusal makes sense' },
    {
      type: 'paragraph',
      text: 'Every file records an owner and a group. `ls -l` has been showing you both since Chapter 1, in the two columns after the letters.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l /etc/passwd',
        '-rw-r--r--  1 root      root         310 Aug 14 05:14 /etc/passwd',
        'ash@linux-box:~$ ls -l /etc/shadow',
        '-rw-r-----  1 root      shadow        76 Aug 14 05:14 /etc/shadow',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Both belong to `root`. The difference is the group beside it: one says `root`, the other says `shadow`.',
    },
    {
      type: 'paragraph',
      text: 'Run `groups` again in your head. You are in `ash`, `adm` and `sudo`. You are not in `shadow`, and there is no line for `shadow` in `/etc/group` holding your name.',
    },
    {
      type: 'note',
      text: 'That is the whole answer. The passwords are kept in a file whose group has no room for you. Nothing was hidden and nothing is broken — you are just not on the list.',
    },
    {
      type: 'paragraph',
      text: 'You cannot yet read the ten letters at the front of those lines, and that is the last piece. Chapter 4 teaches it, and it will make sense quickly now that you know what an owner and a group are.',
    },
    { type: 'heading', text: 'One more, without looking' },
    {
      type: 'paragraph',
      text: 'The next lesson is about the files the machine writes as it runs. One of them is the record of who has logged in.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l /var/log/auth.log',
        '-rw-r-----  1 syslog    adm          942 Aug 14 05:14 /var/log/auth.log',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Owned by `syslog`, group `adm`. You are not `syslog`. But you are in `adm`, so you can read it — and the next lesson has you do exactly that.',
    },
  ],
  commands: [
    { command: 'cat /etc/passwd', description: 'List every account on the machine' },
    { command: 'cat /etc/group', description: 'List every group, and who is in it' },
    { command: 'whoami', description: 'Print the account you are using' },
    { command: 'groups', description: 'Print the groups you belong to' },
    { command: 'ls -l <file>', description: 'Show a file’s owner and group' },
  ],
  drills: [
    {
      id: 'list-the-groups',
      prompt: 'Show every group on this machine, and who belongs to each.',
      answer: 'cat /etc/group',
      accept: ['^cat /etc/group$'],
      reject: ['groups', 'cat /etc/passwd', 'cat /etc/groups', 'ls /etc/group'],
      hint: 'The same directory as the account list, and the file is named for what it holds.',
      explain:
        'The file is the full list. `groups` only tells you about yourself, which is usually what you want.',
    },
    {
      id: 'which-groups-am-i-in',
      prompt: 'Ask which groups your own account belongs to.',
      answer: 'groups',
      accept: ['^groups$'],
      reject: ['whoami', 'cat /etc/group', 'group', 'ls -l'],
      hint: 'One word, and it is the plural of what you are looking for.',
      explain:
        'This is the fast answer. Reading `/etc/group` and hunting for your name gives you the same thing.',
    },
    {
      id: 'owner-and-group-of-shadow',
      prompt: 'Show the owner and group of `/etc/shadow` without trying to open it.',
      answer: 'ls -l /etc/shadow',
      accept: ['^ls -l /etc/shadow$'],
      reject: ['cat /etc/shadow', 'ls /etc/shadow', 'ls -a /etc/shadow', 'groups shadow'],
      hint: 'The long listing you have been using since Chapter 1.',
      explain:
        'Two columns tell you who it belongs to. The group is `shadow`, and `groups` shows you are not in it.',
    },
  ],
  lab: {
    brief:
      'Find out who is on this machine and who you are, then explain a refusal you already met. Nothing here changes anything.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'read-the-accounts',
        text: 'List every account on the machine',
        check: ({ output }) =>
          outputContains(output, 'www-data') && outputContains(output, 'backup-svc'),
      },
      {
        id: 'read-the-groups',
        text: 'List every group and its members',
        check: ({ line, output }) =>
          commandMatches(line, /^cat \/etc\/group$/) && outputContains(output, 'adm'),
      },
      {
        id: 'find-your-own-groups',
        text: 'Ask which groups your own account is in',
        check: ({ line, output }) =>
          commandMatches(line, /^groups$/) && outputContains(output, 'sudo'),
      },
      {
        id: 'group-of-the-passwords',
        text: 'Show the owner and group of `/etc/shadow`',
        check: ({ output }) => outputContains(output, 'shadow'),
      },
      {
        // They saw this refusal last lesson. Now they can say why.
        id: 'meet-the-refusal-again',
        text: 'Try to read `/etc/shadow`, knowing now that its group has no room for you',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'a-file-you-can-read',
        text: 'Show the owner and group of `/var/log/auth.log`, the one whose group you are in',
        check: ({ output }) => outputContains(output, 'syslog') && outputContains(output, 'adm'),
      },
    ],
    solution: [
      'cat /etc/passwd',
      'cat /etc/group',
      'groups',
      'ls -l /etc/shadow',
      'cat /etc/shadow',
      'ls -l /var/log/auth.log',
    ],
  },
  quiz: [
    {
      id: 'what-nologin-means',
      question: 'An account in `/etc/passwd` ends in `/usr/sbin/nologin`. What does that tell you?',
      options: [
        'The account has been disabled by the administrator',
        'The account is for a program, not for a person to log in as',
        'The account has no password set yet',
        'The account was made by mistake and can be removed',
      ],
      answer: 1,
      explain:
        'Giving each program its own account limits what a broken program can reach. `www-data` is the web server’s account.',
    },
    {
      id: 'why-shadow-really-refuses',
      question:
        '`/etc/passwd` and `/etc/shadow` are both owned by `root`. Why does only one of them open for you?',
      options: [
        '`/etc/shadow` is encrypted and cannot be displayed',
        '`/etc/shadow` is not a text file',
        'They are in different groups, and you are in neither',
        'Their groups differ, and you belong to one of them but not the other',
      ],
      answer: 3,
      explain:
        'You are in `ash`, `adm` and `sudo`. `/etc/shadow` is in the group `shadow`, and your name is not on that line.',
    },
    {
      id: 'root-is-zero',
      question: 'What is special about user id `0`?',
      options: [
        'It is the account with no restrictions — `root`',
        'It is reserved for accounts that have been deleted',
        'It means no user owns the file',
        'It is the first account a human is given',
      ],
      answer: 0,
      explain:
        'Linux checks the number, not the name. Anything running as `0` may do anything, which is why so few things do.',
    },
    {
      id: 'the-number-not-the-name',
      question: 'Why does every account and group carry a number as well as a name?',
      options: [
        'The number is what the machine actually uses; the name is there for you',
        'The number is the order in which accounts were created and nothing more',
        'Names may be repeated, so the number breaks the tie',
        'The number records how much disk the account may use',
      ],
      answer: 0,
      explain:
        'A file records the number of its owner. The name is looked up when something needs to print it.',
    },
  ],
  recap: {
    points: [
      '`/etc/passwd` holds every account; most of them belong to programs, not people.',
      'An account ending in `nologin` was never meant for a human to log in as.',
      '`root` is user 0 and may do anything. The first human account is 1000.',
      '`/etc/group` holds every group and its members. `groups` tells you your own.',
      'Every file has an owner and a group, and `ls -l` has been showing you both all along.',
    ],
    homework:
      'On your own machine, run `cat /etc/passwd` and count how many accounts end in `nologin`. Then run `groups` and look up one of those groups in `/etc/group` to see who else is in it.',
  },
});
