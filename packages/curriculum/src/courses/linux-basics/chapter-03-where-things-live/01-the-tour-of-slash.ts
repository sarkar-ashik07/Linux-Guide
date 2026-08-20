import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The map, grouped by purpose rather than listed alphabetically.
 *
 * Eighteen directory names memorised in one sitting would not survive the week.
 * Four groups, each with a reason to exist, does — and the reason is what makes
 * an unfamiliar path guessable later.
 */
export default defineLesson({
  slug: 'the-tour-of-slash',
  title: 'The tour of /',
  summary:
    'Eighteen directories sit at the top of the tree. Learn the four groups they fall into, and stop guessing where things are.',
  minutes: 7,
  objectives: [
    'Name the four kinds of thing that live at the top of the tree',
    'Say which directories you will use and which you can ignore',
    'Explain why some entries at `/` are shortcuts to somewhere else',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 2 showed you the top of the tree without explaining it. Here is what those names mean.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /',
        'bin   dev  home  media  opt   root  sbin  sys  usr',
        'boot  etc  lib   mnt    proc  run   srv   tmp  var',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'This layout is nearly the same on every distribution. It has a name: the Filesystem Hierarchy Standard.',
    },
    {
      type: 'paragraph',
      text: 'Do not memorise the list. Learn the four groups instead, and the rest can be worked out.',
    },
    { type: 'heading', text: 'Group one: things you will use' },
    {
      type: 'table',
      headers: ['Directory', 'Holds'],
      rows: [
        ['`/home`', 'One directory per user. Yours is inside it'],
        ['`/etc`', 'Settings for the whole machine'],
        ['`/var`', 'Files the system writes as it runs, such as logs'],
        ['`/tmp`', 'Scratch space, wiped regularly'],
      ],
    },
    {
      type: 'paragraph',
      text: 'These four are the rest of this chapter. Between them they cover almost everything you will touch by hand.',
    },
    { type: 'heading', text: 'Group two: programs' },
    {
      type: 'table',
      headers: ['Directory', 'Holds'],
      rows: [
        ['`/usr`', 'Nearly all installed software'],
        ['`/bin`', 'Essential commands, such as `ls` and `cat`'],
        ['`/sbin`', 'Commands meant for the administrator'],
        ['`/lib`', 'Shared code those programs depend on'],
      ],
    },
    {
      type: 'paragraph',
      text: 'You will read from these but rarely write to them. Installing software is what puts files here, and that is Chapter 11.',
    },
    { type: 'heading', text: 'Group three: not really files' },
    {
      type: 'paragraph',
      text: '`/proc`, `/sys` and `/dev` look like directories but hold nothing on disk. They are windows into the running machine.',
    },
    {
      type: 'terminal',
      caption: 'Reading the kernel version out of a file that does not exist on disk',
      lines: [
        'ash@linux-box:~$ cat /proc/version',
        'Linux version 6.8.0-45-generic (gcc 13.2.0) #1 SMP',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The kernel makes those up as you read them. It is how Linux exposes what is happening inside itself, without a special tool.',
    },
    { type: 'heading', text: 'Group four: the rest' },
    {
      type: 'paragraph',
      text: "`/boot` holds what starts the machine. `/root` is the administrator's own home. `/media` and `/mnt` are where extra storage gets attached. `/opt`, `/srv` and `/run` are often empty on a desktop.",
    },
    {
      type: 'note',
      text: 'You can ignore this group for now. It is here so the list has no gaps, not because you need it yet.',
    },
    { type: 'heading', text: 'Some of these are shortcuts' },
    {
      type: 'paragraph',
      text: 'Run `ls -F /` and three names end in `@` rather than `/`. That mark means a **symbolic link** — a pointer to somewhere else.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls -F /',
        'bin@   dev/  home/  media/  opt/   root/  sbin@  sys/  usr/',
        'boot/  etc/  lib@   mnt/    proc/  run/   srv/   tmp/  var/',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`/bin` is a pointer to `/usr/bin`. Both paths reach the same files. Older systems kept them apart, and the link keeps old instructions working.',
    },
  ],
  commands: [
    { command: 'ls /', description: 'List the top of the tree' },
    { command: 'ls -F /', description: 'The same, marking which entries are shortcuts' },
    {
      command: 'cat /proc/version',
      description: 'Read the kernel version from the running system',
    },
  ],
  drills: [
    {
      id: 'mark-the-root',
      prompt: 'List the top of the tree, marking directories and shortcuts.',
      answer: 'ls -F /',
      accept: ['^ls -F /$'],
      reject: ['ls /', 'ls -F', 'ls -l /', 'ls -a /'],
      hint: 'The marking option you met in Chapter 2, then the shortest path.',
      explain:
        'A `/` means a directory and an `@` means a shortcut. Telling them apart matters once you start following paths.',
    },
    {
      id: 'read-proc-version',
      prompt: 'Read the kernel version from the running system.',
      answer: 'cat /proc/version',
      accept: ['^cat /proc/version$'],
      reject: ['cat /proc', 'version', 'cat version', 'uname -r'],
      hint: 'The reading command, then a path inside the window into the kernel.',
      explain:
        'That file has no size and takes no disk space. The kernel produces its contents at the moment you read it.',
    },
  ],
  lab: {
    brief:
      'Walk the top of the tree and look inside a few of the groups. Everything here is read-only, so explore freely.',
    objectives: [
      {
        id: 'marked-root',
        text: 'List `/` with directories and shortcuts marked',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -F \/$/) && outputContains(output, 'bin@'),
      },
      {
        id: 'read-kernel-version',
        text: 'Read the kernel version out of `/proc`',
        check: ({ output }) => outputContains(output, 'Linux version'),
      },
      {
        id: 'looked-in-usr',
        text: 'List what is inside `/usr`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/usr$/) && outputContains(output, 'share'),
      },
    ],
    solution: ['ls -F /', 'cat /proc/version', 'ls /usr'],
  },
  quiz: [
    {
      id: 'where-are-users',
      question: 'Where do ordinary users keep their own files?',
      options: ['In `/usr`', 'In `/home`', 'In `/root`', 'In `/var`'],
      answer: 1,
      explain:
        '`/usr` sounds like "user" but holds installed software. `/root` is the administrator\'s own home, not a place for everyone.',
    },
    {
      id: 'proc-is-not-disk',
      question: 'What is different about `/proc` compared with `/etc`?',
      options: [
        'It can only be read by the administrator',
        'It is stored on a separate disk',
        'It is emptied every time the machine restarts',
        'Its contents are produced by the kernel as you read them, not stored on disk',
      ],
      answer: 3,
      explain:
        '`/proc` is a window into the running system. Reading a file there asks the kernel a question.',
    },
    {
      id: 'what-is-at-sign',
      question: 'In `ls -F /`, what does an `@` after a name mean?',
      options: [
        'The entry points at somewhere else in the tree',
        'The entry is hidden',
        'The entry is a program you can run',
        'The entry belongs to another user',
      ],
      answer: 0,
      explain:
        '`/bin` points at `/usr/bin`. Both paths lead to the same files, which keeps older instructions working.',
    },
  ],
  recap: {
    points: [
      'The layout at `/` is nearly the same on every distribution.',
      'You will use `/home`, `/etc`, `/var` and `/tmp`. The rest you mostly read.',
      'Programs live under `/usr`, with `/bin` and `/sbin` pointing into it.',
      '`/proc`, `/sys` and `/dev` are windows into the running machine, not files on disk.',
      '`ls -F` marks directories with `/` and shortcuts with `@`.',
    ],
    homework:
      'On your own machine, run `ls -F /` and count how many entries are shortcuts. Then run `cat /proc/version` and compare the kernel version to what your distribution claims to ship.',
  },
});
