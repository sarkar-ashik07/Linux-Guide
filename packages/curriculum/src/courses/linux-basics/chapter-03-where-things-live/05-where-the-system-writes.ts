import { defineLesson } from '../../../authoring';
import { commandMatches, cwdIs, outputContains } from '../../../checks';

/**
 * `/var` and `/tmp`: the two directories that change while you watch.
 *
 * The auth log is the payoff. A beginner reading a real brute-force attempt in
 * their fourth hour learns that logs are evidence, not noise — and that is the
 * habit the whole security course later depends on.
 */
export default defineLesson({
  slug: 'where-the-system-writes',
  title: 'Where the system writes',
  summary:
    'Logs and scratch files have their own homes. Learn where the machine records what it did, and which directory gets wiped.',
  minutes: 8,
  objectives: [
    'Find the logs the machine writes about itself',
    'Read a log and say what happened',
    'Explain why `/tmp` is the wrong place to keep anything',
  ],
  read: [
    {
      type: 'paragraph',
      text: '`/etc` holds settings a person writes. `/var` holds files the **machine** writes while it runs. The name is short for "variable", because the contents keep changing.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ ls /var', 'cache  lib  log  spool  tmp  www', 'ash@linux-box:~$ '],
    },
    {
      type: 'table',
      headers: ['Directory', 'Holds'],
      rows: [
        ['`/var/log`', 'What the machine recorded about itself'],
        ['`/var/lib`', 'What programs remember between runs'],
        ['`/var/cache`', 'Data kept to save re-downloading it'],
        ['`/var/spool`', 'Work waiting its turn, such as print jobs'],
        ['`/var/www`', 'Web pages, if this machine serves any'],
      ],
    },
    {
      type: 'paragraph',
      text: '`/var/log` is the one that matters. When something breaks, the answer is nearly always in there.',
    },
    { type: 'heading', text: 'Reading a log' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /var/log',
        'access.log  auth.log  packages.log  syslog',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`auth.log` records who tried to log in. Read it and something becomes obvious.',
    },
    {
      type: 'terminal',
      caption: 'Part of /var/log/auth.log',
      lines: [
        'Aug  9 21:14:02 linux-box sshd[2210]: Failed password for invalid user admin from 203.0.113.44',
        'Aug  9 21:14:05 linux-box sshd[2211]: Failed password for root from 203.0.113.44',
        'Aug  9 21:14:09 linux-box sshd[2213]: Failed password for root from 203.0.113.44',
        'Aug  9 21:14:14 linux-box sshd[2215]: Failed password for invalid user oracle from 203.0.113.44',
        'Aug  9 22:02:31 linux-box sshd[2402]: Accepted publickey for ash from 192.168.1.22',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four failed attempts from one address, seconds apart, trying different user names. That is somebody guessing their way in.',
    },
    {
      type: 'paragraph',
      text: 'Then a successful login from a different address, using a key rather than a password. That one is the real user.',
    },
    {
      type: 'note',
      text: 'You just read an intrusion attempt out of a text file, with a command you learned in Chapter 1. Every log on the machine works this way.',
    },
    { type: 'heading', text: 'Logs have owners too' },
    {
      type: 'paragraph',
      text: 'Not every log is readable by everyone. Some record things that would help an attacker, so they are restricted.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -l /var/log',
        'total 32',
        '-rw-r--r--  1 root      root       16598 Aug 14 05:14 access.log',
        '-rw-r-----  1 syslog    adm          942 Aug 14 05:14 auth.log',
        '-rw-r--r--  1 root      root          98 Aug 14 05:14 packages.log',
        '-rw-r-----  1 syslog    adm          176 Aug 14 05:14 syslog',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Those letters are permissions, and Chapter 4 teaches you to read them. For now: `packages.log` is readable by anyone, and the other two are not.',
    },
    { type: 'heading', text: 'Scratch space' },
    {
      type: 'paragraph',
      text: '`/tmp` is for files a program needs briefly and does not care about afterwards.',
    },
    {
      type: 'paragraph',
      text: 'Anyone can write there, and the machine empties it — usually on restart. That combination makes it useful and makes it unsafe for anything you want to keep.',
    },
    {
      type: 'warning',
      text: 'Never leave anything in `/tmp` you would miss. It is not a place to park a file while you decide where it goes.',
    },
    {
      type: 'paragraph',
      text: 'There is also `/var/tmp`, which survives a restart. Use it when a program needs scratch space across reboots.',
    },
  ],
  commands: [
    { command: 'ls /var/log', description: 'List the machine’s logs' },
    { command: 'cat /var/log/auth.log', description: 'Read the record of login attempts' },
    { command: 'ls -l /var/log', description: 'List the logs with their owners and permissions' },
  ],
  drills: [
    {
      id: 'list-logs',
      prompt: 'List the logs the machine keeps.',
      answer: 'ls /var/log',
      accept: ['^ls /var/log$'],
      reject: ['ls /var', 'ls /log', 'ls /var/logs', 'cat /var/log'],
      hint: 'The listing command, then the logs directory inside the variable one.',
      explain:
        'On a real machine this list runs to dozens of files. Knowing the directory is more useful than knowing any one name.',
    },
    {
      id: 'read-auth-log',
      prompt: 'Read the log that records login attempts.',
      answer: 'cat /var/log/auth.log',
      accept: ['^cat /var/log/auth\\.log$'],
      reject: ['cat /var/log/syslog', 'cat auth.log', 'ls /var/log/auth.log', 'cat /var/log'],
      hint: 'The reading command, then the log named after authentication.',
      explain:
        'This is the first file to open when you suspect somebody has been trying the door. It is also the first one an attacker clears.',
    },
    {
      id: 'log-permissions',
      prompt: 'List the logs showing who owns each one.',
      answer: 'ls -l /var/log',
      accept: ['^ls -l /var/log$'],
      reject: ['ls /var/log', 'ls -a /var/log', 'ls -F /var/log', 'cat /var/log'],
      hint: 'The long listing option you met in Chapter 1, then the logs directory.',
      explain:
        'Owners and permissions decide which logs you can read. That is why two of these three open and one does not.',
    },
  ],
  lab: {
    brief:
      'An investigation, not a checklist. Stand in the directory where the logs are, read the login record from there, work out who was attacking, and report it. Nothing here changes a file.',
    objectives: [
      {
        id: 'stood-in-the-logs',
        text: 'Move into the directory where the machine keeps its logs',
        check: ({ shell }) => cwdIs(shell, '/var/log'),
      },
      {
        id: 'listed-from-inside',
        text: 'From inside that directory, list the logs with their owners showing',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -l$/) && outputContains(output, 'auth.log'),
      },
      {
        id: 'read-with-relative-path',
        text: 'Read the login log without typing a path that starts with a slash',
        check: ({ line, output }) =>
          commandMatches(line, /^cat auth\.log$/) && outputContains(output, 'Failed password'),
      },
      {
        // Reading the log already put the address on screen, so finding it has
        // to be a separate act: work out the answer, then state it.
        id: 'named-the-attacker',
        text: 'Work out which address failed four times in twelve seconds, then `echo` it back',
        check: ({ line }) => commandMatches(line, /^echo .*203\.0\.113\.44/),
      },
    ],
    // Deliberately relative: reaching the directory first is half the exercise.
    solution: ['cd /var/log', 'ls -l', 'cat auth.log', 'echo 203.0.113.44'],
  },
  quiz: [
    {
      id: 'var-purpose',
      question: 'What is the difference between `/etc` and `/var`?',
      options: [
        '`/etc` is for the administrator and `/var` is for ordinary users',
        '`/etc` is on disk and `/var` is in memory',
        '`/var` is emptied on restart and `/etc` is not',
        '`/etc` holds settings a person writes; `/var` holds files the machine writes',
      ],
      answer: 3,
      explain:
        'Settings are chosen. Logs, caches and queues accumulate on their own, which is why they live apart.',
    },
    {
      id: 'read-the-log',
      question:
        'A log shows four "Failed password" lines from one address within twelve seconds, each for a different user name. What is happening?',
      options: [
        'Somebody is guessing their way in',
        'The machine is running out of memory',
        'A user has forgotten their password',
        'The network connection keeps dropping',
      ],
      answer: 0,
      explain:
        'A person who forgot their password retries their own name, slowly. Different names in seconds is a program working through a list.',
    },
    {
      id: 'tmp-is-temporary',
      question: 'Why should you not keep anything you care about in `/tmp`?',
      options: [
        'It is readable only by the administrator',
        'The machine empties it, often on restart',
        'Files there cannot be edited once written',
        'It is stored on a slower disk',
      ],
      answer: 1,
      explain:
        'Anyone can write to `/tmp` and the machine clears it out. Use `/var/tmp` if scratch space must survive a restart.',
    },
  ],
  recap: {
    points: [
      '`/var` holds what the machine writes: logs, caches and queues.',
      '`/var/log` is the first place to look when something goes wrong.',
      '`auth.log` records login attempts, successful and failed.',
      'Some logs are restricted, because their contents would help an attacker.',
      '`/tmp` is wiped regularly. `/var/tmp` survives a restart.',
    ],
    homework:
      'On your own machine, run `ls /var/log` and see how many more logs a real system keeps. Then try `cat /var/log/auth.log` and notice whether you are allowed to read it.',
  },
});
