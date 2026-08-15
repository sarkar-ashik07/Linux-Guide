import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The chapter's payoff: a command that does not work, then does, then does
 * not again.
 *
 * Chapter 9 taught that `sudo` elevates for one command and that changing the
 * machine needs root. Installing is the most ordinary reason a beginner ever
 * has to use it, so the refusal is shown first and the reason is the one they
 * already know.
 */
export default defineLesson({
  slug: 'installing-and-removing',
  title: 'Installing and removing',
  summary:
    'Install a package, watch a missing command start working, and take it off again cleanly.',
  minutes: 12,
  objectives: [
    'Install a package with the administrator',
    'Read what the manager says it will do',
    'Remove a package again',
    'Recognise when there is nothing to do',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Installing writes files into `/usr/bin`, which nobody but root may write to. So the first attempt fails, and the reason is Chapter 9’s.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ apt install cowsay',
        'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)',
        'E: Unable to acquire the dpkg frontend lock, are you root?',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two lines, and the second asks the real question. This is what a refusal looks like when a program is being careful rather than rude.',
    },
    { type: 'heading', text: 'Doing it properly' },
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
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read the middle of that. It names what it is about to install, counts it, and says how much disk it will use — before doing any of it.',
    },
    {
      type: 'warning',
      text: 'On a real machine that summary is a question, and you answer it. Read the list of packages before you say yes. If it wants to remove something, find out why.',
    },
    {
      type: 'paragraph',
      text: 'Now the command that failed a minute ago works.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cowsay Linux is a kernel',
        ' ___________________',
        '< Linux is a kernel >',
        ' -------------------',
        '        \\   ^__^',
        '         \\  (oo)\\_______',
        '            (__)\\       )\\/\\',
        '                ||----w |',
        '                ||     ||',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: 'Nothing about your shell changed. A file appeared in `/usr/bin`, and that was enough. The next lesson looks at exactly which files arrived.',
    },
    { type: 'heading', text: 'When there is nothing to do' },
    {
      type: 'paragraph',
      text: 'Asking for something you already have is not an error, and it is worth seeing so it does not alarm you.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt install tree',
        'Reading package lists... Done',
        'Building dependency tree... Done',
        'tree is already the newest version (2.1.1-2).',
        '0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four zeroes. It checked, found nothing to do, and stopped.',
    },
    { type: 'heading', text: 'Taking it back off' },
    {
      type: 'paragraph',
      text: 'Removing is the same shape, and the manager knows every file it laid down.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt remove cowsay',
        'Reading package lists... Done',
        'Building dependency tree... Done',
        'The following packages will be REMOVED:',
        '  cowsay',
        '0 upgraded, 0 newly installed, 1 to remove and 0 not upgraded.',
        'After this operation, 96 kB of disk space will be freed.',
        'Removing cowsay (3.7.0-1) ...',
        'ash@linux-box:~$ cowsay hi',
        "Command 'cowsay' not found, but can be installed with:",
        'sudo apt install cowsay',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Back where you started. That round trip is the thing worth trusting: installing is not a one-way door.',
    },
    {
      type: 'note',
      text: '`apt remove` leaves a package’s settings behind, in case you install it again. `apt purge` takes those too. Use `remove` unless you are sure.',
    },
    { type: 'heading', text: 'What it will not let you do' },
    {
      type: 'paragraph',
      text: 'Some packages hold the machine up. Ask to remove one and a real manager will warn you loudly.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo apt remove coreutils',
        'E: Removing coreutils would break this machine, so it is not allowed here.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'warning',
      text: 'A real machine would let you do this if you insisted, and you would lose `ls`, `cat` and `cp` in one command. Read what a removal is about to take.',
    },
  ],
  commands: [
    { command: 'sudo apt install <name>', description: 'Install a package' },
    { command: 'sudo apt remove <name>', description: 'Remove a package, keeping its settings' },
    { command: 'sudo apt purge <name>', description: 'Remove a package and its settings' },
    { command: 'cowsay <text>', description: 'Print text in a speech bubble — once installed' },
  ],
  drills: [
    {
      id: 'install-cowsay',
      prompt: 'Install the package `cowsay`.',
      answer: 'sudo apt install cowsay',
      accept: ['^sudo apt install cowsay$'],
      reject: [
        'apt install cowsay',
        'sudo apt cowsay',
        'sudo install cowsay',
        'sudo apt-get cowsay',
      ],
      hint: 'Writing into `/usr/bin` needs the administrator.',
      explain: 'Without `sudo` you get a lock-file error, which is asking whether you are root.',
    },
    {
      id: 'remove-cowsay',
      prompt: 'Remove the package `cowsay`, leaving any settings behind.',
      answer: 'sudo apt remove cowsay',
      accept: ['^sudo apt remove cowsay$'],
      reject: [
        'sudo apt purge cowsay',
        'sudo rm cowsay',
        'apt remove cowsay',
        'sudo apt uninstall cowsay',
      ],
      hint: 'Not `purge` — that one takes the settings as well.',
      explain: 'The manager knows every file it wrote, which is how it can take them all back.',
    },
    {
      id: 'purge-a-package',
      prompt: 'Remove the package `neofetch` **and** its settings.',
      answer: 'sudo apt purge neofetch',
      accept: ['^sudo apt purge neofetch$'],
      reject: [
        'sudo apt remove neofetch',
        'sudo purge neofetch',
        'apt purge neofetch',
        'sudo apt remove --settings neofetch',
      ],
      hint: 'One word instead of `remove`.',
      explain: 'Use this when you want no trace left, not when you might come back.',
    },
  ],
  lab: {
    brief:
      'Install something, prove it works, then take it off and prove it is gone. The refusal comes first.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch10-l3-refused',
        text: 'Try to install `cowsay` without administrator rights, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'are you root?'),
      },
      {
        id: 'ch10-l3-install',
        text: 'Install it properly',
        check: ({ line, output }) =>
          commandMatches(line, /^sudo apt install cowsay$/) && outputContains(output, 'Setting up'),
      },
      {
        id: 'ch10-l3-run-it',
        text: 'Run `cowsay` with any message and see the bubble',
        check: ({ line, output }) => line.startsWith('cowsay') && outputContains(output, '^__^'),
      },
      {
        id: 'ch10-l3-nothing-to-do',
        text: 'Ask to install `tree`, which is already here, and read the four zeroes',
        check: ({ output }) => outputContains(output, 'already the newest version'),
      },
      {
        id: 'ch10-l3-remove',
        text: 'Remove `cowsay` again',
        check: ({ output }) => outputContains(output, 'Removing cowsay'),
      },
      {
        id: 'ch10-l3-gone',
        text: 'Run `cowsay` once more and confirm it is gone',
        check: ({ errorOutput }) => errorContains(errorOutput, 'can be installed with'),
      },
    ],
    solution: [
      'apt install cowsay',
      'sudo apt install cowsay',
      'cowsay hello',
      'sudo apt install tree',
      'sudo apt remove cowsay',
      'cowsay hello',
    ],
  },
  quiz: [
    {
      id: 'ch10-l3-why-sudo',
      question: 'Why does installing need `sudo`?',
      options: [
        'Because downloading requires a password',
        'Because it writes files into directories only root may write to',
        'Because the package manager runs as a service',
        'Because ordinary users may not use the network',
      ],
      answer: 1,
      explain: '`/usr/bin` belongs to root. Chapter 9 already explained what happens without it.',
    },
    {
      id: 'ch10-l3-read-the-summary',
      question:
        'Before installing, `apt` lists what it will do and waits. Why is that list worth reading?',
      options: [
        'It shows how long the install will take',
        'It may include packages being removed, or many more than you asked for',
        'It is the only chance to change the version',
        'It shows which mirror will be used',
      ],
      answer: 1,
      explain: 'Asking for one thing can bring several. A removal in that list is worth a pause.',
    },
    {
      id: 'ch10-l3-remove-vs-purge',
      question: 'What does `apt purge` do that `apt remove` does not?',
      options: [
        'It removes the package faster',
        'It also removes packages that depended on it',
        'It also removes the package’s settings',
        'It removes the package from the available list',
      ],
      answer: 2,
      explain:
        'Settings survive a `remove` on purpose, so reinstalling puts you back where you were.',
    },
    {
      id: 'ch10-l3-four-zeroes',
      question:
        'You install something and get "0 upgraded, 0 newly installed, 0 to remove". What happened?',
      options: [
        'The install failed silently',
        'It was already installed, so there was nothing to do',
        'The package does not exist',
        'The list of software needs refreshing first',
      ],
      answer: 1,
      explain: 'It checked, found the newest version already there, and stopped.',
    },
    {
      id: 'ch10-l3-reversible',
      question: 'What makes removing a package clean, when deleting a downloaded program is not?',
      options: [
        'Packages are stored in one directory',
        'The manager recorded every file it wrote, so it can take them all back',
        'Removing runs a script the author wrote',
        'Packages are compressed, so they leave less behind',
      ],
      answer: 1,
      explain: 'The record is the whole point. A download leaves nothing that knows what it did.',
    },
  ],
  recap: {
    points: [
      'Installing writes into directories only root owns, so it needs `sudo`.',
      '`apt` says what it will install and how much disk it needs before doing it.',
      'A missing command starts working the moment its file lands in `/usr/bin`.',
      '`apt remove` takes the files back; `apt purge` takes the settings too.',
      'Asking for something already installed reports four zeroes and stops.',
    ],
    homework:
      'On your own machine, install something small and harmless — `cowsay`, `sl` or `figlet` — run it, then remove it. Read the summary before you say yes.',
  },
});
