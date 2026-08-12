import { outputContains } from '../../checks';
import type { Lesson } from '../../types';

export const lesson: Lesson = {
  id: '00-020',
  slug: 'reading-the-manual',
  phase: 0,
  title: 'Reading the manual',
  tagline: 'The single habit that makes every later lesson faster.',
  estimatedMinutes: 12,
  prerequisites: ['00-010'],
  outcomes: [
    'Open the manual page for any command',
    'Ask for a specific manual section, and know why you would',
    'Search the manual when you do not know the command name yet',
  ],
  body: [
    {
      type: 'paragraph',
      text: 'Your machine ships with documentation for nearly everything installed on it. It is offline, it matches your exact version, and almost nobody reads it. Learning to reach for `man` before a search engine is the highest-leverage habit in this whole course.',
    },
    {
      type: 'paragraph',
      text: 'It is not pleasant reading at first. Manual pages are reference material, not tutorials — written to be *searched*, not read start to finish. Once you stop trying to read them like an article, they get much easier.',
    },
    { type: 'heading', text: 'Moving around inside a manual page' },
    {
      type: 'table',
      headers: ['Key', 'What it does'],
      rows: [
        ['`/word`', 'Search forward for `word`'],
        ['`n`', 'Jump to the next match'],
        ['`Space`', 'Down one screen'],
        ['`q`', 'Quit — the one people get stuck without'],
      ],
    },
    { type: 'heading', text: 'Sections, and why `man passwd` can mean two things' },
    {
      type: 'paragraph',
      text: 'The manual is split into numbered sections. Some names appear in more than one, and you get section 1 unless you ask for another. This trips up everybody exactly once.',
    },
    {
      type: 'table',
      headers: ['Section', 'Contains', 'Example'],
      rows: [
        ['1', 'Commands you can run', '`man 1 passwd` — the program that changes your password'],
        ['5', 'File formats and config files', '`man 5 passwd` — the layout of `/etc/passwd`'],
        ['8', 'System administration commands', '`man 8 sudo`'],
      ],
    },
    {
      type: 'note',
      text: 'So `man passwd` gives you the command, and `man 5 passwd` gives you the file. Two completely different pages with the same name.',
    },
    { type: 'heading', text: 'When you do not know the command name' },
    {
      type: 'paragraph',
      text: '`man -k` searches the one-line description of every installed page. It is how you find a tool whose name you never knew.',
    },
    {
      type: 'terminal',
      lines: ['ash@mint-lab:~$ man -k permission', 'chmod (1)  - change file mode bits'],
    },
    {
      type: 'note',
      text: 'Two shortcuts worth knowing: `command --help` prints a short summary far quicker than the full page, and `tldr command` (install it with `apt install tldr`) shows practical examples instead of exhaustive reference.',
    },
  ],
  commands: [
    { command: 'man COMMAND', description: 'Open the manual page for a command' },
    { command: 'man SECTION PAGE', description: 'Open a specific section, e.g. `man 5 passwd`' },
    { command: 'man -k KEYWORD', description: 'Search page descriptions for a keyword' },
    { command: 'COMMAND --help', description: 'Print a short usage summary' },
    { command: 'type NAME', description: 'Say whether a name is a builtin, an alias or a program' },
  ],
  drills: [
    {
      id: 'open-man-ls',
      prompt: 'Open the manual page for `ls`.',
      answer: 'man ls',
      accept: ['^man\\s+ls$'],
      reject: ['ls --help', 'ls', 'help ls', 'man 5 ls'],
      explain:
        'With no section given, `man` returns the first match — section 1, the commands. That is what you want the vast majority of the time.',
    },
    {
      id: 'open-man-section-five',
      prompt:
        'Open the manual page describing the **format of the `/etc/passwd` file**, not the command that changes passwords.',
      answer: 'man 5 passwd',
      accept: ['^man\\s+5\\s+passwd$'],
      reject: ['man passwd', 'man 1 passwd', 'cat /etc/passwd', 'man passwd 5'],
      hint: 'File formats live in section 5. The section number goes before the page name.',
      explain:
        'Section 5 documents file formats. This exact page — the seven colon-separated fields of `/etc/passwd` — comes back in the permissions phase, and it is where you learn why a service account has `/usr/sbin/nologin` as its shell.',
    },
    {
      id: 'search-manual',
      prompt:
        'You do not know the name of the command that changes file permissions. Search the manual descriptions for the word `permission`.',
      answer: 'man -k permission',
      accept: ['^man\\s+-k\\s+permission$', '^apropos\\s+permission$'],
      reject: ['man permission', 'grep permission', 'man -f permission'],
      explain:
        '`man -k` and `apropos` are the same command. This is how you find a tool you cannot name — the reverse lookup that makes the manual usable when you are new.',
    },
  ],
  terminal: {
    brief:
      'The sandbox ships abridged manual pages for the commands used in this course. Use them to answer two questions you have not been told the answers to.',
    objectives: [
      {
        id: 'read-chmod-page',
        text: 'Open the manual page for `chmod`',
        check: ({ output }) => outputContains(output, 'change file mode bits'),
      },
      {
        id: 'read-passwd-file-format',
        text: 'Open the page describing the **format** of `/etc/passwd`, not the command',
        check: ({ output }) => outputContains(output, 'seven fields'),
      },
      {
        id: 'read-find-page',
        text: 'Find out which `find` option searches by permission bits',
        check: ({ output }) => outputContains(output, '-perm'),
      },
    ],
    solution: ['man chmod', 'man 5 passwd', 'man find'],
  },
  quiz: [
    {
      id: 'section-difference',
      question: 'What is the difference between `man passwd` and `man 5 passwd`?',
      options: [
        'The first shows the command that changes passwords; the second shows the format of the `/etc/passwd` file',
        'The second shows a shorter version of the same page',
        'The second only works as root',
        'There is no difference — `5` is ignored',
      ],
      answer: 0,
      explain:
        'Same name, two sections, two entirely different pages. `man` gives you section 1 unless you ask otherwise.',
    },
    {
      id: 'quit-man',
      question:
        'You are inside a manual page and want to get back to your prompt. What do you press?',
      options: ['`q`', '`Ctrl-C`', '`Esc`', '`Ctrl-D`'],
      answer: 0,
      explain:
        '`q` quits the pager. `Ctrl-C` is for interrupting a running command and will not reliably get you out of here.',
    },
    {
      id: 'unknown-command',
      question:
        'You need to do something but have no idea what the command is called. What do you try first?',
      options: [
        '`man -k` with a keyword describing the task',
        '`man` with a guess at the name',
        '`ls /usr/bin` and read every entry',
        'Reinstall the package that might contain it',
      ],
      answer: 0,
      explain:
        '`man -k` searches every installed page description. It is the reverse lookup: from what you want, to what it is called.',
    },
  ],
  realMachineLab:
    'On your Mint laptop, answer these from manual pages only — no web search. What does `ls -i` show, and what is that number? Using `man 5 passwd`, what is the seventh field of a line, and why is `/usr/sbin/nologin` a security-relevant value for it? Finally, run `man -k` with a keyword that interests you and open something you have never heard of.',
  seo: {
    description:
      'How to read Linux man pages: opening a manual page, choosing a section, searching with man -k, and why man 5 passwd differs from man passwd.',
    keywords: [
      'man pages',
      'linux manual',
      'man -k',
      'apropos',
      'linux documentation',
      'man sections',
    ],
  },
};
