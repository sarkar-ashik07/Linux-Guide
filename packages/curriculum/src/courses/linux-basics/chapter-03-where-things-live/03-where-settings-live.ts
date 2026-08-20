import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * `/etc`, and the idea that configuration is plain text.
 *
 * This is the lesson that makes Linux feel knowable: every setting on the
 * machine is a file you can read. `/etc/shadow` appears at the end as the one
 * exception, which teaches that permissions are the reason, not secrecy.
 */
export default defineLesson({
  slug: 'where-settings-live',
  title: 'Where settings live',
  summary:
    'Every setting on a Linux machine is a plain text file in one directory. Learn to read them, and the system stops being a mystery.',
  minutes: 7,
  objectives: [
    'Say what `/etc` is for and who can change it',
    'Read the machine’s own configuration files',
    'Explain why one file in `/etc` refuses to be read',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Windows keeps settings in a registry, which you need a special tool to open. Linux keeps them in `/etc`, as plain text files.',
    },
    {
      type: 'paragraph',
      text: 'That single difference is why Linux can be learned by reading. Anything the machine is configured to do is written down somewhere you can look.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /etc',
        'apt  fstab  group  hostname  hosts  os-release  passwd  shadow  ssh  sudoers',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A real machine has hundreds of entries here. Ours is trimmed to the ones worth meeting now.',
    },
    { type: 'heading', text: 'Reading the machine’s identity' },
    {
      type: 'paragraph',
      text: "Some of these files are a single line. `/etc/hostname` holds the machine's name — the same one your prompt shows.",
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ cat /etc/hostname', 'linux-box', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: '`/etc/os-release` says which distribution is installed. This is how a script finds out what it is running on.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/os-release',
        'NAME="Linux Lab"',
        'VERSION="1.0"',
        'ID=linuxlab',
        'ID_LIKE=debian',
        'ash@linux-box:~$ ',
      ],
    },
    { type: 'heading', text: 'Who exists on this machine' },
    {
      type: 'paragraph',
      text: '`/etc/passwd` lists every account. Despite the name it holds no passwords — it has one line per user, with fields separated by colons.',
    },
    {
      type: 'terminal',
      caption: 'One line from /etc/passwd',
      lines: [
        'ash:x:1000:1000:Ash,,,:/home/ash:/bin/bash',
        ' │  │  │    │    │      │         └── the shell they get',
        ' │  │  │    │    │      └──────────── their home directory',
        ' │  │  │    │    └─────────────────── their full name',
        ' │  │  │    └──────────────────────── group number',
        ' │  │  └───────────────────────────── user number',
        ' │  └──────────────────────────────── where the password used to be',
        ' └─────────────────────────────────── the user name',
      ],
    },
    {
      type: 'paragraph',
      text: "You will meet these fields properly in Chapter 9. For now, notice that the machine's list of users is a file you can read.",
    },
    { type: 'heading', text: 'The one you cannot read' },
    {
      type: 'paragraph',
      text: 'The `x` in that line is where the password sat decades ago. Since `/etc/passwd` must be readable by everyone, the passwords moved to `/etc/shadow`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/shadow',
        'cat: /etc/shadow: Permission denied',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Same directory, same kind of plain text file. The difference is who is allowed to open it.',
    },
    {
      type: 'note',
      text: 'This is worth noticing. Linux does not hide things by making them secret. It hides them by setting permissions, and permissions are something you can inspect.',
    },
    { type: 'heading', text: 'Changing things here needs permission' },
    {
      type: 'paragraph',
      text: 'You can read most of `/etc`. Changing it affects everyone on the machine, so it needs administrator rights. That is Chapter 9.',
    },
  ],
  commands: [
    { command: 'ls /etc', description: 'List the machine’s configuration files' },
    { command: 'cat /etc/hostname', description: 'Read the machine’s name' },
    { command: 'cat /etc/os-release', description: 'Read which distribution is installed' },
    { command: 'cat /etc/passwd', description: 'List the accounts on the machine' },
  ],
  drills: [
    {
      id: 'read-hostname-file',
      prompt: 'Read the file that holds the machine’s name.',
      answer: 'cat /etc/hostname',
      accept: ['^cat /etc/hostname$'],
      reject: ['hostname', 'cat hostname', 'cat /etc/hosts', 'ls /etc/hostname'],
      hint: 'The reading command, then a path inside the settings directory.',
      explain:
        'The `hostname` command prints the same thing. Reading the file shows you where that answer actually comes from.',
    },
    {
      id: 'read-os-release',
      prompt: 'Read the file that says which distribution is installed.',
      answer: 'cat /etc/os-release',
      accept: ['^cat /etc/os-release$'],
      reject: ['cat /etc/version', 'cat /etc/release', 'os-release', 'cat /proc/version'],
      hint: 'A file in the settings directory, named for what it releases.',
      explain:
        'Scripts read this to decide how to behave on different distributions. It is the reliable way to ask "what am I running on?".',
    },
    {
      id: 'read-passwd',
      prompt: 'List every account on the machine by reading the file that holds them.',
      answer: 'cat /etc/passwd',
      accept: ['^cat /etc/passwd$'],
      reject: ['cat /etc/shadow', 'passwd', 'cat passwd', 'ls /etc/passwd'],
      hint: 'The reading command, then the file named after passwords that has none.',
      explain:
        'Every account is here, including ones for services rather than people. You will read the fields properly in Chapter 9.',
    },
  ],
  lab: {
    brief:
      'Read the machine’s own configuration, then find the one file it will not show you. Reading changes nothing.',
    objectives: [
      {
        id: 'listed-etc',
        text: 'List what is inside `/etc`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/etc$/) && outputContains(output, 'sudoers'),
      },
      {
        id: 'read-identity',
        text: 'Read which distribution is installed',
        check: ({ output }) => outputContains(output, 'ID_LIKE'),
      },
      {
        id: 'read-accounts',
        text: 'Read the list of accounts',
        check: ({ output }) => outputContains(output, '/home/ash:/bin/bash'),
      },
      {
        id: 'refused-at-shadow',
        text: 'Try to read `/etc/shadow`, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
    ],
    // `/etc/shadow` is refused on purpose: permissions are the lesson.
    solution: ['ls /etc', 'cat /etc/os-release', 'cat /etc/passwd', 'cat /etc/shadow'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'etc-format',
      question: 'What form do Linux settings usually take?',
      options: [
        'Entries in a database that needs a special tool',
        'Plain text files you can read with `cat`',
        'Compiled files that only programs understand',
        'Settings stored inside each program',
      ],
      answer: 1,
      explain:
        'This is why Linux can be learned by reading. Anything the machine is set up to do is written down in a file.',
    },
    {
      id: 'passwd-has-no-passwords',
      question: 'Why does `/etc/passwd` contain no passwords?',
      options: [
        'Passwords are never stored anywhere on the machine',
        'They are kept inside each user’s home directory',
        'The file has to be readable by everyone, so they moved to `/etc/shadow`',
        'They are only stored while a user is logged in',
      ],
      answer: 2,
      explain:
        'The `x` marks where the password used to sit. `/etc/shadow` holds them, readable only by the administrator.',
    },
    {
      id: 'why-shadow-refuses',
      question: 'What stops you reading `/etc/shadow`?',
      options: [
        'Its permissions, which you can inspect',
        'The file is encrypted so nothing can open it',
        'It is stored outside the filesystem',
        'It does not exist until an administrator logs in',
      ],
      answer: 0,
      explain:
        'It is an ordinary text file in an ordinary directory. Permissions are the only thing keeping you out.',
    },
  ],
  recap: {
    points: [
      '`/etc` holds the settings for the whole machine, as **plain text**.',
      '`/etc/hostname` is the machine’s name, and `/etc/os-release` is the distribution.',
      '`/etc/passwd` lists every account and holds no passwords.',
      '`/etc/shadow` holds the passwords and refuses to open for ordinary users.',
      'Reading `/etc` is allowed. Changing it needs administrator rights.',
    ],
    homework:
      'On your own machine, run `cat /etc/os-release` and compare it with what you thought you installed. Then run `wc -l /etc/passwd` to count the accounts, and notice how many more there are than people.',
  },
});
