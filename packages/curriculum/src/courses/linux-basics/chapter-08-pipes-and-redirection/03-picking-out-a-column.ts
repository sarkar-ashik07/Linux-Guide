import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `cut` before counting, deliberately.
 *
 * Counting is only interesting once there is a column of repeated values, and
 * producing that column *is* this command. Taught the other way round, the
 * `sort | uniq -c` idiom has nothing worth counting and becomes an abstraction.
 *
 * The honest limit at the end matters as much as the tool. `cut` genuinely
 * cannot parse `/var/log/auth.log`, because syslog pads single-digit days and
 * the field numbers shift between lines. Choosing examples that dodge that
 * would teach `cut` as more capable than it is.
 */
export default defineLesson({
  slug: 'picking-out-a-column',
  title: 'Picking out a column',
  summary:
    'Pull one field out of every line of a structured file, and learn where that stops working.',
  minutes: 10,
  objectives: [
    'Take one column out of a file with `cut`',
    'Choose the right separator for a file',
    'Take several columns at once',
    'Recognise text that `cut` cannot handle',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Plenty of files on a machine are tables. Each line is a record, and something separates the fields.',
    },
    {
      type: 'paragraph',
      text: 'You met one in Chapter 3 without calling it that.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cat lab/servers.csv',
        'name,ip,role,status',
        'web01,192.168.1.10,web,up',
        'db01,192.168.1.11,db,up',
        'web02,192.168.1.12,web,down',
        'cache01,192.168.1.13,cache,up',
        'db02,192.168.1.14,db,down',
        'web03,192.168.1.15,web,up',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four fields per line, separated by commas. Suppose you want the names and nothing else.',
    },
    { type: 'heading', text: 'One column' },
    {
      type: 'paragraph',
      text: '`cut` needs two things: what separates the fields, and which field you want. `-d` is the separator and `-f` is the field number.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 1 lab/servers.csv',
        'name',
        'web01',
        'db01',
        'web02',
        'cache01',
        'db02',
        'web03',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Counting starts at 1, not 0. The `d` stands for delimiter, which is the ordinary word for the thing between fields.',
    },
    {
      type: 'note',
      text: 'The heading line came too. `cut` has no idea one line of a file means something different from the rest — it is doing the same thing to all seven.',
    },
    { type: 'heading', text: 'A different separator' },
    {
      type: 'paragraph',
      text: 'The separator is whatever the file uses. `/etc/passwd`, which you read in Chapter 3, uses colons.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d : -f 1 /etc/passwd',
        'root',
        'daemon',
        'bin',
        'www-data',
        'sshd',
        'ash',
        'backup-svc',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Every account on the machine, and nothing else. That is a far easier thing to read than the whole file.',
    },
    { type: 'heading', text: 'Several columns' },
    {
      type: 'paragraph',
      text: '`-f` takes a list. The fields come back in the order the file has them, separated the same way.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d : -f 1,7 /etc/passwd',
        'root:/bin/bash',
        'daemon:/usr/sbin/nologin',
        'bin:/usr/sbin/nologin',
        'www-data:/usr/sbin/nologin',
        'sshd:/usr/sbin/nologin',
        'ash:/bin/bash',
        'backup-svc:/bin/bash',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Account name and login program, side by side. That is the Chapter 3 lesson about `nologin` in a single command.',
    },
    {
      type: 'note',
      text: 'You can also cut by character position with `-c`, as in `cut -c 1-3`. It is occasionally useful and much less common, because few things line up that neatly.',
    },
    { type: 'heading', text: 'Where `cut` stops working' },
    {
      type: 'paragraph',
      text: 'This is the part to remember, because it will catch you otherwise.',
    },
    {
      type: 'paragraph',
      text: '`cut` counts fields by separator, and nothing else. It needs the structure to be **regular** — the same number of separators in the same places on every line.',
    },
    {
      type: 'paragraph',
      text: 'A log is often not regular. Try to take the sixth space-separated field out of the authentication log.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d " " -f 6 /var/log/auth.log',
        'sshd[2210]:',
        'sshd[2211]:',
        'sshd[2213]:',
        'sshd[2215]:',
        'sshd[2402]:',
        'sudo:',
        'Failed',
        'Failed',
        'Failed',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'warning',
      text: 'Look at the last three. They are a different thing entirely, and no error was printed.',
    },
    {
      type: 'paragraph',
      text: 'The reason is in the dates. The first lines say `Aug  9` with two spaces, because the day is padded to two characters. The later ones say `Aug 10` with one.',
    },
    {
      type: 'paragraph',
      text: 'That extra space is an extra empty field, so every field number after it shifts by one. Same file, same command, two different answers.',
    },
    {
      type: 'note',
      text: 'So: `cut` for genuinely regular files — anything with commas, colons or tabs. Text that is only mostly regular needs a tool that matches patterns rather than counting separators, and that is a Course 2 subject.',
    },
    {
      type: 'paragraph',
      text: 'The web log is regular, and you will use it in two lessons’ time to find something interesting.',
    },
  ],
  commands: [
    { command: 'cut -d <sep> -f <n> <file>', description: 'Take field n from every line' },
    { command: 'cut -d , -f 1 <file>', description: 'The first comma-separated field' },
    { command: 'cut -d : -f 1,7 <file>', description: 'Two fields at once' },
    { command: 'cut -c <range> <file>', description: 'Cut by character position instead' },
  ],
  drills: [
    {
      id: 'cut-first-column',
      prompt: 'Take just the first comma-separated column from `lab/servers.csv`.',
      answer: 'cut -d , -f 1 lab/servers.csv',
      accept: ['^cut -d , -f 1 lab/servers\\.csv$', '^cut -d "," -f 1 lab/servers\\.csv$'],
      reject: [
        'cut -f 1 lab/servers.csv',
        'cut -d , -f 0 lab/servers.csv',
        'cut -d : -f 1 lab/servers.csv',
        'cut -d , lab/servers.csv',
      ],
      hint: 'Two options: what separates the fields, and which one you want.',
      explain: 'Fields are numbered from 1. There is no field 0.',
    },
    {
      id: 'cut-accounts',
      prompt: 'List every account name on the machine by cutting the first field of `/etc/passwd`.',
      answer: 'cut -d : -f 1 /etc/passwd',
      accept: ['^cut -d : -f 1 /etc/passwd$', '^cut -d ":" -f 1 /etc/passwd$'],
      reject: [
        'cut -d , -f 1 /etc/passwd',
        'cut -f 1 /etc/passwd',
        'cat /etc/passwd',
        'cut -d : -f 1 /etc/group',
      ],
      hint: 'The same shape, with the separator that file actually uses.',
      explain:
        'The separator is a property of the file, not of the command. Look at the file before you choose it.',
    },
    {
      id: 'cut-two-columns',
      prompt: 'Show the account name and its login program — fields 1 and 7 of `/etc/passwd`.',
      answer: 'cut -d : -f 1,7 /etc/passwd',
      accept: ['^cut -d : -f 1,7 /etc/passwd$'],
      reject: [
        'cut -d : -f 1 7 /etc/passwd',
        'cut -d : -f 1-7 /etc/passwd',
        'cut -d : -f 7 /etc/passwd',
        'cut -d , -f 1,7 /etc/passwd',
      ],
      hint: 'A list of field numbers, separated by a comma and no space.',
      explain:
        'This is the Chapter 3 lesson about accounts that are programs, reduced to one line of typing.',
    },
    {
      id: 'cut-status-column',
      prompt: 'Take the status column — the fourth — out of `lab/servers.csv`.',
      answer: 'cut -d , -f 4 lab/servers.csv',
      accept: ['^cut -d , -f 4 lab/servers\\.csv$'],
      reject: [
        'cut -d , -f 3 lab/servers.csv',
        'cut -d , -f 4',
        'grep -c up lab/servers.csv',
        'cut -f 4 lab/servers.csv',
      ],
      hint: 'Count the fields along one line of the file first.',
      explain: 'You will count what comes out of this in the next lesson.',
    },
  ],
  lab: {
    brief: 'Pull columns out of two real files, then meet the file that will not cooperate.',
    objectives: [
      {
        id: 'ch8-l3-look-first',
        text: 'Read `lab/servers.csv` so you can see what separates its fields',
        check: ({ output }) => outputContains(output, 'name,ip,role,status'),
      },
      {
        id: 'ch8-l3-names',
        text: 'Take only the first column out of it',
        check: ({ line, output }) =>
          line.includes('cut') &&
          outputContains(output, 'web01') &&
          !outputContains(output, '192.168'),
      },
      {
        id: 'ch8-l3-accounts',
        text: 'List every account name by cutting the first field of `/etc/passwd`',
        check: ({ output }) =>
          outputContains(output, 'www-data') && !outputContains(output, 'nologin'),
      },
      {
        id: 'ch8-l3-two-fields',
        text: 'Show account names beside their login programs, fields 1 and 7',
        check: ({ output }) => outputContains(output, 'www-data:/usr/sbin/nologin'),
      },
      {
        id: 'ch8-l3-status',
        text: 'Take the status column out of `lab/servers.csv`',
        check: ({ line, output }) =>
          commandMatches(line, /^cut -d , -f 4 lab\/servers\.csv$/) &&
          outputContains(output, 'down'),
      },
      {
        id: 'ch8-l3-irregular',
        text: 'Cut the sixth space-separated field from `/var/log/auth.log`, and see the answer go wrong',
        check: ({ output }) =>
          outputContains(output, 'sshd[2210]:') && outputContains(output, 'Failed'),
      },
    ],
    solution: [
      'cat lab/servers.csv',
      'cut -d , -f 1 lab/servers.csv',
      'cut -d : -f 1 /etc/passwd',
      'cut -d : -f 1,7 /etc/passwd',
      'cut -d , -f 4 lab/servers.csv',
      'cut -d " " -f 6 /var/log/auth.log',
    ],
  },
  quiz: [
    {
      id: 'ch8-l3-field-numbering',
      question: 'In `cut -d , -f 1`, what does the `1` refer to?',
      options: [
        'The first line of the file',
        'The first field on each line, counting from 1',
        'The first character of each line',
        'The first file given to the command',
      ],
      answer: 1,
      explain: 'Fields are numbered from 1, and the same field is taken from every line.',
    },
    {
      id: 'ch8-l3-choose-separator',
      question: 'How do you know which separator to give `-d`?',
      options: [
        'It is always a comma unless the file is a log',
        'The command works it out if you leave it off',
        'Look at the file first — the separator is a property of the file',
        'Try each one until the output looks right',
      ],
      answer: 2,
      explain:
        '`cat` the file, or read one line of it. `/etc/passwd` uses colons and a `.csv` uses commas.',
    },
    {
      id: 'ch8-l3-why-log-fails',
      question:
        'Why does cutting a fixed field number out of `/var/log/auth.log` give inconsistent results?',
      options: [
        'The log is too large to cut reliably',
        'Single-digit days are padded, so some lines have an extra space and every later field shifts',
        'Log files use tabs rather than spaces',
        'The command needs `-c` for logs',
      ],
      answer: 1,
      explain:
        '`Aug  9` has two spaces where `Aug 10` has one. `cut` counts separators, so one extra space moves everything.',
    },
    {
      id: 'ch8-l3-when-not-to-use',
      question: 'When is `cut` the wrong tool?',
      options: [
        'When the file has more than four fields',
        'When you want more than one column',
        'When the text is not regular — the fields do not line up on every line',
        'When the file is not owned by you',
      ],
      answer: 2,
      explain:
        'It counts separators and nothing else. Irregular text needs a tool that matches patterns instead.',
    },
  ],
  recap: {
    points: [
      '`cut -d <sep> -f <n>` takes field n out of every line.',
      'Fields are numbered from 1, and the separator belongs to the file, not the command.',
      '`-f 1,7` takes several columns at once; `-c` cuts by character position.',
      '`cut` needs regular structure — the same fields in the same places on every line.',
      'A log with padded dates is not regular, and `cut` gets it wrong with no error.',
    ],
    homework:
      'On your own machine, run `cut -d : -f 1 /etc/passwd` and see who has an account. Then try cutting a field out of a log in `/var/log` and check every line of the answer, not just the first.',
  },
});
