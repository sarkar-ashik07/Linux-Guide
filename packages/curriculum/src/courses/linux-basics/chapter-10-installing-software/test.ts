import { commandMatches, errorContains, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 10.
 *
 * Nothing is recycled from the lessons. The lessons showed the refusal when
 * you forget `sudo`; the test describes somebody who has forgotten and asks
 * what they should read. The lessons demonstrated `update` against `upgrade`
 * by running both; the test gives a scenario where the order was wrong.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch10-package-definition',
      question: 'What is inside a package?',
      options: [
        'One program, with its version, documentation and a note of what else it needs',
        'A compressed copy of an entire machine',
        'Only the settings a program needs',
        'A list of websites the program may contact',
      ],
      answer: 0,
      explain: 'The note of what else it needs is the part a download can never carry.',
    },
    {
      kind: 'quiz',
      id: 'ch10-two-halves',
      question:
        'Somebody upgrades a machine that has not been touched for a month, and gets versions that are already out of date. What did they skip?',
      options: [
        'They needed to remove the old versions first',
        'They upgraded against a list they never refreshed',
        'They needed to restart before upgrading',
        'They were missing administrator rights',
      ],
      answer: 1,
      explain: 'The list is a local copy. Nothing refreshes it except the command that does.',
    },
    {
      kind: 'quiz',
      id: 'ch10-lock-message',
      question:
        'A command answers "Unable to acquire the dpkg frontend lock, are you root?". What is it telling you?',
      options: [
        'Another install is already running and must finish',
        'The package does not exist in the repository',
        'You are trying to change the machine without administrator rights',
        'The list of available software is out of date',
      ],
      answer: 2,
      explain:
        'It cannot take the lock because it may not write there. The last four words ask why.',
    },
    {
      kind: 'quiz',
      id: 'ch10-capital-l',
      question: 'Which command answers "what files did this package put on my machine"?',
      options: ['`dpkg -l NAME`', '`dpkg -L NAME`', '`dpkg -S NAME`', '`apt list NAME`'],
      answer: 1,
      explain: 'The case of the letter is the entire difference between two separate questions.',
    },
    {
      kind: 'quiz',
      id: 'ch10-owner-of-a-file',
      question: 'You find `/usr/bin/scan` and want to know where it came from. What do you run?',
      options: [
        '`dpkg -S /usr/bin/scan`',
        '`dpkg -L /usr/bin/scan`',
        '`apt show scan`',
        '`which scan`',
      ],
      answer: 0,
      explain: 'If nothing owns it, something other than the package manager put it there.',
    },
    {
      kind: 'quiz',
      id: 'ch10-record-location',
      question: 'The record of what is installed is a text file. Which directory holds it?',
      options: ['`/etc`', '`/usr/share`', '`/var/lib`', '`/usr/bin`'],
      answer: 2,
      explain: '`/etc` is settings a person writes. `/var/lib` is what a program remembers.',
    },
    {
      kind: 'quiz',
      id: 'ch10-purge-difference',
      question:
        'You remove a program, reinstall it later, and your old settings are still there. Which command did you use?',
      options: ['`apt purge`', '`apt remove`', '`apt clean`', '`dpkg -r`'],
      answer: 1,
      explain: 'Settings surviving is deliberate, and is the whole difference between the two.',
    },
    {
      kind: 'quiz',
      id: 'ch10-untracked-risk',
      question: 'What is the real problem with installing a program by downloading it?',
      options: [
        'It will be slower than a packaged version',
        'It cannot be run without `sudo`',
        'Nothing records its files, so nothing can update or remove it',
        'It will be installed into the wrong directory',
      ],
      answer: 2,
      explain: 'It also never gets a security fix, because nothing knows it is there.',
    },
    {
      kind: 'quiz',
      id: 'ch10-different-tool',
      question:
        'You sit down at a machine where `apt` does not exist. What is the most likely explanation?',
      options: [
        'Software cannot be installed on that machine',
        'It uses a different package manager, such as `dnf` or `pacman`',
        'The package manager has been removed',
        'You need to be root before `apt` appears',
      ],
      answer: 1,
      explain: 'The jobs are identical everywhere. Only the name of the tool changes.',
    },
    {
      kind: 'quiz',
      id: 'ch10-why-which-works',
      question: 'Why does a newly installed command start working without restarting the shell?',
      options: [
        'The shell watches the package manager',
        'A file appeared in a directory the shell already searches',
        'The package manager reloads the shell for you',
        'The command was already there but hidden',
      ],
      answer: 1,
      explain: '`$PATH` did not change. What changed is that there is now a file to find.',
    },
    {
      kind: 'quiz',
      id: 'ch10-depends-meaning',
      question: 'You ask to install one package and the summary lists six. What happened?',
      options: [
        'The other five are alternatives to choose from',
        'The other five were already queued from an earlier attempt',
        'The one you asked for depends on the other five',
        'The manager is upgrading unrelated packages at the same time',
      ],
      answer: 2,
      explain: 'That is the `Depends` line doing its job, and it is why reading it first helps.',
    },
    {
      kind: 'quiz',
      id: 'ch10-essential-warning',
      question: 'Why should a removal that takes `coreutils` with it be refused or questioned?',
      options: [
        'That package cannot be reinstalled afterwards',
        'It holds `ls`, `cat` and `cp`, so the machine stops being usable',
        'It is the package manager itself',
        'Its files are shared with the kernel',
      ],
      answer: 1,
      explain: 'A real machine will do it if you insist, which is why reading the list matters.',
    },
    {
      kind: 'command',
      id: 'ch10-test-install',
      prompt: 'Install the package `neofetch`.',
      answer: 'sudo apt install neofetch',
      accept: ['^sudo apt install neofetch$'],
      reject: [
        'apt install neofetch',
        'sudo apt neofetch',
        'sudo install neofetch',
        'sudo apt update neofetch',
      ],
      explain: 'Writing into `/usr/bin` is an administrator’s act, as everything there is.',
    },
    {
      kind: 'command',
      id: 'ch10-test-remove-settings',
      prompt: 'Remove the package `cowsay` and its settings, leaving no trace.',
      answer: 'sudo apt purge cowsay',
      accept: ['^sudo apt purge cowsay$'],
      reject: [
        'sudo apt remove cowsay',
        'sudo apt purge --settings cowsay',
        'apt purge cowsay',
        'sudo rm /usr/bin/cowsay',
      ],
      explain: 'The last option deletes the file and leaves the record claiming it is installed.',
    },
    {
      kind: 'command',
      id: 'ch10-test-list-files',
      prompt: 'List every file the package `tree` installed.',
      answer: 'dpkg -L tree',
      accept: ['^dpkg -L tree$'],
      reject: ['dpkg -l tree', 'dpkg -S tree', 'apt show tree', 'ls /usr/bin/tree'],
      explain: 'Lowercase asks whether it is installed. Capital asks what it brought with it.',
    },
    {
      kind: 'command',
      id: 'ch10-test-owner',
      prompt: 'Find out which package installed the file `/usr/bin/find`.',
      answer: 'dpkg -S /usr/bin/find',
      accept: ['^dpkg -S /usr/bin/find$'],
      reject: ['dpkg -L /usr/bin/find', 'dpkg -S find', 'which find', 'apt show find'],
      explain: 'The full path, not the bare name. You are asking about a file, not a program.',
    },
    {
      kind: 'command',
      id: 'ch10-test-refresh',
      prompt: 'Refresh the list of available software without changing any installed program.',
      answer: 'sudo apt update',
      accept: ['^sudo apt update$'],
      reject: ['sudo apt upgrade', 'apt update', 'sudo apt refresh', 'sudo apt list'],
      explain: 'The half that reads. The half that writes is the other word.',
    },
    {
      kind: 'command',
      id: 'ch10-test-details',
      prompt: 'Show the version, size and dependencies of the package `cowsay`.',
      answer: 'apt show cowsay',
      accept: ['^apt show cowsay$'],
      reject: ['apt search cowsay', 'dpkg -l cowsay', 'apt list cowsay', 'apt info cowsay'],
      explain: 'Reading it costs nothing and needs no administrator, so there is no reason not to.',
    },
  ],
  lab: {
    brief:
      'Find something, read about it, install it, prove where it went, and take it off again. Every goal is checked against the machine.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch10-lab-search',
        text: 'Search the available software for the word `talking`',
        check: ({ line, output }) =>
          line.startsWith('apt search') && outputContains(output, 'cowsay'),
      },
      {
        id: 'ch10-lab-read-first',
        text: 'Read the full entry for `cowsay` before installing anything',
        check: ({ line, output }) =>
          commandMatches(line, /^apt show cowsay$/) && outputContains(output, 'Installed-Size'),
      },
      {
        id: 'ch10-lab-refused',
        text: 'Try to install it without administrator rights, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'are you root?'),
      },
      {
        id: 'ch10-lab-install',
        text: 'Install it properly',
        check: ({ output }) => outputContains(output, 'Setting up cowsay'),
      },
      {
        id: 'ch10-lab-prove-file',
        text: 'Find the program’s file without using `apt` or `dpkg`',
        check: ({ line, output }) =>
          !line.includes('apt') &&
          !line.includes('dpkg') &&
          outputContains(output, '/usr/bin/cowsay'),
      },
      {
        id: 'ch10-lab-prove-record',
        text: 'Find `cowsay` in the manager’s own record file',
        check: ({ line, output }) =>
          line.includes('/var/lib/dpkg/status') && outputContains(output, 'cowsay'),
      },
      {
        id: 'ch10-lab-files',
        text: 'List every file the package claims, and see its documentation directory',
        check: ({ output }) => outputContains(output, '/usr/share/doc/cowsay'),
      },
      {
        id: 'ch10-lab-use-it',
        text: 'Run it, so it says something',
        check: ({ line, output }) => line.startsWith('cowsay') && outputContains(output, '^__^'),
      },
      {
        id: 'ch10-lab-remove',
        text: 'Take it off the machine again',
        check: ({ output }) => outputContains(output, 'Removing cowsay'),
      },
      {
        id: 'ch10-lab-gone',
        text: 'Confirm the file is gone from `/usr/bin`',
        check: ({ errorOutput }) => errorContains(errorOutput, 'No such file or directory'),
      },
    ],
    solution: [
      'apt search talking',
      'apt show cowsay',
      'apt install cowsay',
      'sudo apt install cowsay',
      'which cowsay',
      'grep cowsay /var/lib/dpkg/status',
      'dpkg -L cowsay',
      'cowsay hello',
      'sudo apt remove cowsay',
      'ls /usr/bin/cowsay',
    ],
  },
};

export default test;
