import { commandMatches, errorContains, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 3.
 *
 * None of these are copied from the lessons. Each asks a taught idea from a
 * different angle: the lessons said what `/var` is for, so the test describes a
 * file and asks where it belongs. Reusing the lesson questions would measure
 * memory of this app rather than knowledge of Linux — and with a 100% bar, a
 * recycled question is a free pass.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'place-a-log',
      question:
        'A program needs to record what it did, in a file that survives a restart. Where does that belong?',
      options: ['`/tmp`', '`/etc`', '`/var/log`', '`/usr/bin`'],
      answer: 2,
      explain:
        '`/var` is for files the machine writes as it runs, and logs are the main example. `/tmp` would be wiped.',
    },
    {
      kind: 'quiz',
      id: 'usr-is-not-users',
      question:
        'A colleague says user files are kept in `/usr` because of the name. Are they right?',
      options: [
        'No — `/usr` holds installed software, and user files are in `/home`',
        'Yes, `/usr` is short for users',
        'Yes, but only for administrator accounts',
        'No — user files are in `/var/users`',
      ],
      answer: 0,
      explain:
        'The name is misleading. `/usr` holds programs and their supporting files; people live under `/home`.',
    },
    {
      kind: 'quiz',
      id: 'two-refusals',
      question:
        'One command reports "No such file or directory" and another reports "Permission denied". What is the difference?',
      options: [
        'The first is a warning and the second stops the command',
        'The first path does not exist; the second exists but is closed to you',
        'The first needs a relative path and the second needs an absolute one',
        'They mean the same thing, worded differently',
      ],
      answer: 1,
      explain:
        'Reading them correctly saves hunting for a file that was never missing. One is absence, the other is permission.',
    },
    {
      kind: 'quiz',
      id: 'accounts-that-are-programs',
      question:
        'An unfamiliar machine has fourteen accounts in `/etc/passwd` and one person using it. What are the other thirteen most likely to be?',
      options: [
        'People who have left and were never removed',
        'Accounts belonging to programs, each kept apart from the others',
        'Copies made automatically as backups',
        'Accounts waiting for an administrator to approve them',
      ],
      answer: 1,
      explain:
        'Look at the end of each line. `nologin` marks an account no human logs in as, and most machines have far more of those than people.',
    },
    {
      kind: 'quiz',
      id: 'why-a-file-opens-for-you',
      question:
        'Two files are owned by `root`. You can read one and not the other. What decides it?',
      options: [
        'How recently each file was changed',
        'Whether the file is inside `/etc`',
        'Which group each file is in, and whether you are in that group',
        'Whether you have used `cat` on it before',
      ],
      answer: 2,
      explain:
        'The owner is the same for both, so the owner cannot be the difference. `groups` tells you which side of it you are on.',
    },
    {
      kind: 'quiz',
      id: 'config-format',
      question:
        'You need to find out how SSH is configured on an unfamiliar machine. What are you looking for?',
      options: [
        'A database you query with a special tool',
        'A compiled settings file',
        'An entry in the system registry',
        'A plain text file under `/etc`',
      ],
      answer: 3,
      explain:
        'Linux configuration is text in `/etc`. That is why an unfamiliar machine can be understood by reading.',
    },
    {
      kind: 'quiz',
      id: 'proc-nature',
      question: 'Why does `/proc/version` take up no space on the disk?',
      options: [
        'It is compressed',
        'It is stored in the swap file',
        'The kernel generates its contents when you read it',
        'It is deleted after each read',
      ],
      answer: 2,
      explain:
        '`/proc` is a window into the running machine. Reading a file there asks the kernel a question.',
    },
    {
      kind: 'quiz',
      id: 'builtin-reason',
      question: 'Why does `which cd` print nothing?',
      options: [
        '`cd` is built into the shell, so no file exists to find',
        '`cd` is hidden from ordinary users',
        '`which` only works on commands that take arguments',
        '`cd` has been removed from this machine',
      ],
      answer: 0,
      explain:
        'Only the shell can change the shell’s directory, so `cd` lives inside it. `type cd` says so directly.',
    },
    {
      kind: 'quiz',
      id: 'dotfile-safety',
      question: 'What happens if you delete your own `.bashrc`?',
      options: [
        'You can no longer log in',
        'The system restores it and warns the administrator',
        'Every user on the machine loses their shell settings',
        'Your shell still starts, with plainer settings',
      ],
      answer: 3,
      explain:
        'A dotfile configures one program for one user. Nothing outside your own session depends on it.',
    },
    {
      kind: 'command',
      id: 'test-find-command-file',
      prompt:
        'Two versions of `python3` may be installed. Show which file actually runs when you type it.',
      answer: 'which python3',
      accept: ['^which python3$'],
      reject: ['type python3', 'ls python3', 'whereis python3', 'find python3'],
      explain:
        '`which` searches the PATH in order and prints the first match — the one you would get.',
    },
    {
      kind: 'command',
      id: 'test-read-distro',
      prompt:
        'You have logged into an unfamiliar machine. Read the file that says which distribution it runs.',
      answer: 'cat /etc/os-release',
      accept: ['^cat /etc/os-release$'],
      reject: ['cat /proc/version', 'cat /etc/hostname', 'os-release', 'cat /etc/version'],
      explain: 'Scripts read this same file to decide how to behave across distributions.',
    },
    {
      kind: 'command',
      id: 'test-inspect-logs',
      prompt: 'Show the logs on this machine together with who owns each one.',
      answer: 'ls -l /var/log',
      accept: ['^ls -l /var/log$'],
      reject: ['ls /var/log', 'ls -a /var/log', 'cat /var/log', 'ls -l /var'],
      explain:
        'Ownership decides which logs you can open, so it is worth seeing alongside the names.',
    },
    {
      kind: 'command',
      id: 'test-list-accounts',
      prompt: 'Read the file listing every account on the machine.',
      answer: 'cat /etc/passwd',
      accept: ['^cat /etc/passwd$'],
      reject: ['cat /etc/shadow', 'cat /etc/group', 'ls /home', 'passwd'],
      explain: 'It holds one line per account and, despite the name, no passwords at all.',
    },
    {
      kind: 'command',
      id: 'test-which-groups',
      prompt: 'A file you need belongs to a group. Find out which groups your own account is in.',
      answer: 'groups',
      accept: ['^groups$'],
      reject: ['whoami', 'cat /etc/group', 'id -G', 'group'],
      explain:
        'The full list is in `/etc/group`, but this asks the same question about you and answers it in one word.',
    },
    {
      kind: 'command',
      id: 'test-mark-root',
      prompt: 'List the top of the tree so that shortcuts can be told apart from real directories.',
      answer: 'ls -F /',
      accept: ['^ls -F /$'],
      reject: ['ls /', 'ls -l /', 'ls -a /', 'ls -F'],
      explain:
        'A trailing `/` marks a directory and an `@` marks a shortcut, such as `/bin` into `/usr/bin`.',
    },
  ],
  lab: {
    brief:
      'Four things to find on an unfamiliar machine. No hints, and nothing here tells you which command to use.',
    objectives: [
      {
        id: 'test-find-distro',
        text: 'Find out which distribution this machine runs',
        check: ({ output }) => outputContains(output, 'ID_LIKE'),
      },
      {
        id: 'test-find-failed-logins',
        text: 'Find the record of failed login attempts',
        check: ({ output }) => outputContains(output, 'Failed password'),
      },
      {
        id: 'test-locate-a-program',
        text: 'Show the file behind any command you have learned',
        check: ({ line, output }) =>
          commandMatches(line, /^which \w+$/) && outputContains(output, '/usr/bin/'),
      },
      {
        id: 'test-meet-a-refusal',
        text: 'Find something on this machine you are not allowed to read',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
    ],
    // The last goal requires a refusal, so the solution has to produce one.
    solution: ['cat /etc/os-release', 'cat /var/log/auth.log', 'which ls', 'cat /etc/shadow'],
    solutionMayFail: true,
  },
};

export default test;
