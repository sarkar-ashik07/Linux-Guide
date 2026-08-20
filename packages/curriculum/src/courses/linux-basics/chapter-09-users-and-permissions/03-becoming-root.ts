import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The lesson is about discipline more than about a command.
 *
 * `sudo` is three keystrokes and beginners learn to type it reflexively when
 * anything is refused. The habit worth building is the opposite: read the
 * refusal first, and elevate only when the answer is genuinely "this needs
 * root". The one-command-only behaviour is demonstrated rather than asserted,
 * because it is the fact that makes the discipline possible.
 */
export default defineLesson({
  slug: 'becoming-root',
  title: 'Becoming root, briefly',
  summary:
    'Run a single command as the administrator, see that the next one is you again, and learn why nobody works as root.',
  minutes: 10,
  objectives: [
    'Run one command as the administrator',
    'Show that the elevation ends immediately',
    'Say what makes root different from every other account',
    'Explain why staying as root is a bad idea',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 3 told you that `root` is user 0. This lesson is about what that means and how to borrow it.',
    },
    { type: 'heading', text: 'What root actually is' },
    {
      type: 'paragraph',
      text: 'Every permission check you have met — the nine letters, the owner, the group — is skipped entirely for user 0.',
    },
    {
      type: 'paragraph',
      text: 'Root is not an account with a lot of permissions. It is the account the permission system does not apply to.',
    },
    {
      type: 'note',
      text: 'That is why there is no "are you sure" anywhere. As root, every command you type is allowed by definition, including the ones you did not mean.',
    },
    { type: 'heading', text: 'Borrowing it for one command' },
    {
      type: 'paragraph',
      text: 'You have used `sudo` twice already. Here is what it does.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat /etc/shadow',
        'cat: /etc/shadow: Permission denied',
        'ash@linux-box:~$ sudo cat /etc/shadow',
        'root:!:19700:0:99999:7:::',
        'ash:$6$rounds=656000$SALT$HASH:19800:0:99999:7:::',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The file Chapter 3 refused you, opened. Those are the password hashes, which is why the group is `shadow` and why you are not in it.',
    },
    { type: 'heading', text: 'It ends when the command does' },
    {
      type: 'paragraph',
      text: 'This is the part that matters, and it is worth proving rather than believing.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo whoami',
        'root',
        'ash@linux-box:~$ whoami',
        'ash',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The first command genuinely ran as root. The second, typed a second later, is you again.',
    },
    {
      type: 'note',
      text: '`sudo` elevates exactly one command. There is no mode to leave and nothing to remember to turn off, which is the whole reason it is safer than the alternative.',
    },
    { type: 'heading', text: 'The alternative' },
    {
      type: 'paragraph',
      text: '`su` switches you to another account and leaves you there until you type `exit`. Before `sudo` existed, that was how everybody did it.',
    },
    {
      type: 'paragraph',
      text: 'The difference is not convenience. It is how long the danger lasts.',
    },
    {
      type: 'table',
      headers: ['Compared on', '`sudo <command>`', '`su`'],
      rows: [
        ['Elevated for', 'One command', 'Until you leave'],
        ['Recorded in the log', 'Every command', 'The switch only'],
        ['A mistyped `rm`', 'Only if you typed `sudo` first', 'Any time, silently'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The middle row is worth reading twice. Chapter 3 showed you a `sudo` line in the authentication log, and that record exists for every elevated command.',
    },
    { type: 'heading', text: 'Who is allowed' },
    {
      type: 'paragraph',
      text: 'Not everybody may use `sudo`. The list lives in `/etc/sudoers`, and reading it needs root, which tells you something in itself.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ sudo cat /etc/sudoers',
        'root       ALL=(ALL:ALL) ALL',
        '%sudo      ALL=(ALL:ALL) ALL',
        'backup-svc ALL=(root) NOPASSWD: /usr/bin/tar',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The `%` means a group rather than a person. So anybody in the `sudo` group may run anything — and `groups` told you in Chapter 3 that you are in it.',
    },
    {
      type: 'paragraph',
      text: 'The third line is narrower: one account, one program, and no password. That is how a backup job gets the access it needs and nothing else.',
    },
    { type: 'heading', text: 'The discipline' },
    {
      type: 'paragraph',
      text: 'The habit to build is not "use sudo when something is refused". It is the opposite.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        '**Read the refusal.** Chapter 6 taught you that a refusal usually names the thing that stopped you.',
        '**Work out whether root is really the answer.** Often the fix is `chmod` on a file you already own.',
        '**If it is, elevate one command.** Not a session, not a shell.',
        '**Never run a whole shell as root** to save typing four characters.',
      ],
    },
    {
      type: 'warning',
      text: 'The most expensive mistakes in Linux are ordinary commands typed by somebody who forgot they were root. `sudo` is safer because there is nothing to forget.',
    },
  ],
  commands: [
    { command: 'sudo <command>', description: 'Run exactly one command as the administrator' },
    { command: 'sudo cat /etc/shadow', description: 'Read a file only root may read' },
    { command: 'sudo whoami', description: 'Prove the elevation is real' },
    { command: 'sudo cat /etc/sudoers', description: 'See who is allowed to use `sudo`' },
  ],
  drills: [
    {
      id: 'read-the-shadow',
      prompt: 'Read `/etc/shadow`, which your own account is refused.',
      answer: 'sudo cat /etc/shadow',
      accept: ['^sudo cat /etc/shadow$'],
      reject: [
        'cat /etc/shadow',
        'su cat /etc/shadow',
        'sudo cat /etc/passwd',
        'sudo chmod 644 /etc/shadow',
      ],
      hint: 'One word in front of the command you would otherwise type.',
      explain:
        'Changing its permissions instead would leave every password hash on the machine readable by anybody.',
    },
    {
      id: 'prove-elevation',
      prompt: 'Prove that a command really did run as the administrator.',
      answer: 'sudo whoami',
      accept: ['^sudo whoami$'],
      reject: ['whoami', 'sudo id', 'su whoami', 'echo $USER'],
      hint: 'The command from Chapter 1 that prints who you are, elevated.',
      explain: 'It answers `root`. Run it again without `sudo` and it answers `ash`.',
    },
    {
      id: 'who-may-elevate',
      prompt: 'Read the file that lists who is allowed to use `sudo`.',
      answer: 'sudo cat /etc/sudoers',
      accept: ['^sudo cat /etc/sudoers$'],
      reject: ['cat /etc/sudoers', 'sudo cat /etc/passwd', 'groups', 'sudo cat /etc/group'],
      hint: 'It is in the settings directory, and reading it needs the thing it grants.',
      explain:
        'A `%` in front of a name means a group. You are in `sudo`, which is why any of this works.',
    },
  ],
  lab: {
    brief:
      'Borrow the administrator for one command at a time, and prove to yourself that you gave it straight back.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch9-l3-refused',
        text: 'Try to read `/etc/shadow` as yourself, and be refused',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch9-l3-elevated',
        text: 'Read it as the administrator',
        check: ({ output }) => outputContains(output, 'rounds=656000'),
      },
      {
        id: 'ch9-l3-prove-root',
        text: 'Show that a command run this way really is root',
        check: ({ line, output }) =>
          commandMatches(line, /^sudo whoami$/) && outputContains(output, 'root'),
      },
      {
        id: 'ch9-l3-back-to-you',
        text: 'Now ask again without elevating, and see that you are yourself',
        check: ({ line, output }) =>
          commandMatches(line, /^whoami$/) && outputContains(output, 'ash'),
      },
      {
        id: 'ch9-l3-sudoers',
        text: 'Read the file that decides who may elevate at all',
        check: ({ output }) => outputContains(output, '%sudo'),
      },
      {
        id: 'ch9-l3-your-groups',
        text: 'Check that you are in the group that file grants it to',
        check: ({ line, output }) =>
          commandMatches(line, /^groups$/) && outputContains(output, 'sudo'),
      },
    ],
    solution: [
      'cat /etc/shadow',
      'sudo cat /etc/shadow',
      'sudo whoami',
      'whoami',
      'sudo cat /etc/sudoers',
      'groups',
    ],
  },
  quiz: [
    {
      id: 'ch9-l3-what-root-is',
      question: 'What makes `root` different from an account with every permission granted?',
      options: [
        'Root has permissions on every file, added one by one',
        'The permission checks are skipped for user 0 entirely',
        'Root belongs to every group on the machine',
        'Root is the only account that may log in remotely',
      ],
      answer: 1,
      explain:
        'It is not a well-equipped account. It is the account the rules do not apply to, which is why there is never a warning.',
    },
    {
      id: 'ch9-l3-how-long',
      question: 'You run `sudo whoami` and it prints `root`. What are you for the next command?',
      options: [
        'Root, until you type `exit`',
        'Root, until the terminal is closed',
        'Yourself again — the elevation covered one command',
        'Root, for a few minutes',
      ],
      answer: 2,
      explain: 'There is no mode to leave and nothing to forget to turn off. That is the safety.',
    },
    {
      id: 'ch9-l3-sudo-vs-su',
      question: 'Why do shared machines prefer `sudo` to `su`?',
      options: [
        '`su` is an older command that no longer works',
        '`sudo` does not need a password',
        '`su` cannot run administrative commands',
        'Every elevated command is recorded, and the danger lasts one command',
      ],
      answer: 3,
      explain:
        'Chapter 3 showed you a `sudo` line in the authentication log. `su` records the switch and nothing after it.',
    },
    {
      id: 'ch9-l3-first-response',
      question: 'A command is refused. What should you do first?',
      options: [
        'Read the refusal and work out whether root is really needed',
        'Run it again with `sudo`',
        'Change the file to `777`',
        'Switch to root with `su` and stay there',
      ],
      answer: 0,
      explain:
        'Often the answer is `chmod` on a file you already own. Reaching for `sudo` first is how people end up living as root.',
    },
  ],
  recap: {
    points: [
      'Root is user 0, and the permission checks do not apply to it at all.',
      '`sudo <command>` elevates exactly one command, then you are yourself again.',
      '`su` switches account until you leave, which is why it is the riskier of the two.',
      '`/etc/sudoers` decides who may elevate; a `%` in front of a name means a group.',
      'Read a refusal before elevating. The fix is often `chmod` on a file you own.',
    ],
    homework:
      'On your own machine, run `sudo whoami` and then `whoami`, and watch the answer change back. Then run `groups` and check whether you are in a group `/etc/sudoers` grants rights to.',
  },
});
