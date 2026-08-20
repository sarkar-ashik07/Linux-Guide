import { defineLesson } from '../../../authoring';
import { outputContains } from '../../../checks';

/**
 * The lesson that makes installing stop being magic.
 *
 * Everything here is checkable with commands from Chapters 1 to 8 — `which`,
 * `ls`, `cat`, `grep` — and that is the argument. A learner who can find the
 * files themselves does not have to take the package manager's word for
 * anything, which is the difference between using a tool and trusting one.
 */
export default defineLesson({
  slug: 'where-the-files-went',
  title: 'Where the files went',
  summary: 'Find every file a package put on the machine, and read the record the manager keeps.',
  minutes: 11,
  objectives: [
    'List the files a package installed',
    'Find out which package a file came from',
    'Read the record of what is installed',
    'Check an install using commands you already had',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Installing is not magic, and this lesson is where it stops looking like it. Install something, then go and find it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt install cowsay',
        'Reading package lists... Done',
        'Building dependency tree... Done',
        'The following NEW packages will be installed:',
        '  cowsay',
        '0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.',
        'After this operation, 96 kB of additional disk space will be used.',
        'Selecting previously unselected package cowsay.',
        'Unpacking cowsay (3.7.0-1) ...',
        'Setting up cowsay (3.7.0-1) ...',
        'ash@linux-box:~$ which cowsay',
        '/usr/bin/cowsay',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`which` is from Chapter 3, and it has no idea a package manager exists. It searched `$PATH` and found a file, because there is now a file to find.',
    },
    { type: 'heading', text: 'Every file, not just the program' },
    {
      type: 'paragraph',
      text: 'A package is usually more than one file. `dpkg -L` lists all of them.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ dpkg -L cowsay',
        '/.',
        '/usr',
        '/usr/bin',
        '/usr/bin/cowsay',
        '/usr/share',
        '/usr/share/doc',
        '/usr/share/doc/cowsay',
        '/usr/share/doc/cowsay/copyright',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The directories are listed as well as the files, because the package claims them too. Two things actually arrived: the program, and its paperwork.',
    },
    {
      type: 'table',
      headers: ['Path', 'What it is'],
      rows: [
        ['`/usr/bin/cowsay`', 'The program itself'],
        ['`/usr/share/doc/cowsay/`', 'Its documentation and licence'],
      ],
    },
    {
      type: 'note',
      text: 'Chapter 3 told you `/usr/share` holds things that are not programs. This is what it meant.',
    },
    { type: 'heading', text: 'The question the other way round' },
    {
      type: 'paragraph',
      text: 'You will more often find a file and wonder where it came from. `dpkg -S` answers that.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ dpkg -S /usr/bin/sort',
        'coreutils: /usr/bin/sort',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'So `sort` came from `coreutils`, along with `ls`, `cat` and most of Chapter 1. That is why removing it is not allowed.',
    },
    {
      type: 'note',
      text: 'This is genuinely useful on a machine you did not set up. A strange file in `/usr/bin` either belongs to a package or belongs to nobody, and the second is worth investigating.',
    },
    { type: 'heading', text: 'The record itself' },
    {
      type: 'paragraph',
      text: 'The manager remembers what is installed in a file, and you have been able to read files since Chapter 1.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -A 2 "Package: tree" /var/lib/dpkg/status',
        'Package: tree',
        'Status: install ok installed',
        'Version: 2.1.1-2',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'That is all "installed" means. A stanza in a text file, and some files on disk. Nothing is hidden anywhere else.',
    },
    {
      type: 'paragraph',
      text: 'It lives under `/var/lib`, which Chapter 3 described as what programs remember between runs. This is the clearest example on the machine.',
    },
    {
      type: 'warning',
      text: 'Read that file freely and never edit it. The manager writes it; editing it by hand tells lies to the program that trusts it most.',
    },
    { type: 'heading', text: 'Checking without trusting' },
    {
      type: 'paragraph',
      text: 'Four separate commands can confirm an install, and none of them is `apt`.',
    },
    {
      type: 'table',
      headers: ['Command', 'What it proves'],
      rows: [
        ['`which cowsay`', 'A file exists somewhere in `$PATH`'],
        ['`ls /usr/bin/cowsay`', 'That file is really there'],
        ['`dpkg -L cowsay`', 'Which files the package claims'],
        ['`grep cowsay /var/lib/dpkg/status`', 'The record says it is installed'],
      ],
    },
    {
      type: 'paragraph',
      text: 'If those four ever disagree, something is wrong — and knowing how to ask is how you would find out.',
    },
  ],
  commands: [
    { command: 'dpkg -L <name>', description: 'List every file a package installed' },
    { command: 'dpkg -S <file>', description: 'Say which package a file came from' },
    { command: 'cat /var/lib/dpkg/status', description: 'The record of what is installed' },
    {
      command: 'neofetch',
      description: 'Print what this machine is, by reading files you already know',
    },
  ],
  drills: [
    {
      id: 'list-package-files',
      prompt: 'List every file the package `cowsay` put on this machine.',
      answer: 'dpkg -L cowsay',
      accept: ['^dpkg -L cowsay$'],
      reject: ['dpkg -l cowsay', 'dpkg -S cowsay', 'apt show cowsay', 'ls /usr/bin/cowsay'],
      hint: 'A capital L. The lowercase one asks a different question.',
      explain: 'Lowercase `-l` lists packages; capital `-L` lists a package’s files.',
    },
    {
      id: 'which-package-owns',
      prompt: 'Find out which package the file `/usr/bin/grep` came from.',
      answer: 'dpkg -S /usr/bin/grep',
      accept: ['^dpkg -S /usr/bin/grep$'],
      reject: ['dpkg -L /usr/bin/grep', 'dpkg -S grep', 'which grep', 'apt show grep'],
      hint: 'Capital S, then the full path to the file.',
      explain: 'Useful on a machine you did not set up, when a file looks out of place.',
    },
    {
      id: 'find-in-the-record',
      prompt: 'Search the manager’s record for the word `cowsay`.',
      answer: 'grep cowsay /var/lib/dpkg/status',
      accept: ['^grep cowsay /var/lib/dpkg/status$'],
      reject: [
        'cat /var/lib/dpkg/status',
        'grep cowsay /var/lib/dpkg',
        'grep /var/lib/dpkg/status cowsay',
        'dpkg -l cowsay',
      ],
      hint: 'The `grep` you learned in Chapter 7, on an ordinary text file.',
      explain: 'Nothing special about that file. It is text, and your tools already work on it.',
    },
  ],
  lab: {
    brief:
      'Install something, then prove it arrived four different ways — only one of them using `apt`.',
    objectives: [
      {
        id: 'ch10-l4-install',
        text: 'Install `neofetch`',
        check: ({ output }) => outputContains(output, 'Setting up neofetch'),
      },
      {
        id: 'ch10-l4-which',
        text: 'Find the program’s file using the command from Chapter 3',
        check: ({ line, output }) =>
          line.startsWith('which') && outputContains(output, '/usr/bin/neofetch'),
      },
      {
        id: 'ch10-l4-files',
        text: 'List every file the package claims',
        check: ({ line, output }) =>
          line.startsWith('dpkg -L') && outputContains(output, '/usr/share/doc/neofetch'),
      },
      {
        id: 'ch10-l4-record',
        text: 'Find `neofetch` in the manager’s own record file',
        check: ({ line, output }) =>
          line.includes('/var/lib/dpkg/status') && outputContains(output, 'neofetch'),
      },
      {
        id: 'ch10-l4-owner',
        text: 'Ask which package `/usr/bin/cat` belongs to',
        check: ({ output }) => outputContains(output, 'coreutils'),
      },
      {
        id: 'ch10-l4-run',
        text: 'Run `neofetch` and see what it read',
        check: ({ output }) => outputContains(output, 'Kernel'),
      },
    ],
    solution: [
      'sudo apt install neofetch',
      'which neofetch',
      'dpkg -L neofetch',
      'grep neofetch /var/lib/dpkg/status',
      'dpkg -S /usr/bin/cat',
      'neofetch',
    ],
  },
  quiz: [
    {
      id: 'ch10-l4-dash-l',
      question: 'What is the difference between `dpkg -l` and `dpkg -L`?',
      options: [
        'Lowercase lists packages; capital lists one package’s files',
        'Lowercase is short output; capital is long output',
        'Lowercase is for installed packages; capital is for available ones',
        'There is no difference',
      ],
      answer: 0,
      explain: 'Two questions that happen to share a letter. The case is the whole difference.',
    },
    {
      id: 'ch10-l4-where-record',
      question: 'Where does the package manager keep its record of what is installed?',
      options: [
        'In a database only `apt` can open',
        'In a text file under `/var/lib`',
        'In `/etc/apt/sources.list`',
        'In each program’s own directory',
      ],
      answer: 1,
      explain: '`/var/lib` is where programs remember things between runs, as Chapter 3 said.',
    },
    {
      id: 'ch10-l4-which-knows',
      question:
        'Why does `which` find a newly installed program, despite knowing nothing about packages?',
      options: [
        'The package manager tells it about new programs',
        'It reads the same record file',
        'It searches `$PATH` for a file, and a file is now there',
        'The shell restarts after every install',
      ],
      answer: 2,
      explain: 'Installing put a file in `/usr/bin`. That is the whole of what changed.',
    },
    {
      id: 'ch10-l4-strange-file',
      question:
        'You find a program in `/usr/bin` and `dpkg -S` says no package owns it. What does that suggest?',
      options: [
        'The package manager needs its list refreshed',
        'It was put there by something other than the package manager',
        'The file is corrupt',
        'It belongs to a package that was removed',
      ],
      answer: 1,
      explain: 'Nothing is tracking it, so nothing will update or remove it. Worth looking into.',
    },
    {
      id: 'ch10-l4-doc',
      question:
        'A package installs into `/usr/bin` and `/usr/share/doc`. What is the second one for?',
      options: [
        'Temporary files used while installing',
        'The program’s settings',
        'Its documentation and licence',
        'A backup of the program',
      ],
      answer: 2,
      explain: '`/usr/share` holds things that are not programs, which Chapter 3 introduced.',
    },
  ],
  recap: {
    points: [
      'Installing puts real files on disk, and `which` finds them without knowing why.',
      '`dpkg -L` lists every file a package claims; `dpkg -S` says which package owns a file.',
      'The record of what is installed is a text file under `/var/lib`, readable with `grep`.',
      'A file in `/usr/bin` that no package owns was put there by something untracked.',
      'You can confirm an install four ways, and only one of them involves `apt`.',
    ],
    homework:
      'On your own machine, run `dpkg -S $(which ls)` — or `rpm -qf` if it uses `dnf` — and see which package your most-used command came from.',
  },
});
