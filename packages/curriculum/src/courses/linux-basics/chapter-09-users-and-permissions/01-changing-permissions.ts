import { defineLesson } from '../../../authoring';
import {
  commandMatches,
  errorContains,
  isExecutableAt,
  isFileAt,
  outputContains,
} from '../../../checks';

/**
 * The debt the course has been carrying since Chapter 4.
 *
 * `deploy.sh` was put in the fixture unexecutable on purpose. Chapter 4 taught
 * the learner to read the missing `x` and Chapter 6 told them it was why a
 * script refuses to run. Neither could fix it. This lesson does, and the
 * emulator was corrected so that running it actually works — before, `./x`
 * reported "command not found", which blamed the name rather than the mode.
 *
 * Symbolic form first. `u+x` says what it does; `755` has to be decoded, and a
 * learner who meets the number first tends to memorise three of them and never
 * understand any.
 */
export default defineLesson({
  slug: 'changing-permissions',
  title: 'Changing permissions',
  summary:
    'Use `chmod` to change what may be done to a file, and finally run the script that has been refusing since Chapter 4.',
  minutes: 11,
  objectives: [
    'Add and remove permissions by letter',
    'Set all nine at once with a number',
    'Say which form to use and when',
    'Make a script runnable',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 4 taught you to read the nine letters. Chapter 6 taught you that a script with no `x` refuses to run. Neither gave you a way to change either fact.',
    },
    {
      type: 'paragraph',
      text: '`chmod` does. The name is short for "change mode", and mode is the old word for those nine letters.',
    },
    { type: 'heading', text: 'The script that would not run' },
    {
      type: 'paragraph',
      text: 'There has been a script in your `lab` directory since Chapter 3. Take a copy and look at it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ cp ~/lab/deploy.sh .',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rw-r--r--  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ./deploy.sh',
        'bash: ./deploy.sh: Permission denied',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You own it. You can read it and change it. There is no `x` anywhere in the nine letters, so nobody may run it — including you.',
    },
    { type: 'heading', text: 'Changing it by letter' },
    {
      type: 'paragraph',
      text: '`chmod` takes three parts: **who**, then `+` or `-`, then **which permission**.',
    },
    {
      type: 'table',
      headers: ['Who', 'Means'],
      rows: [
        ['`u`', 'The owner — "user"'],
        ['`g`', 'The group'],
        ['`o`', 'Everyone else — "others"'],
        ['`a`', 'All three at once'],
      ],
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ chmod u+x deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwxr--r--  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ./deploy.sh',
        'deploying...',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One `x` appeared, in the owner’s three letters. The script runs.',
    },
    {
      type: 'note',
      text: 'That is the thing Chapter 4 promised and Chapter 6 named. Nothing about the file changed except one letter of its mode.',
    },
    {
      type: 'paragraph',
      text: '`-` takes a permission away, and the same letters choose who loses it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ chmod go-r deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwx------  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The group and everyone else lost their `r`. Now only you can do anything with it at all.',
    },
    { type: 'heading', text: 'The number form' },
    {
      type: 'paragraph',
      text: 'You have seen numbers like `755` and `644` since Chapter 7. They set all nine letters at once, and they are not a different system — they are the same nine letters written shorter.',
    },
    {
      type: 'paragraph',
      text: 'Each of the three groups gets one digit, and each digit is made by adding up three values.',
    },
    {
      type: 'table',
      headers: ['Permission', 'Value'],
      rows: [
        ['`r` — read', '**4**'],
        ['`w` — write', '**2**'],
        ['`x` — execute', '**1**'],
      ],
    },
    {
      type: 'paragraph',
      text: 'So `rwx` is 4 + 2 + 1 = **7**. `r-x` is 4 + 1 = **5**. `rw-` is 4 + 2 = **6**. And `r--` is **4**.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ chmod 755 deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwxr-xr-x  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ chmod 644 deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rw-r--r--  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'note',
      text: 'Two numbers cover almost everything you will do. **755** for anything runnable — a script or a directory. **644** for an ordinary file.',
    },
    { type: 'heading', text: 'Which form to use' },
    {
      type: 'paragraph',
      text: 'They do the same job and differ in one important way.',
    },
    {
      type: 'table',
      headers: ['Form', 'Behaviour', 'Use it when'],
      rows: [
        ['`u+x`', 'Changes only what you named, leaves the rest alone', 'You want one change'],
        ['`755`', 'Sets all nine letters, whatever they were', 'You want a known end state'],
      ],
    },
    {
      type: 'warning',
      text: 'The number form replaces everything. `chmod 644` on a script you had just made runnable takes the `x` straight back off, because there is no `1` in any of those digits.',
    },
    {
      type: 'paragraph',
      text: 'When you mean "add one thing", say `u+x`. When you mean "make it look like this", use the number.',
    },
  ],
  commands: [
    { command: 'chmod u+x <file>', description: 'Let the owner run it' },
    {
      command: 'chmod go-r <file>',
      description: 'Take read away from the group and everyone else',
    },
    { command: 'chmod a+r <file>', description: 'Let everybody read it' },
    { command: 'chmod 755 <file>', description: 'Set all nine at once: `rwxr-xr-x`' },
    { command: 'chmod 644 <file>', description: 'Set all nine at once: `rw-r--r--`' },
  ],
  drills: [
    {
      id: 'make-runnable',
      prompt: 'Let the owner run `deploy.sh`, changing nothing else about it.',
      answer: 'chmod u+x deploy.sh',
      accept: ['^chmod u\\+x deploy\\.sh$'],
      reject: [
        'chmod 755 deploy.sh',
        'chmod +x deploy.sh',
        'chmod a+x deploy.sh',
        'chmod u+r deploy.sh',
      ],
      hint: 'Who, then a plus, then which permission.',
      explain:
        'The number form would work too, and would also rewrite the other six letters. This changes one thing.',
    },
    {
      id: 'remove-others-read',
      prompt: 'Take read permission away from the group and from everyone else, on `deploy.sh`.',
      answer: 'chmod go-r deploy.sh',
      accept: ['^chmod go-r deploy\\.sh$', '^chmod og-r deploy\\.sh$'],
      reject: [
        'chmod a-r deploy.sh',
        'chmod go+r deploy.sh',
        'chmod o-r deploy.sh',
        'chmod 600 deploy.sh',
      ],
      hint: 'Two letters for who, then a minus.',
      explain: '`a-r` would take it from you as well, leaving a file you own and cannot read.',
    },
    {
      id: 'set-755',
      prompt: 'Set `deploy.sh` to `rwxr-xr-x` in one go, using the number form.',
      answer: 'chmod 755 deploy.sh',
      accept: ['^chmod 755 deploy\\.sh$'],
      reject: [
        'chmod 644 deploy.sh',
        'chmod 777 deploy.sh',
        'chmod u+x deploy.sh',
        'chmod 750 deploy.sh',
      ],
      hint: '4 + 2 + 1 for the owner, then 4 + 1 twice.',
      explain:
        'The commonest number in Linux, and it means "everyone may read and run, only I may change".',
    },
    {
      id: 'set-644',
      prompt: 'Set an ordinary file `notes.txt` to `rw-r--r--` with the number form.',
      answer: 'chmod 644 notes.txt',
      accept: ['^chmod 644 notes\\.txt$'],
      reject: [
        'chmod 755 notes.txt',
        'chmod 664 notes.txt',
        'chmod 600 notes.txt',
        'chmod u+w notes.txt',
      ],
      hint: '4 + 2 for the owner, then 4, then 4.',
      explain:
        'The other number worth memorising. It is what a file you make already has, for reasons the fourth lesson explains.',
    },
  ],
  lab: {
    brief:
      'Fix the script that has been refusing to run since Chapter 4, then take the fix back off with the other form.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch9-l1-copy',
        text: 'In `~/practice`, take a copy of `~/lab/deploy.sh`',
        check: ({ shell }) =>
          isFileAt(shell, '/home/ash/practice/deploy.sh') &&
          !isExecutableAt(shell, '/home/ash/practice/deploy.sh'),
      },
      {
        id: 'ch9-l1-refused',
        text: 'Try to run it with `./deploy.sh`, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch9-l1-fix',
        text: 'Let the owner run it, changing nothing else',
        check: ({ line, shell }) =>
          commandMatches(line, /^chmod u\+x deploy\.sh$/) &&
          isExecutableAt(shell, '/home/ash/practice/deploy.sh'),
      },
      {
        id: 'ch9-l1-run',
        text: 'Run it, and see what it had to say all along',
        check: ({ output }) => outputContains(output, 'deploying'),
      },
      {
        id: 'ch9-l1-restrict',
        text: 'Take read permission away from the group and from everyone else',
        check: ({ output, line }) => line.includes('chmod') && !outputContains(output, 'error'),
      },
      {
        id: 'ch9-l1-number-form',
        text: 'Now set it to `rwxr-xr-x` in one command, using the number form',
        check: ({ line, shell }) =>
          commandMatches(line, /^chmod 755 deploy\.sh$/) &&
          isExecutableAt(shell, '/home/ash/practice/deploy.sh'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'cp ~/lab/deploy.sh .',
      './deploy.sh',
      'chmod u+x deploy.sh',
      './deploy.sh',
      'chmod go-r deploy.sh',
      'chmod 755 deploy.sh',
    ],
  },
  quiz: [
    {
      id: 'ch9-l1-what-x-does',
      question: 'A script you own shows `-rw-r--r--` and refuses to run. What is missing?',
      options: [
        'A copy in `/usr/bin`',
        'An `x` in the owner’s three letters',
        'A line at the top naming the shell',
        'Ownership by root',
      ],
      answer: 1,
      explain:
        'The contents were always fine. `chmod u+x` adds the one letter that lets it be run.',
    },
    {
      id: 'ch9-l1-number-meaning',
      question: 'What does the `5` in `chmod 755` mean?',
      options: [
        'Read and write',
        'Read and execute',
        'Write and execute',
        'Read, write and execute',
      ],
      answer: 1,
      explain: 'Read is 4, write is 2 and execute is 1. So 5 is read plus execute — `r-x`.',
    },
    {
      id: 'ch9-l1-which-form',
      question: 'Why prefer `chmod u+x` over `chmod 755` when you only want a file to be runnable?',
      options: [
        'The letter form is faster to run',
        'The number form only works on directories',
        'The number form sets all nine letters, so it also changes the six you did not mention',
        'They are identical, so it makes no difference',
      ],
      answer: 2,
      explain:
        'The number form is a whole new mode. That is useful when you want a known end state, and a nuisance otherwise.',
    },
    {
      id: 'ch9-l1-a-minus-r',
      question: 'What happens if you run `chmod a-r` on a file you own?',
      options: [
        'The group and others lose read, and you keep it',
        'Nothing, because an owner cannot remove their own read permission',
        'Everybody loses read, including you',
        'The file becomes readable only by root',
      ],
      answer: 2,
      explain:
        '`a` is all three groups. You would still be able to change it back, because the file is yours.',
    },
  ],
  recap: {
    points: [
      '`chmod` changes the nine letters you learned to read in Chapter 4.',
      'By letter: who (`u`, `g`, `o`, `a`), then `+` or `-`, then `r`, `w` or `x`.',
      'By number: read is 4, write is 2, execute is 1, added up for each group.',
      '`755` is the usual mode for anything runnable and `644` for an ordinary file.',
      'The letter form changes one thing; the number form replaces all nine.',
    ],
    homework:
      'On your own machine, write two lines into a file, make it runnable with `chmod u+x`, and run it with `./name`. Then run `chmod 644` on it and try again.',
  },
});
