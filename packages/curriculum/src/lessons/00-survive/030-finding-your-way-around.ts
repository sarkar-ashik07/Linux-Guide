import { commandMatches, cwdIs, outputContains } from '../../checks';
import type { Lesson } from '../../types';

export const lesson: Lesson = {
  id: '00-030',
  slug: 'finding-your-way-around',
  phase: 0,
  title: 'Finding your way around',
  tagline: 'Three commands, and you can reach every file on the machine.',
  estimatedMinutes: 15,
  prerequisites: ['00-010'],
  outcomes: [
    'Move between directories with `cd`',
    'List what is in a directory, including the hidden things',
    'Tell an absolute path from a relative one, and know when each is safer',
  ],
  body: [
    {
      type: 'paragraph',
      text: 'Linux has one filesystem tree. There is no `C:` drive and no `D:` drive — every disk, every USB stick, every network share appears somewhere inside a single tree that starts at `/`, called the root.',
    },
    {
      type: 'paragraph',
      text: 'You are always standing somewhere in that tree. That place is your **working directory**, and it is what `pwd` prints.',
    },
    { type: 'heading', text: 'Absolute and relative paths' },
    {
      type: 'paragraph',
      text: 'A path that starts with `/` is **absolute** — it is measured from the root and means the same thing no matter where you are standing. Anything else is **relative**, measured from wherever you happen to be.',
    },
    {
      type: 'table',
      headers: ['Path', 'Means'],
      rows: [
        ['`/var/log`', 'Exactly that directory, always'],
        ['`log`', 'A directory called `log` inside wherever you are now'],
        ['`.`', 'Here'],
        ['`..`', 'One level up'],
        ['`~`', 'Your home directory — `/home/ash`'],
        ['`~/lab`', 'The `lab` directory inside your home'],
      ],
    },
    {
      type: 'warning',
      text: 'Relative paths are shorter, and that is exactly why destructive commands go wrong with them. `rm -r logs` deletes something different depending on where you are standing. `rm -r /var/log/myapp` does not.',
    },
    { type: 'heading', text: 'Listing what is there' },
    {
      type: 'paragraph',
      text: '`ls` on its own is almost never what you want. Two flags do most of the work, and they combine:',
    },
    {
      type: 'table',
      headers: ['Flag', 'Effect'],
      rows: [
        ['`-a`', 'Show hidden entries — anything whose name starts with a dot'],
        ['`-l`', 'Long format: permissions, owner, size, timestamp'],
        ['`-h`', 'With `-l`, print sizes as `4.0K` rather than `4096`'],
      ],
    },
    {
      type: 'terminal',
      caption: 'The combination you will type most often',
      lines: [
        'ash@mint-lab:~$ ls -lh',
        'total 16K',
        'drwxr-xr-x 2 ash ash 4.0K Aug 10 09:14 lab',
        'drwxr-xr-x 2 ash ash 4.0K Aug 10 09:14 notes',
        '-rw-r--r-- 1 ash ash  118 Aug 10 09:14 report.txt',
      ],
    },
    {
      type: 'note',
      text: 'A "hidden" file is not protected in any way. The dot in front of the name is the entire mechanism, and `-a` reveals them. Your shell configuration lives in `~/.bashrc` for exactly this reason.',
    },
    { type: 'heading', text: 'Two shortcuts worth building in now' },
    {
      type: 'list',
      items: [
        '**Tab completion.** Type a few letters and press `Tab`. The shell finishes the name. This prevents more typos than any other habit.',
        '**`cd` with no argument** returns you home from anywhere. So does `cd ~`.',
      ],
    },
  ],
  commands: [
    { command: 'pwd', description: 'Print the working directory' },
    { command: 'cd PATH', description: 'Change directory' },
    { command: 'cd', description: 'Return to your home directory' },
    { command: 'cd -', description: 'Return to the previous directory' },
    { command: 'ls -a', description: 'List everything, including hidden entries' },
    { command: 'ls -lh', description: 'Long listing with readable sizes' },
    { command: 'tree', description: 'Show a directory as an indented tree' },
  ],
  drills: [
    {
      id: 'list-hidden',
      prompt: 'List everything in the current directory, including hidden files.',
      answer: 'ls -a',
      accept: ['^ls\\s+-a$', '^ls\\s+--all$'],
      reject: ['ls', 'ls -l', 'ls -A', 'la'],
      hint: 'A single flag. Hidden entries are the ones whose names begin with a dot.',
      explain:
        'Without `-a` you cannot see `.bashrc`, `.ssh` or any other dotfile — which is most of the interesting configuration in a home directory.',
    },
    {
      id: 'change-to-var-log',
      prompt: 'Move to `/var/log`, using a path that works no matter where you are standing now.',
      answer: 'cd /var/log',
      accept: ['^cd\\s+/var/log/?$'],
      reject: ['cd var/log', 'cd ../var/log', 'ls /var/log', 'cd /var/logs'],
      explain:
        'The leading `/` makes this absolute. The same command typed from anywhere on the machine lands in the same place — which is why scripts use absolute paths.',
    },
    {
      id: 'long-listing-human',
      prompt: 'List the current directory in long format, with sizes you can actually read.',
      answer: 'ls -lh',
      accept: ['^ls\\s+-lh$', '^ls\\s+-hl$', '^ls\\s+-l\\s+-h$', '^ls\\s+-h\\s+-l$'],
      reject: ['ls -l', 'ls -h', 'ls -la', 'ls'],
      explain:
        'Short flags combine, so `-lh` and `-l -h` are the same thing. Without `-h` a file reads as `4096` instead of `4.0K`.',
    },
    {
      id: 'go-home',
      prompt: 'Return to your home directory from wherever you currently are.',
      answer: 'cd',
      accept: ['^cd$', '^cd\\s+~$', '^cd\\s+\\$HOME$', '^cd\\s+/home/\\w+$'],
      reject: ['cd ..', 'cd /', 'cd -', 'home'],
      explain:
        '`cd` with no argument goes home. `cd -` is different and worth knowing too: it returns you to the *previous* directory, which is invaluable when you are hopping between two places.',
    },
  ],
  terminal: {
    brief:
      'The sandbox starts in your home directory. Move around the machine and look at what is there.',
    objectives: [
      {
        id: 'reach-var-log',
        text: 'Move into `/var/log`',
        check: ({ shell }) => cwdIs(shell, '/var/log'),
      },
      {
        id: 'see-auth-log',
        text: 'List the contents of `/var/log` and find the authentication log',
        check: ({ output }) => outputContains(output, 'auth.log'),
      },
      {
        id: 'reveal-dotfiles',
        text: 'List your home directory including hidden files, so `.bashrc` appears',
        check: ({ output }) => outputContains(output, '.bashrc'),
      },
      {
        id: 'return-home',
        text: 'Return to your home directory with a command that works from anywhere',
        check: ({ line, shell }) =>
          commandMatches(line, /^cd(\s+(~|\$HOME))?$/) && cwdIs(shell, '/home/ash'),
      },
    ],
    solution: ['cd /var/log', 'ls', 'ls -a /home/ash', 'cd'],
  },
  quiz: [
    {
      id: 'absolute-vs-relative',
      question: 'Which of these means the same thing no matter which directory you run it from?',
      options: ['`cd /var/log`', '`cd var/log`', '`cd ../log`', '`cd log`'],
      answer: 0,
      explain:
        'The leading `/` makes it absolute, measured from the root. The other three are relative to wherever you happen to be.',
    },
    {
      id: 'hidden-files',
      question: 'What actually makes a file hidden on Linux?',
      options: [
        'Its name starts with a dot',
        'A hidden attribute set on the file',
        'Its permission bits deny reading',
        'It is owned by root',
      ],
      answer: 0,
      explain:
        'The dot is the whole mechanism, and `ls -a` reveals them. Hidden is a display convention, not a security feature.',
    },
    {
      id: 'cd-dash',
      question: 'You are in `/var/log`, then run `cd /etc`, then run `cd -`. Where are you?',
      options: ['`/var/log`', '`/etc`', 'Your home directory', 'The root directory `/`'],
      answer: 0,
      explain: '`cd -` returns to the previous directory, not the parent. `cd ..` is the parent.',
    },
  ],
  realMachineLab:
    'On your Mint laptop, visit five directories you have not opened before — try `/etc`, `/var/log`, `/usr/bin`, `/tmp` and `/boot`. In each, run `ls -lh` and write one sentence in your notes about what lives there and who owns it. Use `Tab` completion for every path; do not type any of them out in full.',
  seo: {
    description:
      'Navigate the Linux filesystem with cd, ls and pwd. Learn absolute versus relative paths, hidden dotfiles, and the ls flags worth memorising.',
    keywords: [
      'cd command',
      'ls command',
      'linux file paths',
      'absolute path',
      'relative path',
      'hidden files linux',
    ],
  },
};
