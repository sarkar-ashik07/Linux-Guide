import { defineLesson } from '../../../authoring';
import { outputContains } from '../../../checks';

/**
 * Searching before installing, which is the habit worth building.
 *
 * The pipeline chapter is doing real work here: `apt list --installed` prints
 * more than a screen, and the learner already knows what to do about that.
 * Nothing new has to be taught to make the output manageable.
 */
export default defineLesson({
  slug: 'finding-a-package',
  title: 'Finding a package',
  summary:
    'Search the available software, read what a package claims about itself, and list what is already here.',
  minutes: 10,
  objectives: [
    'Search for a package by name or description',
    'Read the details of a package before installing it',
    'List what is already installed',
    'Check whether one particular thing is present',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You rarely know the exact name of what you want. Searching is the first step, and it costs nothing — it only reads the list.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apt search cow',
        'Sorting... Done',
        'Full Text Search... Done',
        '',
        'cowsay/stable 3.7.0-1 amd64',
        '  a configurable talking cow',
        '',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The search covers descriptions as well as names, so a word describing the job usually finds the tool.',
    },
    {
      type: 'paragraph',
      text: 'Read the first line. `cowsay` is the package name, `stable` is the part of the repository it came from, and `3.7.0-1` is the version.',
    },
    {
      type: 'note',
      text: 'On a real machine a search returns dozens of results. This is where `| head` and `| grep` from Chapter 8 earn their keep.',
    },
    { type: 'heading', text: 'Looking closer' },
    {
      type: 'paragraph',
      text: 'A one-line summary is rarely enough to decide. `apt show` gives you the whole entry.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apt show cowsay',
        'Package: cowsay',
        'Version: 3.7.0-1',
        'Priority: optional',
        'Installed-Size: 96 kB',
        'Depends: (none)',
        'Download-Size: 32 kB',
        'APT-Manual-Installed: no',
        'Description: a configurable talking cow',
        ' Prints whatever you give it in a speech bubble, spoken by an ASCII cow.',
        ' It does nothing useful, which makes it the safest possible thing to',
        ' practise installing and removing.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Three lines here matter more than the rest.',
    },
    {
      type: 'table',
      headers: ['Line', 'Why you care'],
      rows: [
        ['`Depends`', 'What else has to be installed for this to work'],
        ['`Installed-Size`', 'How much disk it will take once unpacked'],
        ['`APT-Manual-Installed`', '`no` means it is not on this machine yet'],
      ],
    },
    {
      type: 'paragraph',
      text: '`Depends` is the one people are surprised by. Ask for one package and you may get several, because it cannot work alone.',
    },
    { type: 'heading', text: 'What is already here' },
    {
      type: 'paragraph',
      text: 'Before installing anything, it is worth knowing what you already have.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apt list --installed | head -n 6',
        'Listing... Done',
        'coreutils/stable 9.4-3 amd64 [installed]',
        'bash/stable 5.2.21-2 amd64 [installed]',
        'grep/stable 3.11-4 amd64 [installed]',
        'findutils/stable 4.9.0-5 amd64 [installed]',
        'sed/stable 4.9-2 amd64 [installed]',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Every command you have learned came from one of these. `ls` and `cat` are in `coreutils`; `grep` has a package to itself.',
    },
    {
      type: 'note',
      text: 'A real machine lists a few thousand. The pipe is not a convenience here, it is the only way to read the answer.',
    },
    { type: 'heading', text: 'Asking about one thing' },
    {
      type: 'paragraph',
      text: 'To check a single package, `dpkg -l` with a name is shorter than searching the whole list.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ dpkg -l tree',
        'Desired=Unknown/Install/Remove/Purge/Hold',
        '| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend',
        '||/ Name             Version      Description',
        '+++-================-============-===============================================',
        'ii  tree             2.1.1-2      show a directory as an indented tree',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The four header lines explain the letters in the left column. `ii` is the one you want: installed, and in the state it should be.',
    },
    {
      type: 'note',
      text: '`dpkg` is the layer underneath `apt`. It handles one package at a time and keeps the records; `apt` works out what you need and calls it.',
    },
  ],
  commands: [
    { command: 'apt search <term>', description: 'Search names and descriptions' },
    { command: 'apt show <name>', description: 'Show a package’s version, size and dependencies' },
    { command: 'apt list --installed', description: 'List everything installed' },
    { command: 'dpkg -l <name>', description: 'Ask about one package' },
  ],
  drills: [
    {
      id: 'search-for-a-word',
      prompt: 'Search the available software for the word `system`.',
      answer: 'apt search system',
      accept: ['^apt search system$'],
      reject: ['apt find system', 'apt search', 'apt show system', 'search system'],
      hint: 'The subcommand is the ordinary English word for it.',
      explain: 'Descriptions are searched too, so a word for the job often finds the tool.',
    },
    {
      id: 'show-the-details',
      prompt: 'Show the full entry for the package `neofetch`.',
      answer: 'apt show neofetch',
      accept: ['^apt show neofetch$'],
      reject: ['apt search neofetch', 'apt info neofetch', 'apt list neofetch', 'neofetch --help'],
      hint: 'One word, and it is the one that means "show me this".',
      explain: 'Read `Depends` before you install anything you have not met before.',
    },
    {
      id: 'list-installed',
      prompt: 'List every package installed on this machine.',
      answer: 'apt list --installed',
      accept: ['^apt list --installed$'],
      reject: ['apt list', 'apt installed', 'dpkg -l --installed', 'apt list -installed'],
      hint: 'Two dashes before the word.',
      explain: 'On a real machine, pipe this into `wc -l` before you pipe it anywhere else.',
    },
    {
      id: 'ask-about-one',
      prompt: 'Ask whether the package `tree` is installed, using the tool underneath `apt`.',
      answer: 'dpkg -l tree',
      accept: ['^dpkg -l tree$'],
      reject: ['apt list tree', 'dpkg -L tree', 'dpkg tree', 'dpkg -l'],
      hint: 'Three letters, then a lowercase L, then the name.',
      explain: '`ii` in the left column means installed and correctly set up.',
    },
  ],
  lab: {
    brief:
      'Search before you install. Every command here only reads — nothing on this machine changes.',
    objectives: [
      {
        id: 'ch10-l2-search',
        text: 'Search the available software for the word `talking`',
        check: ({ line, output }) =>
          line.startsWith('apt search') && outputContains(output, 'cowsay'),
      },
      {
        id: 'ch10-l2-show',
        text: 'Show the full entry for `cowsay`, and find its size',
        check: ({ output }) => outputContains(output, 'Installed-Size'),
      },
      {
        id: 'ch10-l2-not-installed',
        text: 'From that entry, see that it is not installed yet',
        check: ({ output }) => outputContains(output, 'APT-Manual-Installed: no'),
      },
      {
        id: 'ch10-l2-count',
        text: 'Count how many packages are installed, using a pipe',
        check: ({ line, output }) =>
          line.includes('apt list') && line.includes('wc') && Number(output.trim()) > 1,
      },
      {
        id: 'ch10-l2-one-package',
        text: 'Ask the lower-level tool whether `sed` is installed',
        check: ({ line, output }) => line.startsWith('dpkg -l') && outputContains(output, 'ii'),
      },
    ],
    solution: [
      'apt search talking',
      'apt show cowsay',
      'apt show cowsay',
      'apt list --installed | wc -l',
      'dpkg -l sed',
    ],
  },
  quiz: [
    {
      id: 'ch10-l2-search-covers',
      question: 'What does `apt search` look through?',
      options: [
        'Package names only',
        'The files inside each package',
        'Names and descriptions',
        'Only packages you have already installed',
      ],
      answer: 2,
      explain: 'That is why a word describing the job usually finds the tool that does it.',
    },
    {
      id: 'ch10-l2-depends',
      question: 'Why is the `Depends` line worth reading before installing?',
      options: [
        'It lists the machines the package works on',
        'It shows how much disk the package needs',
        'It names other packages that will be installed alongside it',
        'It shows who maintains the package',
      ],
      answer: 2,
      explain: 'Ask for one thing and you may get several, because it cannot run alone.',
    },
    {
      id: 'ch10-l2-ii',
      question: 'In the output of `dpkg -l`, what does `ii` at the start of a line mean?',
      options: [
        'The package is installed and correctly set up',
        'The package is available but not installed',
        'The package is broken',
        'The package was installed twice',
      ],
      answer: 0,
      explain: 'The header lines above the table are there to explain exactly these letters.',
    },
    {
      id: 'ch10-l2-which-layer',
      question: 'How do `apt` and `dpkg` differ?',
      options: [
        '`dpkg` is the newer replacement for `apt`',
        'They are two names for the same program',
        '`apt` is for installing and `dpkg` is for removing',
        '`apt` works out what you need and calls `dpkg`, which handles one package',
      ],
      answer: 3,
      explain: 'Dependencies are `apt`’s job. Unpacking and record-keeping are `dpkg`’s.',
    },
  ],
  recap: {
    points: [
      '`apt search` looks through names and descriptions, and changes nothing.',
      '`apt show` gives the version, the size, and what else will come with it.',
      '`apt list --installed` is long enough that a pipe is the only way to read it.',
      '`dpkg -l NAME` answers about one package, and `ii` means it is properly installed.',
      '`apt` decides what is needed; `dpkg` does the unpacking and keeps the records.',
    ],
    homework:
      'On your own machine, run `apt list --installed | wc -l` and see how many packages are keeping it running. Then pick one you do not recognise and run `apt show` on it.',
  },
});
