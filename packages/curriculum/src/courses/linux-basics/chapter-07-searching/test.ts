import { commandMatches, errorContains, isFileAt, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 7.
 *
 * Nothing here is copied from the lessons. The lessons demonstrated the
 * unquoted pattern going wrong, so the test describes a search that returned
 * one file and asks what to suspect; the lessons named the four checks, so the
 * test gives a symptom and asks which one applies.
 *
 * The terminal stage is an investigation on the machine's own files rather
 * than on things the learner built. Searching is the first skill in the course
 * that is mostly used on somebody else's work.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch7-which-command',
      question:
        'A colleague says "the address 192.168.1.40 is configured somewhere on this machine". What finds it?',
      options: [
        '`find / -name 192.168.1.40`',
        '`grep -r 192.168.1.40 /etc`',
        '`ls -R /etc`',
        '`find /etc -type f`',
      ],
      answer: 1,
      explain:
        'It is text inside a file, not the name of one. `find` would hunt for a file called `192.168.1.40`.',
    },
    {
      kind: 'quiz',
      id: 'ch7-quiet-wrong-answer',
      question:
        'You run `find . -name *.log` and get exactly one result, though you expected several. What should you suspect first?',
      options: [
        'The other files are in a directory you cannot read',
        'The shell expanded the pattern, so `find` searched for one literal name',
        '`find` stops at the first match',
        'The other files were deleted',
      ],
      answer: 1,
      explain:
        'One match here means the shell replaced the pattern before `find` started. Quote it and run it again.',
    },
    {
      kind: 'quiz',
      id: 'ch7-both-conditions',
      question: 'What does `find /var -type d -name "log*"` return?',
      options: [
        'Directories under `/var`, and separately anything named `log...`',
        'Anything under `/var` named `log...`, whether file or directory',
        'Only directories under `/var` whose name begins with `log`',
        'Files under `/var` whose name begins with `log`',
      ],
      answer: 2,
      explain:
        'Conditions written next to each other must all hold. There is no word for "and" because it is assumed.',
    },
    {
      kind: 'quiz',
      id: 'ch7-argument-order',
      question: 'Which of these has its arguments the wrong way round?',
      options: [
        '`grep Failed /var/log/auth.log`',
        '`find /var/log -name "auth*"`',
        '`grep -r db01 lab`',
        '`grep /var/log/auth.log Failed`',
      ],
      answer: 3,
      explain:
        '`grep` leads with what you are looking for. That one searches the *file name* for the word `Failed`.',
    },
    {
      kind: 'quiz',
      id: 'ch7-two-kinds-of-quote',
      question:
        'Quotes are needed in `find . -name "*.txt"` and in `grep "Failed password" auth.log`. Are they there for the same reason?',
      options: [
        'Yes — both stop the shell expanding a pattern',
        'No — the first keeps the shell off the pattern, the second holds two words together',
        'Yes — both make the search ignore capitals',
        'No — only the first is genuinely required',
      ],
      answer: 1,
      explain:
        'Two different jobs that look identical. The second would otherwise be read as a pattern and a file name.',
    },
    {
      kind: 'quiz',
      id: 'ch7-empty-is-not-proof',
      question:
        'A recursive search finds nothing and prints two "Permission denied" lines. What have you established?',
      options: [
        'That the text is not anywhere on the machine',
        'That the search failed and told you nothing',
        'That the text is not in the parts you were allowed to read',
        'That the two files it could not read are empty',
      ],
      answer: 2,
      explain:
        'An empty result is only trustworthy when the search could see everywhere it was pointed.',
    },
    {
      kind: 'quiz',
      id: 'ch7-capitals-again',
      question: 'A file contains `ERROR` and you run `grep error` on it. What comes back, and why?',
      options: [
        'The matching lines, because searches ignore capitals',
        'Nothing, because capitals are different letters — `-i` is the fix',
        'An error message about the pattern',
        'Every line, because a lower-case pattern matches everything',
      ],
      answer: 1,
      explain:
        'The same rule as file names and paths. `-i` is worth using by habit when you search for a word.',
    },
    {
      kind: 'quiz',
      id: 'ch7-why-type-f-with-perm',
      question: 'Why does a search for `-perm 755` usually want `-type f` beside it?',
      options: [
        'Permissions are stored only on files',
        '`-perm` is ignored without it',
        'Directories are commonly `755` too, so they fill the results',
        'It makes the search faster',
      ],
      answer: 2,
      explain:
        'A directory needs `x` to be entered at all. Asking for files is what leaves you with the runnable ones.',
    },
    {
      kind: 'quiz',
      id: 'ch7-narrow-first',
      question: 'Why start a search at `.` or `~` rather than at `/`?',
      options: [
        'Searching `/` is not allowed for ordinary users',
        '`/` only searches system directories',
        'A narrow search answers sooner and does not bury the result among others',
        'A search from `/` ignores your home directory',
      ],
      answer: 2,
      explain: 'Widen one step at a time. `/` is the last thing to try, not the first.',
    },
    {
      kind: 'quiz',
      id: 'ch7-recursive-labels',
      question: 'Why does `grep -r` name the file on every line when plain `grep` does not?',
      options: [
        'Because you searched a whole tree, so which file matched is part of the answer',
        'Because `-r` also turns on line numbers',
        'To show which files it could not read',
        'Because recursive results are printed in a different order',
      ],
      answer: 0,
      explain:
        'With one named file you already knew where the line came from. With a tree, you did not.',
    },
    {
      kind: 'command',
      id: 'ch7-test-find-pattern',
      prompt:
        'Search your whole home directory for every name ending in `.sh`, written so the shell cannot spoil it.',
      answer: 'find ~ -name "*.sh"',
      accept: [
        '^find ~ -name "\\*\\.sh"$',
        "^find ~ -name '\\*\\.sh'$",
        '^find /home/ash -name "\\*\\.sh"$',
      ],
      reject: ['find ~ -name *.sh', 'find . -name "*.sh"', 'grep -r ".sh" ~', 'ls ~/*.sh'],
      explain: 'The quotes are the whole answer. Without them you search for one literal name.',
    },
    {
      kind: 'command',
      id: 'ch7-test-directories-only',
      prompt: 'List only the directories inside `/var`, and nothing that is a file.',
      answer: 'find /var -type d',
      accept: ['^find /var -type d$'],
      reject: ['find /var -type f', 'find /var', 'ls -d /var', 'ls /var'],
      explain: 'The letter is the same one that begins a directory’s line in a long listing.',
    },
    {
      kind: 'command',
      id: 'ch7-test-count-in-a-file',
      prompt:
        'Count how many lines of `/var/log/auth.log` mention `sshd`, without printing any of them.',
      answer: 'grep -c sshd /var/log/auth.log',
      accept: ['^grep -c sshd /var/log/auth\\.log$'],
      reject: [
        'grep sshd /var/log/auth.log',
        'grep -n sshd /var/log/auth.log',
        'wc -l /var/log/auth.log',
        'grep -c /var/log/auth.log sshd',
      ],
      explain:
        'One number instead of seven lines, and it tells you whether reading them is worth it.',
    },
    {
      kind: 'command',
      id: 'ch7-test-line-numbers',
      prompt: 'Show which lines of `/var/log/auth.log` mention `Accepted`, with their numbers.',
      answer: 'grep -n Accepted /var/log/auth.log',
      accept: ['^grep -n Accepted /var/log/auth\\.log$'],
      reject: [
        'grep Accepted /var/log/auth.log',
        'grep -c Accepted /var/log/auth.log',
        'grep -v Accepted /var/log/auth.log',
        'nl /var/log/auth.log',
      ],
      explain:
        'The number tells you where the event sits among everything that happened around it.',
    },
    {
      kind: 'command',
      id: 'ch7-test-recursive',
      prompt:
        'You are told a host called `vm-target` is named in a settings file, but not which. Find it.',
      answer: 'grep -r vm-target /etc',
      accept: ['^grep -r vm-target /etc$', '^grep -rn vm-target /etc$'],
      reject: [
        'grep vm-target /etc',
        'find /etc -name vm-target',
        'grep -r /etc vm-target',
        'ls /etc',
      ],
      explain:
        'It is text inside a file. `find` would look for a file with that name and report nothing.',
    },
    {
      kind: 'command',
      id: 'ch7-test-ignore-case',
      prompt:
        'Search `/var/log/auth.log` for `FAILED` in capitals, and make it match however the file spells it.',
      answer: 'grep -i FAILED /var/log/auth.log',
      accept: ['^grep -i FAILED /var/log/auth\\.log$'],
      reject: [
        'grep FAILED /var/log/auth.log',
        'grep -v FAILED /var/log/auth.log',
        'grep -c FAILED /var/log/auth.log',
        'grep failed /var/log/auth.log',
      ],
      explain: 'Without it you get nothing, because the file writes it with one capital letter.',
    },
  ],
  lab: {
    brief:
      'An investigation on the machine’s own files. Nothing below tells you which of the two search commands to use — that choice is the thing being tested.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch7-lab-find-a-name',
        text: 'Find every file on this machine under `/etc` whose name begins with `host`',
        check: ({ output }) =>
          outputContains(output, '/etc/hostname') && outputContains(output, '/etc/hosts'),
      },
      {
        id: 'ch7-lab-find-inside',
        text: 'One of those files names a machine called `vm-target`. Find which, without opening both',
        check: ({ output }) => outputContains(output, 'vm-target'),
      },
      {
        id: 'ch7-lab-count',
        text: 'Count the failed password attempts recorded in `/var/log/auth.log`',
        // `-\w*c` rather than `-c`, so a combined flag such as `-ic` counts.
        check: ({ line, output }) => /-\w*c/.test(line) && outputContains(output, '7'),
      },
      {
        id: 'ch7-lab-numbered',
        text: 'Show the one successful login with its line number',
        check: ({ line, output }) =>
          /-\w*n/.test(line) && outputContains(output, 'Accepted') && outputContains(output, '5:'),
      },
      {
        id: 'ch7-lab-runnable',
        text: 'Find the file in `~/lab` that has been marked runnable, by its permissions',
        check: ({ output }) =>
          outputContains(output, 'backup.sh') && !outputContains(output, 'deploy.sh'),
      },
      {
        id: 'ch7-lab-refused',
        text: 'Search every file in `/etc` for `root`, and read where you were refused',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch7-lab-build-and-hide',
        text: 'In `~/practice`, make `deep/down/here.log` holding the line `buried`',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/deep/down/here.log'),
      },
      {
        id: 'ch7-lab-find-your-own',
        text: 'From `~/practice`, find it again by pattern rather than by its full name',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -name ["']\*\.log["']$/) &&
          outputContains(output, './deep/down/here.log'),
      },
    ],
    solution: [
      'find /etc -name "host*"',
      'grep -r vm-target /etc',
      'grep -c "Failed password" /var/log/auth.log',
      'grep -n Accepted /var/log/auth.log',
      'find /home/ash/lab -type f -perm 755',
      'grep -r root /etc',
      'mkdir -p practice/deep/down',
      'echo buried > practice/deep/down/here.log',
      'cd practice',
      'find . -name "*.log"',
    ],
  },
};

export default test;
