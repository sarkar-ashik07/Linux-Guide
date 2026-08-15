import {
  commandMatches,
  errorContains,
  isExecutableAt,
  isFileAt,
  outputContains,
} from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 9.
 *
 * Nothing here is copied from the lessons. The lessons taught the number form
 * by building it up from 4, 2 and 1; the test gives a mode and asks what it
 * would do to an existing file. The lessons demonstrated that `sudo` ends
 * after one command; the test describes somebody assuming it did not.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch9-mode-arithmetic',
      question: 'What are the nine letters of a file set to `640`?',
      options: ['`rw-r-----`', '`rw-r--r--`', '`r--rw----`', '`rwxr-----`'],
      answer: 0,
      explain: '6 is 4 + 2, so read and write. 4 is read. 0 is nothing at all.',
    },
    {
      kind: 'quiz',
      id: 'ch9-number-overwrites',
      question:
        'A script is `rwxr-xr-x`. You run `chmod 644` on it, meaning to tidy up. What have you done?',
      options: [
        'Nothing — 644 only affects the group and others',
        'Made it readable by more people than before',
        'Left the owner’s permissions untouched',
        'Taken away every `x`, so it will no longer run',
      ],
      answer: 3,
      explain:
        'The number form sets all nine letters. No digit in `644` contains a 1, so no `x` survives.',
    },
    {
      kind: 'quiz',
      id: 'ch9-letter-form-scope',
      question: 'What does `chmod g-w report.txt` change?',
      options: [
        'Removes write from everyone',
        'Removes write from the owner',
        'Removes write from the group only, leaving the other six letters alone',
        'Sets the whole mode to `r--r--r--`',
      ],
      answer: 2,
      explain:
        'The letter form touches exactly what you name. That is its advantage over a number.',
    },
    {
      kind: 'quiz',
      id: 'ch9-sudo-scope',
      question:
        'Somebody runs `sudo cat /etc/shadow`, then `rm -rf /important` on the next line, and is surprised it was refused. What did they misunderstand?',
      options: [
        '`sudo` needs a password each time',
        '`sudo` covers only the command it is typed in front of',
        '`rm` cannot be run with `sudo` at all',
        '`sudo` stops working after reading a protected file',
      ],
      answer: 1,
      explain:
        'There is no mode to leave. The second command ran as an ordinary user, which is the safety.',
    },
    {
      kind: 'quiz',
      id: 'ch9-what-root-skips',
      question: 'Why does root never see "Permission denied"?',
      options: [
        'Root is a member of every group on the machine',
        'Root owns every file on the machine',
        'The permission checks are skipped for user 0 entirely',
        'Root has `rwx` granted on every file individually',
      ],
      answer: 2,
      explain:
        'It is not a well-equipped account but an exempt one, which is why there is never a warning.',
    },
    {
      kind: 'quiz',
      id: 'ch9-give-away-rule',
      question: 'Why can an ordinary user not hand one of their own files to root?',
      options: [
        'Because a program set to run as its owner would become a way to become root',
        'Because root would then be unable to delete it',
        'Because ownership is decided when a file is created and never changes',
        'Because the file would lose its permissions',
      ],
      answer: 0,
      explain:
        'Write a program, mark it to run as its owner, hand it over — and the giver becomes root.',
    },
    {
      kind: 'quiz',
      id: 'ch9-sudo-made-file',
      question:
        'You create a file with `sudo` and then cannot edit it as yourself. What is the fix?',
      options: [
        'Delete it and make it again without `sudo`',
        'Run `chmod 777` on it',
        'Take ownership back with `sudo chown`',
        'Add yourself to the root group',
      ],
      answer: 2,
      explain:
        'It belongs to root, so your own access is the "everyone else" three letters. This is the commonest use of `chown`.',
    },
    {
      kind: 'quiz',
      id: 'ch9-umask-direction',
      question: 'A machine has a umask of `077`. What are the permissions on a file you create?',
      options: ['`rw-rw-rw-`', '`rw-------`', '`rwx------`', '`r--------`'],
      answer: 1,
      explain:
        'Files start from `666` and the mask is subtracted. `7` removes everything from the group and others.',
    },
    {
      kind: 'quiz',
      id: 'ch9-never-executable',
      question: 'Why does a file you have just downloaded never arrive runnable?',
      options: [
        'Because downloads are always owned by root',
        'Because the umask removes the execute bit',
        'Because new files start from `666`, which has no execute bit at all',
        'Because only files in `/usr/bin` may be run',
      ],
      answer: 2,
      explain:
        'Directories start from `777` and files from `666`. Running something has to be a deliberate act.',
    },
    {
      kind: 'quiz',
      id: 'ch9-directory-x',
      question:
        'A directory gives you `rw-` and the files inside it are all `rw-rw-rw-`. Can you read them?',
      options: [
        'Yes — the files allow everybody',
        'No — without `x` on the directory you cannot pass through it to reach them',
        'Only the ones you own',
        'Only if you enter it with an absolute path',
      ],
      answer: 1,
      explain:
        '`x` on a directory is what lets you go through it. Without it nothing inside is reachable.',
    },
    {
      kind: 'quiz',
      id: 'ch9-which-thing-decides',
      question: 'You may read a file perfectly well but cannot rename it. What should you look at?',
      options: [
        'The file’s `w` bit',
        'The file’s owner',
        'Whether the file is currently open',
        'The `w` bit on the directory holding it',
      ],
      answer: 3,
      explain:
        'A name lives in the directory. Renaming and deleting both change that list, not the file.',
    },
    {
      kind: 'quiz',
      id: 'ch9-setuid-tell',
      question: 'What is unusual about a file listed as `-rwsr-xr-x`?',
      options: [
        'It cannot be deleted by anybody',
        'It runs as its owner rather than as whoever started it',
        'It is a shortcut to another program',
        'It may only be read by root',
      ],
      answer: 1,
      explain:
        'The `s` sits where the owner’s `x` would be. `passwd` and `sudo` both work this way.',
    },
    {
      kind: 'command',
      id: 'ch9-test-make-runnable',
      prompt: 'Let only the owner run `backup.sh`, changing nothing else about it.',
      answer: 'chmod u+x backup.sh',
      accept: ['^chmod u\\+x backup\\.sh$'],
      reject: [
        'chmod 755 backup.sh',
        'chmod a+x backup.sh',
        'chmod +x backup.sh',
        'chmod u+r backup.sh',
      ],
      explain:
        'The number form would work and would also rewrite the six letters you did not mention.',
    },
    {
      kind: 'command',
      id: 'ch9-test-private-file',
      prompt:
        'Set `secrets.txt` so that only its owner may read and write it, using the number form.',
      answer: 'chmod 600 secrets.txt',
      accept: ['^chmod 600 secrets\\.txt$'],
      reject: [
        'chmod 644 secrets.txt',
        'chmod 700 secrets.txt',
        'chmod go-rwx secrets.txt',
        'chmod 660 secrets.txt',
      ],
      explain:
        '6 is read plus write for the owner, then nothing for the group and nothing for anybody else.',
    },
    {
      kind: 'command',
      id: 'ch9-test-take-ownership',
      prompt: 'A file called `notes.txt` belongs to root. Take ownership of it as `ash`.',
      answer: 'sudo chown ash notes.txt',
      accept: ['^sudo chown ash notes\\.txt$'],
      reject: [
        'chown ash notes.txt',
        'sudo chown notes.txt ash',
        'sudo chmod ash notes.txt',
        'sudo chown root notes.txt',
      ],
      explain: 'Taking a file is an administrator’s act, exactly as giving one away is.',
    },
    {
      kind: 'command',
      id: 'ch9-test-group-only',
      prompt: 'Change only the group of `shared.txt` to `adm`, leaving its owner as it is.',
      answer: 'sudo chown :adm shared.txt',
      accept: ['^sudo chown :adm shared\\.txt$'],
      reject: [
        'sudo chown adm shared.txt',
        'sudo chown adm: shared.txt',
        'chown :adm shared.txt',
        'sudo chmod :adm shared.txt',
      ],
      explain: 'Nothing before the colon means "do not touch the owner".',
    },
    {
      kind: 'command',
      id: 'ch9-test-see-the-mask',
      prompt: 'Print the setting that decides the permissions of anything you create.',
      answer: 'umask',
      accept: ['^umask$'],
      reject: ['umask 022', 'stat', 'id', 'chmod 644'],
      explain: 'It answers with what is removed, not with what is granted.',
    },
    {
      kind: 'command',
      id: 'ch9-test-list-setuid',
      prompt: 'Show every program here that carries the bit making it run as whoever owns it.',
      answer: 'lsuid',
      accept: ['^lsuid$'],
      reject: ['getcap', 'ls -l /usr/bin', 'lsuid /usr/bin', 'id -u'],
      explain: 'Three of them here, and one is `sudo` — which is how elevating works at all.',
    },
  ],
  lab: {
    brief:
      'Fix a permission problem, hand a file over and take it back, then diagnose a refusal properly. Every goal is checked against the machine.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch9-lab-copy',
        text: 'In `~/practice`, take a copy of `~/lab/deploy.sh`',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/deploy.sh') &&
          !isExecutableAt(shell, '/home/ash/practice/deploy.sh'),
      },
      {
        id: 'ch9-lab-make-runnable',
        text: 'Make it runnable and then run it',
        check: ({ output, shell }) =>
          isExecutableAt(shell, '/home/ash/practice/deploy.sh') &&
          outputContains(output, 'deploying'),
      },
      {
        id: 'ch9-lab-lock-it-down',
        text: 'Set it so only the owner may read, write and run it, using the number form',
        check: ({ line }) => commandMatches(line, /^chmod 700 deploy\.sh$/),
      },
      {
        id: 'ch9-lab-refused-chown',
        text: 'Try to give it to root without elevating, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Operation not permitted'),
      },
      {
        id: 'ch9-lab-give-and-take',
        text: 'Give it to root properly, then take it back as `ash`',
        check: ({ line, output }) =>
          line.startsWith('sudo chown ash') && !outputContains(output, 'not permitted'),
      },
      {
        id: 'ch9-lab-diagnose',
        text: 'Show why nothing can be removed from `/etc`, using that directory’s own line',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \/etc$/) && outputContains(output, 'drwxr-xr-x'),
      },
      {
        id: 'ch9-lab-setuid',
        text: 'Find the programs that run as their owner, and confirm `sudo` is one',
        check: ({ output }) => outputContains(output, '/usr/bin/sudo'),
      },
      {
        id: 'ch9-lab-elevate',
        text: 'Finally, read the password file that only root may open',
        check: ({ output }) => outputContains(output, 'rounds=656000'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'cp ~/lab/deploy.sh .',
      'chmod u+x deploy.sh',
      './deploy.sh',
      'chmod 700 deploy.sh',
      'chown root deploy.sh',
      'sudo chown root deploy.sh',
      'sudo chown ash deploy.sh',
      'ls -ld /etc',
      'lsuid',
      'sudo cat /etc/shadow',
    ],
  },
};

export default test;
