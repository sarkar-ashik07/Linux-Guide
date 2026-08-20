import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `find` answers "where is it". `grep` answers "which line said that", and the
 * distinction is worth the first minute of the lesson: beginners reach for the
 * wrong one of the two for months.
 *
 * The worked example is the auth log the course has been seeding since Chapter
 * 3. The learner has read that file whole, twice, and been told to notice
 * things in it. Here they stop reading it and start asking it questions, which
 * is the moment the log becomes usable rather than impressive.
 */
export default defineLesson({
  slug: 'finding-a-line',
  title: 'Finding a line inside a file',
  summary:
    'Search inside a file rather than for one, count matches, ignore capitals, and turn a long log into an answer.',
  minutes: 10,
  objectives: [
    'Print only the lines of a file that match',
    'Count matches instead of reading them',
    'Search without worrying about capitals',
    'Keep everything except what matches',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Everything so far has been about finding a file. This is the other half: the file is right there, it has two hundred lines, and three of them matter.',
    },
    {
      type: 'paragraph',
      text: '`grep` prints the lines that match and drops the rest.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep Accepted /var/log/auth.log',
        'Aug  9 22:02:31 linux-box sshd[2402]: Accepted publickey for ash from 192.168.1.22 port 44120 ssh2',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One line out of nine, and you did not read the other eight. On a real log of fifty thousand lines this is the difference between a question and an afternoon.',
    },
    {
      type: 'note',
      text: 'Two commands, two different questions. `find` asks **where is the file**. `grep` asks **which lines inside it say this**. Reaching for the wrong one is the commonest mix-up in this chapter.',
    },
    { type: 'heading', text: 'The shape' },
    {
      type: 'paragraph',
      text: 'The pattern comes first and the file second. That is the opposite way round from `find`, where the place came first.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep "Failed password" /var/log/auth.log',
        'Aug  9 21:14:02 linux-box sshd[2210]: Failed password for invalid user admin from 203.0.113.44 port 51122 ssh2',
        'Aug  9 21:14:05 linux-box sshd[2211]: Failed password for root from 203.0.113.44 port 51130 ssh2',
        'Aug  9 21:14:09 linux-box sshd[2213]: Failed password for root from 203.0.113.44 port 51144 ssh2',
        'Aug  9 21:14:14 linux-box sshd[2215]: Failed password for invalid user oracle from 203.0.113.44 port 51160 ssh2',
        'Aug 10 03:11:50 linux-box sshd[3120]: Failed password for invalid user test from 198.51.100.7 port 39002 ssh2',
        'Aug 10 03:11:54 linux-box sshd[3121]: Failed password for invalid user oracle from 198.51.100.7 port 39010 ssh2',
        'Aug 10 03:11:59 linux-box sshd[3122]: Failed password for root from 198.51.100.7 port 39018 ssh2',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: 'The quotes here are for the **space**, not for the shell’s pattern expansion. Without them `password` would be read as a second thing to search, which in this case is a file that does not exist.',
    },
    {
      type: 'paragraph',
      text: 'Seven failures. Two different addresses. Somebody spent a few seconds guessing passwords, gave up, and came back at three in the morning under a different address.',
    },
    { type: 'heading', text: 'Counting instead of reading' },
    {
      type: 'paragraph',
      text: 'Often the number is the answer and the lines are noise. `-c` counts.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -c "Failed password" /var/log/auth.log',
        '7',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Seven, in one line rather than seven. This is the fastest way to know whether something is worth reading at all.',
    },
    { type: 'heading', text: 'Where in the file' },
    {
      type: 'paragraph',
      text: '`-n` puts the line number in front of each result.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -n sudo /var/log/auth.log',
        '6:Aug  9 22:02:31 linux-box sudo:  ash : TTY=pts/0 ; PWD=/home/ash ; USER=root ; COMMAND=/usr/bin/apt update',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Line 6. Now you know where to look when you open the file properly, and you know it sits between the two bursts of failures.',
    },
    { type: 'heading', text: 'Capitals, again' },
    {
      type: 'paragraph',
      text: 'Like everything else in Linux, `grep` treats capitals as different letters. `-i` tells it not to.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep failed /var/log/auth.log',
        'ash@linux-box:~$ grep -c -i failed /var/log/auth.log',
        '7',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The first found nothing, because the file says `Failed`. Use `-i` whenever you are searching for a word rather than for an exact piece of text.',
    },
    { type: 'heading', text: 'Everything except' },
    {
      type: 'paragraph',
      text: '`-v` turns the question around and keeps the lines that do **not** match. It is how you get rid of noise.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -v Failed /var/log/syslog',
        'Aug 10 06:25:01 linux-box CRON[4410]: (root) CMD (cd / && run-parts /etc/cron.hourly)',
        'Aug 10 06:39:12 linux-box systemd[1]: Started daily package upgrade and clean activities.',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'When a log is full of one repeated line you do not care about, `-v` is how you read what is left.',
    },
    { type: 'heading', text: 'When nothing matches' },
    {
      type: 'paragraph',
      text: 'A search with no matches prints nothing, exactly as `find` does. It is not an error, and it does not mean the file is empty.',
    },
    {
      type: 'paragraph',
      text: 'It means that text is not in that file, spelled that way. Both halves of that sentence are worth checking, and the last lesson of this chapter is about how.',
    },
  ],
  commands: [
    { command: 'grep <word> <file>', description: 'Print the lines that match' },
    { command: 'grep -c <word> <file>', description: 'Count the matches instead' },
    { command: 'grep -n <word> <file>', description: 'Show which line each match is on' },
    { command: 'grep -i <word> <file>', description: 'Ignore capitals' },
    { command: 'grep -v <word> <file>', description: 'Keep the lines that do not match' },
  ],
  drills: [
    {
      id: 'grep-a-word',
      prompt: 'Print the lines of `/var/log/auth.log` that mention `Accepted`.',
      answer: 'grep Accepted /var/log/auth.log',
      accept: ['^grep Accepted /var/log/auth\\.log$', '^grep "Accepted" /var/log/auth\\.log$'],
      reject: [
        'grep /var/log/auth.log Accepted',
        'find /var/log -name Accepted',
        'cat /var/log/auth.log',
        'grep Accepted',
      ],
      hint: 'What you are looking for comes first, then where to look. The opposite of `find`.',
      explain:
        'One successful login out of nine lines, and you did not have to read the other eight.',
    },
    {
      id: 'grep-count',
      prompt: 'Count how many lines of `/var/log/auth.log` contain `Failed password`.',
      answer: 'grep -c "Failed password" /var/log/auth.log',
      accept: ['^grep -c "Failed password" /var/log/auth\\.log$'],
      reject: [
        'grep "Failed password" /var/log/auth.log',
        'grep -n "Failed password" /var/log/auth.log',
        'wc -l /var/log/auth.log',
        'grep -c Failed password /var/log/auth.log',
      ],
      hint: 'One letter for the count, and the phrase needs quotes because it has a space in it.',
      explain:
        'Without the quotes, `password` would be read as a second file to search rather than part of what you are looking for.',
    },
    {
      id: 'grep-line-numbers',
      prompt: 'Find which line of `/var/log/auth.log` mentions `sudo`, with its number.',
      answer: 'grep -n sudo /var/log/auth.log',
      accept: ['^grep -n sudo /var/log/auth\\.log$'],
      reject: [
        'grep sudo /var/log/auth.log',
        'grep -c sudo /var/log/auth.log',
        'nl /var/log/auth.log',
        'grep -v sudo /var/log/auth.log',
      ],
      hint: 'One letter, and it stands for "number".',
      explain: 'Knowing the line number tells you where the event sits among everything around it.',
    },
    {
      id: 'grep-ignore-case',
      prompt:
        'You are not sure whether the file says `failed` or `Failed`. Count the matches either way.',
      answer: 'grep -c -i failed /var/log/auth.log',
      accept: ['^grep -c -i failed /var/log/auth\\.log$', '^grep -ci failed /var/log/auth\\.log$'],
      reject: [
        'grep -c failed /var/log/auth.log',
        'grep -i failed /var/log/auth.log',
        'grep -c Failed /var/log/auth.log',
        'grep -v -i failed /var/log/auth.log',
      ],
      hint: 'Two options together: one counts, the other stops capitals mattering.',
      explain:
        'Without `-i` this returns nothing at all, because the file spells it with a capital F.',
    },
  ],
  lab: {
    brief:
      'The log you read whole in Chapter 3, asked questions instead. Nothing here changes a file.',
    objectives: [
      {
        id: 'ch7-l4-successful-login',
        text: 'Show the one line recording a login that worked',
        check: ({ output }) => outputContains(output, 'Accepted publickey'),
      },
      {
        id: 'ch7-l4-count-failures',
        text: 'Count the lines recording a failed password, without printing them',
        check: ({ line, output }) =>
          commandMatches(line, /^grep -c ["']?Failed password["']? \/var\/log\/auth\.log$/) &&
          outputContains(output, '7'),
      },
      {
        id: 'ch7-l4-locate-sudo',
        text: 'Find which line mentions `sudo`, and show its number',
        // `-\w*n` rather than `-n`, so a combined `-rn` counts too.
        check: ({ line, output }) => /-\w*n/.test(line) && outputContains(output, '6:'),
      },
      {
        id: 'ch7-l4-ignore-capitals',
        text: 'Search for `failed` in lower case and make it match anyway',
        check: ({ line, output }) =>
          /-\w*i/.test(line) && line.includes('failed') && output.trim() !== '',
      },
      {
        id: 'ch7-l4-invert',
        text: 'Show the lines of `/var/log/syslog` that do **not** mention `CRON`',
        check: ({ line, output }) =>
          /-\w*v/.test(line) &&
          outputContains(output, 'systemd') &&
          !outputContains(output, 'run-parts'),
      },
    ],
    solution: [
      'grep Accepted /var/log/auth.log',
      'grep -c "Failed password" /var/log/auth.log',
      'grep -n sudo /var/log/auth.log',
      'grep -i failed /var/log/auth.log',
      'grep -v CRON /var/log/syslog',
    ],
  },
  quiz: [
    {
      id: 'ch7-l4-which-command',
      question:
        'You want to know which of your files mentions a server called `db01`. Which command answers that?',
      options: [
        '`find`, because you are looking for a file',
        '`grep`, because the question is about what is inside them',
        '`ls`, with the right options',
        '`wc`, to see which file is longest',
      ],
      answer: 1,
      explain:
        '`find` asks where a file is. `grep` asks what its lines say. The question here is about contents.',
    },
    {
      id: 'ch7-l4-argument-order',
      question:
        'Why is `grep pattern file` the opposite way round from `find place -name pattern`?',
      options: [
        'It is a historical accident with no reasoning behind it',
        'Each command puts its most important argument first: the pattern for `grep`, the place for `find`',
        '`grep` can only take one file',
        '`find` requires a flag and `grep` does not',
      ],
      answer: 1,
      explain:
        'It catches everybody once. `grep` leads with what you are looking for; `find` leads with where to look.',
    },
    {
      id: 'ch7-l4-why-quotes-here',
      question: 'Why does `grep "Failed password" auth.log` need quotes?',
      options: [
        'To stop the shell expanding the pattern',
        'Because `grep` needs all patterns quoted',
        'Because the pattern contains a space, which would otherwise split it into two arguments',
        'To make the search ignore capitals',
      ],
      answer: 2,
      explain:
        'A different reason from the quotes in `find -name`. Here they hold two words together as one argument.',
    },
    {
      id: 'ch7-l4-nothing-back',
      question: '`grep failed auth.log` prints nothing, but you can see the word in the file. Why?',
      options: [
        'The file is too large to search',
        'The file spells it with a capital, and `grep` treats capitals as different letters',
        '`grep` needs the pattern in quotes',
        'You lack permission to read the file',
      ],
      answer: 1,
      explain: '`-i` is the fix, and it is worth using by habit when searching for a word.',
    },
  ],
  recap: {
    points: [
      '`grep <pattern> <file>` prints the lines that match and drops the rest.',
      'The pattern comes first, then the file — the opposite way round from `find`.',
      '`-c` counts, `-n` numbers, `-i` ignores capitals, `-v` keeps what does not match.',
      'Quotes around a pattern with a space hold it together as one argument.',
      'No output means that text is not in that file, spelled that way.',
    ],
    homework:
      'On your own machine, run `grep -c -i error` on a log in `/var/log` that you can read. If the number is small, run it again without `-c` and read them.',
  },
});
