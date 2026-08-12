import { outputContains } from '../../checks';
import type { Lesson } from '../../types';

export const lesson: Lesson = {
  id: '00-040',
  slug: 'where-things-live',
  phase: 0,
  title: 'Where things live',
  tagline: 'The layout is a standard, not a convention. Learn it once and it is true everywhere.',
  estimatedMinutes: 14,
  prerequisites: ['00-030'],
  outcomes: [
    'Name what lives in the directories at the root of the filesystem',
    'Predict where to look for a config file, a log, or an installed program',
    'Explain why knowing the standard layout is a security skill',
  ],
  body: [
    {
      type: 'paragraph',
      text: 'The directories at the root of a Linux system are not arbitrary. They follow the Filesystem Hierarchy Standard, which is why a Mint laptop, a Debian server and a Red Hat box all put configuration in `/etc`. Learn it once; it holds everywhere.',
    },
    {
      type: 'table',
      headers: ['Directory', 'What lives there'],
      rows: [
        ['`/etc`', 'System-wide configuration. Text files, almost all of it. Root-owned.'],
        ['`/home`', 'One directory per user. Yours is `/home/ash`, also written `~`.'],
        ['`/var`', 'Data that changes while the system runs — logs, caches, spools.'],
        ['`/var/log`', 'Where the system writes down what happened. You will live here.'],
        ['`/usr/bin`', 'The programs. Almost every command you type is a file in here.'],
        ['`/tmp`', 'Scratch space, wiped on reboot, writable by everyone.'],
        ['`/boot`', 'The kernel and bootloader. Rarely touched, catastrophic when broken.'],
        ['`/dev`', 'Devices as files. Your disk is `/dev/sda`.'],
        ['`/proc`', 'Not real files — a live window into the kernel and running processes.'],
        ['`/root`', 'The root user’s home. Not the same thing as `/`.'],
      ],
    },
    {
      type: 'note',
      text: 'The two that confuse people: `/` is the root of the filesystem, and `/root` is the root user’s home directory. Different things, same word.',
    },
    { type: 'heading', text: 'Everything is a file' },
    {
      type: 'paragraph',
      text: 'The phrase you will hear constantly is literal. Your configuration is a file. Your logs are files. Your disk is a file — `/dev/sda`. Even running processes are exposed as files under `/proc`.',
    },
    {
      type: 'paragraph',
      text: 'This is why a small set of text tools is so powerful here. `cat`, `grep` and `less` work on configuration, on logs, on process state, on hardware. Learn them once and they apply to everything.',
    },
    { type: 'heading', text: 'Why this is a security skill' },
    {
      type: 'paragraph',
      text: 'Knowing the standard layout by heart is what lets you notice the thing that does not belong. A binary in `/tmp`. A config file in a home directory that should be in `/etc`. A world-writable file in `/usr/bin`. You cannot spot an anomaly without knowing what normal looks like.',
    },
    {
      type: 'terminal',
      caption: 'Two files worth knowing on any machine you land on',
      lines: [
        'ash@mint-lab:~$ cat /etc/os-release',
        'NAME="Linux Mint"',
        'VERSION="22 (Wilma)"',
        'ID=linuxmint',
        'ID_LIKE=ubuntu debian',
      ],
    },
    {
      type: 'note',
      text: '`/etc/os-release` tells you which distribution you are on — the first thing to check when you SSH into an unfamiliar machine, because it decides whether you reach for `apt` or `dnf`.',
    },
  ],
  commands: [
    { command: 'ls /', description: 'List the top level of the filesystem' },
    { command: 'cat /etc/os-release', description: 'Identify the distribution and version' },
    { command: 'cat /etc/hostname', description: 'The machine’s name, as a file' },
    { command: 'ls /var/log', description: 'See which logs this machine keeps' },
    { command: 'tree -L 1 /', description: 'The top level as a tree, one level deep' },
  ],
  drills: [
    {
      id: 'list-etc',
      prompt: 'List the contents of the system-wide configuration directory.',
      answer: 'ls /etc',
      accept: ['^ls\\s+/etc/?$'],
      reject: ['cd /etc', 'ls etc', 'ls /usr/etc', 'cat /etc'],
      explain:
        '`/etc` is configuration for the whole machine, and it is nearly all plain text. That is what makes Linux systems inspectable — and version-controllable.',
    },
    {
      id: 'identify-distribution',
      prompt: 'Print the file that tells you which Linux distribution this machine is running.',
      answer: 'cat /etc/os-release',
      accept: ['^cat\\s+/etc/os-release$', '^less\\s+/etc/os-release$'],
      reject: ['cat /etc/hostname', 'uname -a', 'cat /etc/issue', 'ls /etc/os-release'],
      hint: 'It is in the configuration directory, and its name describes exactly what it holds.',
      explain:
        'On an unfamiliar machine this is the first thing to check. It decides whether you reach for `apt` or `dnf`, and whether advice you find online applies to you at all.',
    },
    {
      id: 'list-logs',
      prompt: 'List the directory where the system writes its logs.',
      answer: 'ls /var/log',
      accept: ['^ls\\s+/var/log/?$'],
      reject: ['ls /var', 'ls /log', 'ls /etc/log', 'cd /var/log'],
      explain:
        'Logs are changing data, so they live under `/var`. Every intrusion investigation you ever run starts in this directory.',
    },
  ],
  terminal: {
    brief:
      'You have SSHed into an unfamiliar machine. Work out what it is, what it is called, and what it has been logging.',
    objectives: [
      {
        id: 'identify-distro',
        text: 'Find out which distribution and version this machine runs',
        check: ({ output }) => outputContains(output, 'Linux Mint'),
      },
      {
        id: 'identify-hostname-file',
        text: 'Read the machine’s name from the file that holds it, not from the prompt',
        check: ({ line, output }) =>
          line.includes('/etc/hostname') && outputContains(output, 'mint-lab'),
      },
      {
        id: 'find-the-logs',
        text: 'List the system log directory',
        check: ({ output }) => outputContains(output, 'auth.log'),
      },
      {
        id: 'see-the-root',
        text: 'List the top level of the filesystem',
        check: ({ output }) => outputContains(output, 'proc') && outputContains(output, 'etc'),
      },
    ],
    solution: ['cat /etc/os-release', 'cat /etc/hostname', 'ls /var/log', 'ls /'],
  },
  quiz: [
    {
      id: 'where-is-config',
      question: 'You need to change the SSH server’s configuration. Where do you look first?',
      options: ['`/etc`', '`/var`', '`/usr/bin`', '`/home`'],
      answer: 0,
      explain:
        'System-wide configuration lives in `/etc` — in this case `/etc/ssh/sshd_config`. `/usr/bin` holds the program itself, not its settings.',
    },
    {
      id: 'root-vs-slash',
      question: 'What is the difference between `/` and `/root`?',
      options: [
        '`/` is the root of the filesystem; `/root` is the root user’s home directory',
        'They are the same directory, written two ways',
        '`/root` is where the kernel lives',
        '`/` is only accessible as root',
      ],
      answer: 0,
      explain:
        'Same word, two meanings. Ordinary users have homes in `/home`; the root user’s home is `/root`, and it is normally mode 700.',
    },
    {
      id: 'anomaly-spotting',
      question: 'Why does knowing the standard layout matter for security?',
      options: [
        'Because you cannot spot something out of place without knowing what normal looks like',
        'Because the layout itself prevents attacks',
        'Because attackers cannot write outside `/tmp`',
        'Because permissions are only enforced in standard directories',
      ],
      answer: 0,
      explain:
        'A binary in `/tmp`, a world-writable file in `/usr/bin` — these only look wrong if you know what right looks like. Baselining normal is the whole skill.',
    },
  ],
  realMachineLab:
    'On your Mint laptop run `ls /` and, without looking anything up, write down what you think each directory holds. Then check yourself with `man hier` — the manual page for the filesystem hierarchy itself. Note every one you got wrong; those are the ones worth revisiting.',
  seo: {
    description:
      'Understand the Linux directory structure: what /etc, /var, /usr, /tmp and /proc are for, and why knowing the standard layout is a security skill.',
    keywords: [
      'linux directory structure',
      'filesystem hierarchy standard',
      'etc directory',
      'var log',
      'linux folders explained',
    ],
  },
};
