import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * Error messages as documentation, which is what they have been all along.
 *
 * The learner has met four of these one at a time across four chapters, each
 * as a local surprise. This lesson puts them side by side and turns them into
 * a diagnostic: the message names which of four different things went wrong,
 * and each one has a different next move.
 *
 * It closes the chapter because it is the answer to "I looked it up and I am
 * still stuck", which is where a beginner actually gives up.
 */
export default defineLesson({
  slug: 'when-the-manual-does-not-help',
  title: 'When the manual does not help',
  summary:
    'Error messages are documentation too. Learn to read the four you keep meeting, and what each one tells you to do next.',
  minutes: 8,
  objectives: [
    'Tell four common error messages apart',
    'Say what each one tells you to do next',
    'Check a command exists before blaming yourself',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Sometimes you read the manual and the command still fails. The failure is not silence — Linux tells you what went wrong, in a few words that are always the same.',
    },
    {
      type: 'paragraph',
      text: 'You have met four of these already, one chapter at a time. Together they are a diagnosis.',
    },
    {
      type: 'table',
      headers: ['The message', 'What is actually wrong', 'What to do'],
      rows: [
        [
          '`command not found`',
          'The **command** name was not recognised',
          'Check the spelling, then `apropos`',
        ],
        [
          '`No such file or directory`',
          'The **path** does not exist',
          'Check the spelling, then `ls` the directory above it',
        ],
        [
          '`Permission denied`',
          'It exists, and you are not allowed',
          'Run `ls -l` on it — Chapter 4 taught you to read the answer',
        ],
        [
          '`Not a directory`',
          'The path exists, but part of it is a file',
          'Run `ls -F` or `file` to see which',
        ],
        [
          '`Is a directory`',
          'You aimed a file command at a directory',
          'Use `ls` on it instead of `cat`',
        ],
        [
          '`File exists`',
          'You tried to make something that is already there',
          'Nothing was harmed. Pick another name, or use what is there',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: 'The last two are the ones Chapter 4 made likely. `cat` on a directory gives the first, and `mkdir` on a name already taken gives the second.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat notes',
        'cat: /home/ash/notes: Is a directory',
        'ash@linux-box:~$ mkdir notes',
        "mkdir: cannot create directory 'notes': File exists",
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: 'Neither of those changed anything. A command that refuses is a command that did nothing, which is why reading the message beats guessing at what state you are now in.',
    },
    {
      type: 'note',
      text: 'Read which **noun** the message is about. "command not found" is about a command; the other three are about a path. That single distinction sends you to the right half of the problem.',
    },
    { type: 'heading', text: 'A worked example' },
    {
      type: 'paragraph',
      text: 'Say a command fails. First, find out whether the command exists at all.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ tial -n 5 /var/log/access.log',
        'bash: tial: command not found',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The message names `tial`, not the file. So nothing is wrong with the log, the options or the path — the command name is a typo.',
    },
    {
      type: 'paragraph',
      text: 'Now a different failure with the same command spelled correctly.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ tail -n 5 /var/log/acess.log',
        'tail: /var/log/acess.log: No such file or directory',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'This time the message names the path. The command ran and could not find what you pointed it at. `ls /var/log` would show you the real name in a second.',
    },
    {
      type: 'note',
      text: 'This is why `Tab` matters. A name you completed with `Tab` cannot be misspelled, because the shell would not have completed it if it were not there.',
    },
    { type: 'heading', text: 'Checking a command exists' },
    {
      type: 'paragraph',
      text: 'You met `type` in Chapter 3. It is the fastest way to answer "is this command even on this machine?".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ type tail',
        'tail is /usr/bin/tail',
        'ash@linux-box:~$ type tial',
        'bash: type: tial: not found',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'If a command is genuinely missing rather than misspelled, it usually needs installing. That is Chapter 11.',
    },
    { type: 'heading', text: 'The order worth following' },
    {
      type: 'list',
      ordered: true,
      items: [
        'Read the message and find the noun it names.',
        'If it names a **command**, check the spelling with `type`, then search with `apropos`.',
        'If it names a **path**, `ls` the directory above it and look for the real name.',
        'If it says **Permission denied**, run `ls -l` on it and read the nine letters and the group.',
        'Only then reach for `--help` or `man` to check you are using the command correctly.',
      ],
    },
    {
      type: 'warning',
      text: 'Do not retype the same command hoping for a different answer. Linux is not being unreliable; the same input gives the same result every time, and the message has already told you which part to change.',
    },
  ],
  commands: [
    { command: 'type <command>', description: 'Check whether a command exists on this machine' },
  ],
  drills: [
    {
      id: 'check-a-command-exists',
      prompt: 'Check whether `tail` exists on this machine.',
      answer: 'type tail',
      accept: ['^type tail$'],
      reject: ['tail', 'which tail --check', 'apropos tail', 'man tail', 'type'],
      hint: 'One word, from Chapter 3, that says what kind of thing something is.',
      explain:
        '`type` answers for builtins as well as files, which is why it is the honest question to ask about any name.',
    },
    {
      id: 'find-the-real-name',
      prompt: 'A path in `/var/log` was misspelled. List that directory to find the real names.',
      answer: 'ls /var/log',
      accept: ['^ls /var/log$'],
      reject: ['ls', 'cat /var/log', 'ls /var', 'find /var/log', 'ls -l'],
      hint: 'List the directory above the file you got wrong.',
      explain:
        'When a message names a path, the fastest fix is nearly always to look at the directory containing it.',
    },
  ],
  lab: {
    brief:
      'Cause each of the four errors on purpose and read what it names. Nothing here can damage anything — that is why it is worth doing deliberately.',
    objectives: [
      {
        id: 'saw-command-not-found',
        text: 'Cause a "command not found" by mistyping a command name',
        check: ({ errorOutput }) => errorContains(errorOutput, 'command not found'),
      },
      {
        id: 'saw-no-such-file',
        text: 'Cause a "No such file or directory" by asking for a file that is not there',
        check: ({ errorOutput }) => errorContains(errorOutput, 'No such file or directory'),
      },
      {
        id: 'saw-permission-denied',
        text: 'Cause a "Permission denied" by opening something you are not allowed to read',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'saw-not-a-directory',
        text: 'Cause a "Not a directory" by treating a file as though it were one',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Not a directory'),
      },
      {
        id: 'checked-a-name',
        text: 'Check whether the name you mistyped exists at all',
        check: ({ line }) => commandMatches(line, /^type \w+$/),
      },
      {
        id: 'found-the-real-name',
        text: 'List `/var/log` and find the real name of the file you got wrong',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/var\/log$/) && outputContains(output, 'access.log'),
      },
    ],
    // Four of these are meant to fail. Meeting each one on purpose is the goal.
    solution: [
      'tial -n 5 /var/log/access.log',
      'tail /var/log/acess.log',
      'cat /etc/shadow',
      'cd /home/ash/report.txt',
      'type tial',
      'ls /var/log',
    ],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'which-noun',
      question: 'You see `tail: /var/log/acess.log: No such file or directory`. What is wrong?',
      options: [
        'The `tail` command is not installed',
        'You do not have permission to read the file',
        'The path is wrong — the file it names does not exist',
        'The `-n` option was used incorrectly',
      ],
      answer: 2,
      explain:
        'The message names the path, not the command. `tail` ran perfectly well and could not find what it was pointed at.',
    },
    {
      id: 'exists-but-shut',
      question:
        'Which message means the thing is definitely there, and the problem is who you are?',
      options: [
        '`Permission denied`',
        '`command not found`',
        '`No such file or directory`',
        '`Not a directory`',
      ],
      answer: 0,
      explain:
        'Absence and refusal are different answers. Chapter 3 made that point about `/root`, and it is the same rule everywhere.',
    },
    {
      id: 'first-move',
      question: 'A command you typed reports "command not found". What is the useful next step?',
      options: [
        'Run it again in case it was a temporary problem',
        'Restart the terminal',
        'Read the manual for the command',
        'Check the spelling with `type`, then search with `apropos`',
      ],
      answer: 3,
      explain:
        'The same input gives the same result every time. The message says the name was not recognised, so the name is the part to change.',
    },
    {
      id: 'not-a-directory-cause-again',
      question: 'What has gone wrong when a command says "Not a directory"?',
      options: [
        'The path does not exist at all',
        'Part of the path you gave is a file, and you treated it as a directory',
        'The directory is empty',
        'You need administrator rights',
      ],
      answer: 1,
      explain:
        'It exists — that is the difference from "No such file". `ls -F` or `file` shows you which part is which.',
    },
  ],
  recap: {
    points: [
      'An error message names the thing that went wrong. Find the noun.',
      '`command not found` is about a **command**. The other three are about a **path**.',
      '`Permission denied` means it exists and you are not allowed.',
      '`Not a directory` means part of your path is a file.',
      'Check a name with `type` before assuming the command is missing.',
    ],
    homework:
      'On your own machine, cause all four errors on purpose in a scratch directory. Write down which noun each message named, and which command you would run next in each case.',
  },
});
