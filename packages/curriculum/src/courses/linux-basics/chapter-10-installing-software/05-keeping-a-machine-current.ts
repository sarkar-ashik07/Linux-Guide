import { defineLesson } from '../../../authoring';
import { outputContains } from '../../../checks';

/**
 * Updates, and the one distinction beginners get wrong for years:
 * `update` refreshes the list, `upgrade` changes the machine.
 *
 * The security argument is the reason the chapter ends here rather than on
 * installing. Nothing else in the course gives a learner a habit that matters
 * this much for so little effort.
 */
export default defineLesson({
  slug: 'keeping-a-machine-current',
  title: 'Keeping a machine current',
  summary:
    'Refresh the list of available software, apply updates, and understand why the two are separate.',
  minutes: 10,
  objectives: [
    'Refresh the list of available software',
    'Apply the updates that are waiting',
    'Say why these are two commands and not one',
    'Explain why updates are the cheapest security you get',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Your machine holds a copy of what the repository offers. That copy goes stale, because the repository keeps changing and your copy does not.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt update',
        'Hit:1 http://deb.example.org/linux stable InRelease',
        'Reading package lists... Done',
        'All packages are up to date.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read the last line carefully. It compared your list against your installed software and found nothing waiting.',
    },
    {
      type: 'warning',
      text: '`apt update` changed no program on this machine. It only refreshed the list. This is the single most misunderstood command in this chapter.',
    },
    { type: 'heading', text: 'The two halves' },
    {
      type: 'paragraph',
      text: 'The names are unhelpfully similar, and they do entirely different jobs.',
    },
    {
      type: 'table',
      headers: ['Command', 'What it changes'],
      rows: [
        ['`apt update`', 'Your list of what is available. No program changes'],
        ['`apt upgrade`', 'The programs themselves, to the versions on that list'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The order matters. Upgrading against a stale list installs yesterday’s idea of the newest version.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt upgrade',
        'Reading package lists... Done',
        'Building dependency tree... Done',
        'Calculating upgrade... Done',
        '0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Nothing to do here, because this sandbox ships current. On a machine left alone for a month, that line names dozens of packages.',
    },
    {
      type: 'note',
      text: 'You will see the two written together as `sudo apt update && sudo apt upgrade`. Chapter 8 explained the `&&`: run the second only if the first worked.',
    },
    { type: 'heading', text: 'Why this matters more than it looks' },
    {
      type: 'paragraph',
      text: 'Most break-ins do not use a clever new attack. They use an old one, against a machine that never installed the fix.',
    },
    {
      type: 'paragraph',
      text: 'When a flaw is found in a program, the people who maintain it publish a corrected version. It reaches you through the repository, and reaches your machine when you upgrade.',
    },
    {
      type: 'paragraph',
      text: 'Until then you are running the version with the known flaw, and the flaw is public.',
    },
    {
      type: 'warning',
      text: 'A machine that is never upgraded gets less safe every week it runs, without anything visibly changing. Nothing warns you.',
    },
    {
      type: 'paragraph',
      text: 'Two commands, once a week, is most of what personal machine security amounts to.',
    },
    { type: 'heading', text: 'Reading before you agree' },
    {
      type: 'paragraph',
      text: 'An upgrade is not automatically safe to wave through. Read the summary the same way you read an install.',
    },
    {
      type: 'table',
      headers: ['If the summary says', 'Then'],
      rows: [
        ['Only "upgraded"', 'Ordinary. Go ahead'],
        ['Something will be removed', 'Stop and find out what depends on it'],
        ['Far more packages than expected', 'Worth reading the list before agreeing'],
      ],
    },
    {
      type: 'note',
      text: 'The middle row is rare and worth catching. An upgrade that removes something is telling you a dependency changed underneath you.',
    },
    { type: 'heading', text: 'What you can do now' },
    {
      type: 'paragraph',
      text: 'That is the whole of package management for one machine: find, install, inspect, remove, and keep current.',
    },
    {
      type: 'table',
      headers: ['To', 'Run'],
      rows: [
        ['Look for something', '`apt search TERM`'],
        ['Read about it first', '`apt show NAME`'],
        ['Put it on', '`sudo apt install NAME`'],
        ['Find its files', '`dpkg -L NAME`'],
        ['Take it off', '`sudo apt remove NAME`'],
        ['Keep everything current', '`sudo apt update && sudo apt upgrade`'],
      ],
    },
  ],
  commands: [
    { command: 'sudo apt update', description: 'Refresh the list of available software' },
    { command: 'sudo apt upgrade', description: 'Install newer versions of what you have' },
  ],
  drills: [
    {
      id: 'refresh-the-list',
      prompt: 'Refresh this machine’s list of available software, without changing any program.',
      answer: 'sudo apt update',
      accept: ['^sudo apt update$'],
      reject: ['sudo apt upgrade', 'apt update', 'sudo apt refresh', 'sudo update'],
      hint: 'The one that reads, not the one that writes.',
      explain: 'It fetches the list and nothing else. No installed program changes.',
    },
    {
      id: 'apply-the-updates',
      prompt: 'Install newer versions of the programs already on this machine.',
      answer: 'sudo apt upgrade',
      accept: ['^sudo apt upgrade$'],
      reject: ['sudo apt update', 'sudo apt install --all', 'apt upgrade', 'sudo apt full'],
      hint: 'The other half of the pair.',
      explain: 'This is the half that changes the machine, which is why it comes second.',
    },
    {
      id: 'both-in-order',
      prompt:
        'Refresh the list and then upgrade, running the second only if the first worked, in one line.',
      answer: 'sudo apt update && sudo apt upgrade',
      accept: ['^sudo apt update && sudo apt upgrade$'],
      reject: [
        'sudo apt upgrade && sudo apt update',
        'sudo apt update; sudo apt upgrade',
        'sudo apt update | sudo apt upgrade',
        'sudo apt update and upgrade',
      ],
      hint: 'The operator from Chapter 8 that means "only if that worked".',
      explain: 'Upgrading against a stale list installs yesterday’s idea of the newest version.',
    },
  ],
  lab: {
    brief: 'Refresh, upgrade, and check that the machine is current. Then install one last thing.',
    objectives: [
      {
        id: 'ch10-l5-update',
        text: 'Refresh the list of available software',
        check: ({ line, output }) =>
          line.includes('apt update') && outputContains(output, 'up to date'),
      },
      {
        id: 'ch10-l5-upgrade',
        text: 'Apply any waiting upgrades',
        check: ({ line, output }) =>
          line.includes('apt upgrade') && outputContains(output, 'Calculating upgrade'),
      },
      {
        id: 'ch10-l5-both',
        text: 'Now run both in one line, the second only if the first works',
        check: ({ line }) => line.includes('&&') && line.includes('update'),
      },
      {
        id: 'ch10-l5-install',
        text: 'Install `cowsay` and have it say anything you like',
        check: ({ line, output }) => line.startsWith('cowsay') && outputContains(output, '^__^'),
      },
      {
        id: 'ch10-l5-count',
        text: 'Count what is installed now, using a pipe',
        check: ({ line, output }) =>
          line.includes('apt list') && line.includes('wc') && Number(output.trim()) > 1,
      },
    ],
    solution: [
      'sudo apt update',
      'sudo apt upgrade',
      'sudo apt update && sudo apt upgrade',
      'sudo apt install cowsay',
      'cowsay done',
      'apt list --installed | wc -l',
    ],
  },
  quiz: [
    {
      id: 'ch10-l5-update-does',
      question: 'What does `apt update` change on your machine?',
      options: [
        'It installs newer versions of your programs',
        'Both the list and the programs',
        'Only your list of what is available',
        'Nothing at all',
      ],
      answer: 2,
      explain:
        'No installed program changes. That is `upgrade`’s job, and it is a separate command.',
    },
    {
      id: 'ch10-l5-order',
      question: 'Why run `update` before `upgrade`?',
      options: [
        'Otherwise you upgrade against a stale list and miss the newest versions',
        'Otherwise `upgrade` refuses to run',
        'Because `update` frees the disk space `upgrade` needs',
        'Because `upgrade` cannot use the network',
      ],
      answer: 0,
      explain: 'A stale list means yesterday’s idea of what "newest" means.',
    },
    {
      id: 'ch10-l5-security',
      question: 'Why do updates matter for security?',
      options: [
        'Newer versions run faster and are harder to attack',
        'Updates change your passwords regularly',
        'Fixes for publicly known flaws reach you through them',
        'They remove programs you no longer use',
      ],
      answer: 2,
      explain: 'The flaw is public before your machine is fixed. Upgrading closes that gap.',
    },
    {
      id: 'ch10-l5-removal-warning',
      question: 'An upgrade summary says a package will be REMOVED. What should you do?',
      options: [
        'Agree — removals during an upgrade are routine',
        'Stop and find out what depended on it',
        'Run `apt update` again first',
        'Remove it yourself first, then upgrade',
      ],
      answer: 1,
      explain: 'It is rare, and it means a dependency changed underneath you.',
    },
    {
      id: 'ch10-l5-and-and',
      question: 'What does `&&` do in `sudo apt update && sudo apt upgrade`?',
      options: [
        'Runs both at the same time',
        'Runs the second only if the first succeeded',
        'Sends the output of the first into the second',
        'Runs the second whatever happens to the first',
      ],
      answer: 1,
      explain: 'Chapter 8 introduced it. A failed refresh should not be followed by an upgrade.',
    },
  ],
  recap: {
    points: [
      '`apt update` refreshes the list of what is available and changes no program.',
      '`apt upgrade` installs newer versions of what you already have.',
      'The order matters, which is why they are usually joined with `&&`.',
      'Most break-ins use known flaws against machines that never applied the fix.',
      'Read an upgrade summary the way you read an install, especially if it removes something.',
    ],
    homework:
      'On your own machine, run `sudo apt update && sudo apt upgrade` — or your system’s equivalent. Read the summary before agreeing, and make a habit of it weekly.',
  },
});
