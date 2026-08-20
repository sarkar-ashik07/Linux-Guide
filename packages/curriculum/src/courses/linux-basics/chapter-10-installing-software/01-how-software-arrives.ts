import { defineLesson } from '../../../authoring';
import { errorContains, outputContains } from '../../../checks';

/**
 * The concept lesson, and the one place the course has to admit that
 * distributions differ.
 *
 * The roadmap's instruction is to show the tools side by side and name the
 * pattern rather than the tool, because a beginner who learns `apt` as "how
 * Linux installs things" will be lost the first time they meet a machine that
 * has never heard of it.
 *
 * It opens on a refusal the learner can trigger themselves. "Command not
 * found, but can be installed with" is the most useful sentence a package
 * manager ever prints, and almost nobody reads it the first few times.
 */
export default defineLesson({
  slug: 'how-software-arrives',
  title: 'How software arrives',
  summary:
    'Find out where programs come from, why you do not download them, and what a package manager is for.',
  minutes: 10,
  objectives: [
    'Say what a repository and a package are',
    'Read the message a missing command gives you',
    'Explain why downloading a program is the wrong habit',
    'Recognise the same pattern under a different command name',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every command you have run lives in a file. Chapter 3 showed you where: `/usr/bin`, one file per program. This chapter is about putting new files there.',
    },
    {
      type: 'paragraph',
      text: 'Start by asking for something that is not there.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cowsay hello',
        "Command 'cowsay' not found, but can be installed with:",
        'sudo apt install cowsay',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read that second line. The machine did not only refuse. It told you the exact command that would fix it.',
    },
    {
      type: 'note',
      text: 'This message is worth trusting. It is generated from a real list of available software, not a guess at what you meant.',
    },
    { type: 'heading', text: 'Where the software is' },
    {
      type: 'paragraph',
      text: 'Somewhere there is a **repository**: a collection of programs, kept by the people who maintain your system.',
    },
    {
      type: 'paragraph',
      text: 'Your machine holds a list of what that collection contains. Each entry is a **package** — one program, its version, its documentation, and a note of what else it needs.',
    },
    {
      type: 'paragraph',
      text: 'The **package manager** is the program that reads the list, fetches what you asked for, and writes it into the right places.',
    },
    {
      type: 'table',
      headers: ['Word', 'What it means'],
      rows: [
        ['Repository', 'A collection of software somebody maintains for your system'],
        ['Package', 'One program, packed up with its version and documentation'],
        ['Index', 'Your machine’s copy of the list of what is available'],
        ['Package manager', 'The program that installs, removes and keeps track'],
      ],
    },
    { type: 'heading', text: 'Why not just download it' },
    {
      type: 'paragraph',
      text: 'On other systems you find a website, download a file and run it. That habit is worth losing.',
    },
    {
      type: 'paragraph',
      text: 'A repository gives you three things a download does not.',
    },
    {
      type: 'table',
      headers: ['You get', 'Because'],
      rows: [
        ['Something checked', 'Somebody maintains it, and the download is signed'],
        ['Everything it needs', 'The package says what else it depends on'],
        ['A way back out', 'The manager remembers every file, so it can remove them all'],
      ],
    },
    {
      type: 'warning',
      text: 'A downloaded program is one nobody is tracking. Nothing knows where it put its files, and nothing will clean up after it.',
    },
    { type: 'heading', text: 'The same idea, different words' },
    {
      type: 'paragraph',
      text: 'This is the one place where distributions genuinely differ. The idea is shared and the command is not.',
    },
    {
      type: 'table',
      headers: ['Job', 'Debian and Ubuntu', 'Fedora', 'Arch'],
      rows: [
        ['Refresh the list', '`apt update`', '`dnf check-update`', '`pacman -Sy`'],
        ['Install something', '`apt install NAME`', '`dnf install NAME`', '`pacman -S NAME`'],
        ['Remove something', '`apt remove NAME`', '`dnf remove NAME`', '`pacman -R NAME`'],
        ['Search for something', '`apt search TERM`', '`dnf search TERM`', '`pacman -Ss TERM`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Read the first column, not the others. Every row is the same job under a different name.',
    },
    {
      type: 'note',
      text: 'This sandbox uses `apt`, as most beginner machines do. If yours answers "command not found" for it, look up which of the others your system uses.',
    },
    { type: 'heading', text: 'Where the list comes from' },
    {
      type: 'paragraph',
      text: 'The addresses your machine fetches from are written in a file, and you can read it with `cat`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/apt/sources.list',
        'deb http://deb.example.org/linux stable main contrib',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One line, one repository. A real machine usually has a handful, and adding a line is how you add a source.',
    },
    {
      type: 'warning',
      text: 'Adding a line here means trusting whoever runs that address to put software on your machine. Do it rarely, and only for people you have reason to trust.',
    },
  ],
  commands: [
    { command: 'apt search <term>', description: 'Look for a package by name or description' },
    { command: 'apt install <name>', description: 'Install a package — needs `sudo`' },
    { command: 'apt remove <name>', description: 'Remove a package — needs `sudo`' },
    { command: 'cat /etc/apt/sources.list', description: 'See where your machine fetches from' },
    {
      command: 'cowsay <text>',
      description: 'A program this machine does not have yet — run it to see the refusal',
    },
  ],
  drills: [
    {
      id: 'read-the-sources',
      prompt: 'Show the file that lists where this machine fetches software from.',
      answer: 'cat /etc/apt/sources.list',
      accept: ['^cat /etc/apt/sources\\.list$'],
      reject: ['cat /etc/sources.list', 'ls /etc/apt', 'cat /etc/apt/sources', 'apt sources'],
      hint: 'It lives under `/etc`, which Chapter 3 told you holds settings a person writes.',
      explain: 'One line per repository. This is the whole of what your machine trusts.',
    },
    {
      id: 'ask-for-cowsay',
      prompt: 'Run `cowsay` with the word `hello`, even though it is not installed yet.',
      answer: 'cowsay hello',
      accept: ['^cowsay hello$'],
      reject: ['apt install cowsay', 'cowsay', 'sudo cowsay hello', 'which cowsay'],
      hint: 'Just run it. The refusal is the point.',
      explain: 'The message names the package **and** the command that would install it.',
    },
  ],
  lab: {
    brief:
      'Meet the refusal, and read where this machine gets its software. Nothing here changes anything.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch10-l1-missing',
        text: 'Run `cowsay` and read what it says',
        check: ({ errorOutput }) => errorContains(errorOutput, 'can be installed with'),
      },
      {
        id: 'ch10-l1-sources',
        text: 'Show the file that lists this machine’s software sources',
        check: ({ output }) => outputContains(output, 'deb http://'),
      },
      {
        id: 'ch10-l1-search',
        text: 'Search the available software for the word `cow`',
        check: ({ line, output }) =>
          line.startsWith('apt search') && outputContains(output, 'cowsay'),
      },
    ],
    solution: ['cowsay hello', 'cat /etc/apt/sources.list', 'apt search cow'],
  },
  quiz: [
    {
      id: 'ch10-l1-repository',
      question: 'What is a repository?',
      options: [
        'A folder on your machine holding downloaded files',
        'The directory where programs are installed',
        'A backup of your installed programs',
        'A collection of software maintained for your system, that your machine fetches from',
      ],
      answer: 3,
      explain: 'Your machine keeps a list of what it holds, and fetches from it on request.',
    },
    {
      id: 'ch10-l1-why-not-download',
      question: 'Why is downloading a program from a website a worse habit on Linux?',
      options: [
        'Nothing is tracking it, so nothing knows its files or can remove them',
        'Downloads are slower than the package manager',
        'Downloaded programs cannot be run at all',
        'It uses more disk space',
      ],
      answer: 0,
      explain: 'The manager keeps a record of every file. A download leaves no record behind.',
    },
    {
      id: 'ch10-l1-not-found-message',
      question:
        'A command you have not installed prints "not found, but can be installed with". Where did that suggestion come from?',
      options: [
        'A guess based on how the name is spelled',
        'A search of the internet made when you pressed Enter',
        'The list of available software your machine already holds',
        'A record of commands other people have run',
      ],
      answer: 2,
      explain: 'That is why it can name the exact package: it is reading a list, not guessing.',
    },
    {
      id: 'ch10-l1-other-tools',
      question: 'Your machine answers "command not found" for `apt`. What does that tell you?',
      options: [
        'The machine has no package manager',
        'You need to install `apt` first',
        'It uses a different one, such as `dnf` or `pacman`',
        'You are not allowed to install software',
      ],
      answer: 2,
      explain: 'The jobs are the same everywhere. Only the name of the tool changes.',
    },
  ],
  recap: {
    points: [
      'Programs are files in `/usr/bin`, and installing means putting files there.',
      'A repository holds software; a package is one program with its version and documentation.',
      'The package manager reads the list, fetches what you ask for, and keeps a record.',
      'That record is what makes removing possible, and why downloading is a worse habit.',
      '`apt`, `dnf` and `pacman` do the same jobs under different names.',
    ],
    homework:
      'On your own machine, run `cat /etc/apt/sources.list` — or `cat /etc/yum.repos.d/*.repo` if it uses `dnf`. See how many places it is willing to fetch from.',
  },
});
