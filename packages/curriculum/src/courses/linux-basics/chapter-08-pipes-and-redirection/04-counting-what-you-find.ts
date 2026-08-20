import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * `sort | uniq -c | sort -rn` taught as one thing, because that is how it is
 * used. Three commands introduced separately would be three facts; introduced
 * as an idiom, it is a tool the learner reaches for by reflex.
 *
 * The trap is the reason the lesson exists. `uniq` collapses only *adjacent*
 * duplicates, so unsorted input gives wrong counts with no error at all — the
 * same species as Chapter 7's unquoted pattern, and worth meeting twice.
 */
export default defineLesson({
  slug: 'counting-what-you-find',
  title: 'Counting what you find',
  summary:
    'Turn a column of repeated values into a tally, and meet the trap that makes those tallies quietly wrong.',
  minutes: 10,
  objectives: [
    'Put lines in order with `sort`',
    'Count repeats with `uniq -c`',
    'Put the biggest count first',
    'Explain why `uniq` needs sorted input',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Last lesson ended with a column of statuses. A column is not an answer — you want to know how many of each.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv',
        'role',
        'web',
        'db',
        'web',
        'cache',
        'db',
        'web',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Seven lines with repeats in them. Three commands turn that into a tally, and they are almost always used together.',
    },
    { type: 'heading', text: 'First, put them in order' },
    {
      type: 'paragraph',
      text: '`sort` arranges lines alphabetically.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | sort',
        'cache',
        'db',
        'db',
        'role',
        'web',
        'web',
        'web',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Nothing was removed. The same seven lines, gathered so that identical ones sit together.',
    },
    { type: 'heading', text: 'Then count the runs' },
    {
      type: 'paragraph',
      text: '`uniq -c` collapses repeated lines into one and puts the count in front.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | sort | uniq -c',
        '      1 cache',
        '      2 db',
        '      1 role',
        '      3 web',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Three web servers, two database servers, one cache. The `role` line is the heading from the file, counted like everything else.',
    },
    { type: 'heading', text: 'Then put the biggest first' },
    {
      type: 'paragraph',
      text: 'A tally is most useful in order of size. `sort -n` sorts by number, and `-r` reverses it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -rn',
        '      3 web',
        '      2 db',
        '      1 role',
        '      1 cache',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'note',
      text: '`sort | uniq -c | sort -rn` is one of the most used sequences in Linux. Learn it as a single phrase — "gather, count, rank" — rather than as three commands.',
    },
    { type: 'heading', text: 'Why sorting by number is a separate thing' },
    {
      type: 'paragraph',
      text: 'Plain `sort` compares text, character by character. With these four counts it happens to look right.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -r',
        '      3 web',
        '      2 db',
        '      1 role',
        '      1 cache',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It stops looking right as soon as a count reaches double figures. Compared as text, `100` comes before `9`, because `1` comes before `9`.',
    },
    {
      type: 'paragraph',
      text: '`-n` reads them as numbers instead, which is why the ranking stage is `sort -rn` and not `sort -r`. You will see it matter in the next lesson, where the counts run into the hundreds.',
    },
    { type: 'heading', text: 'The trap' },
    {
      type: 'paragraph',
      text: 'Here is why `sort` has to come first, and it is worth seeing go wrong.',
    },
    {
      type: 'paragraph',
      text: '`uniq` only collapses lines that are **next to each other**. It never looks at the whole file at once.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | uniq -c',
        '      1 role',
        '      1 web',
        '      1 db',
        '      1 web',
        '      1 cache',
        '      1 db',
        '      1 web',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'warning',
      text: 'Every count is 1, and there are three separate `web` lines. No error was printed, and the numbers are wrong.',
    },
    {
      type: 'paragraph',
      text: 'The `web` entries were never adjacent, so `uniq` never saw them as repeats. This is the same shape of mistake as an unquoted pattern in Chapter 7 — a plausible answer that is not true.',
    },
    {
      type: 'note',
      text: 'The rule has no exceptions: **always `sort` before `uniq`**. If you see `uniq` without a `sort` in front of it, the counts are wrong.',
    },
    { type: 'heading', text: 'When you only want the list' },
    {
      type: 'paragraph',
      text: 'Sometimes you want to know which values appear, not how many times. `sort -u` does both steps at once.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d , -f 3 lab/servers.csv | sort -u',
        'cache',
        'db',
        'role',
        'web',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four kinds of server on this network. That is a different question from how many there are of each, and it is one command shorter.',
    },
  ],
  commands: [
    { command: 'sort', description: 'Put lines in order, gathering identical ones together' },
    { command: 'uniq -c', description: 'Collapse adjacent repeats and count them' },
    { command: 'sort -rn', description: 'Sort by number, biggest first — the ranking stage' },
    { command: 'sort -u', description: 'The distinct values, in order, without counts' },
    { command: 'sort -n', description: 'Sort by number rather than as text' },
  ],
  drills: [
    {
      id: 'sort-a-column',
      prompt: 'Take the role column from `lab/servers.csv` and put the lines in order.',
      answer: 'cut -d , -f 3 lab/servers.csv | sort',
      accept: ['^cut -d , -f 3 lab/servers\\.csv \\| sort$'],
      reject: [
        'cut -d , -f 3 lab/servers.csv',
        'sort lab/servers.csv',
        'cut -d , -f 3 lab/servers.csv | sort -n',
        'cut -d , -f 3 lab/servers.csv | uniq',
      ],
      hint: 'Cut the column, then send it on to be ordered.',
      explain: 'Nothing is removed. Sorting only gathers identical lines together.',
    },
    {
      id: 'count-the-roles',
      prompt: 'Now count how many servers there are of each role.',
      answer: 'cut -d , -f 3 lab/servers.csv | sort | uniq -c',
      accept: ['^cut -d , -f 3 lab/servers\\.csv \\| sort \\| uniq -c$'],
      reject: [
        'cut -d , -f 3 lab/servers.csv | uniq -c',
        'cut -d , -f 3 lab/servers.csv | sort | uniq',
        'cut -d , -f 3 lab/servers.csv | sort -c',
        'cut -d , -f 3 lab/servers.csv | wc -l',
      ],
      hint: 'Gather first, then count. Leaving out the first step gives wrong numbers with no warning.',
      explain: 'Sorting is what puts the repeats next to each other, which is all `uniq` can see.',
    },
    {
      id: 'rank-the-roles',
      prompt: 'Rank those counts so the most common role is at the top.',
      answer: 'cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -rn',
      accept: [
        '^cut -d , -f 3 lab/servers\\.csv \\| sort \\| uniq -c \\| sort -rn$',
        '^cut -d , -f 3 lab/servers\\.csv \\| sort \\| uniq -c \\| sort -nr$',
      ],
      reject: [
        'cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort',
        'cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -n',
        'cut -d , -f 3 lab/servers.csv | sort -rn | uniq -c',
        'cut -d , -f 3 lab/servers.csv | sort | uniq -c | head',
      ],
      hint: 'Sort again at the end — by number, reversed.',
      explain: 'Without `-n` the counts are compared as text, and `10` would come before `9`.',
    },
    {
      id: 'distinct-values',
      prompt: 'List which roles exist on this network, without counting them.',
      answer: 'cut -d , -f 3 lab/servers.csv | sort -u',
      accept: ['^cut -d , -f 3 lab/servers\\.csv \\| sort -u$'],
      reject: [
        'cut -d , -f 3 lab/servers.csv | sort | uniq -c',
        'cut -d , -f 3 lab/servers.csv | uniq',
        'cut -d , -f 3 lab/servers.csv | sort',
        'cut -d , -f 3 lab/servers.csv | sort -n',
      ],
      hint: 'One option on `sort` does the gathering and the collapsing together.',
      explain: 'A different question from "how many of each", and one command shorter.',
    },
  ],
  lab: {
    brief:
      'Build a tally from a real file, then break it on purpose so you can recognise it broken.',
    objectives: [
      {
        id: 'ch8-l4-column',
        text: 'Take the role column out of `lab/servers.csv`',
        check: ({ line, output }) =>
          line.includes('cut') &&
          outputContains(output, 'cache') &&
          !outputContains(output, '192.168'),
      },
      {
        id: 'ch8-l4-sorted',
        text: 'Send it on to be put in order, so identical roles sit together',
        check: ({ line, output }) =>
          line.includes('| sort') && outputContains(output, 'cache\ndb\ndb'),
      },
      {
        id: 'ch8-l4-counted',
        text: 'Count how many of each role there are',
        check: ({ line, output }) =>
          line.includes('uniq -c') &&
          outputContains(output, '3 web') &&
          outputContains(output, '2 db'),
      },
      {
        id: 'ch8-l4-ranked',
        text: 'Rank the tally so the most common role is first',
        check: ({ line, output }) => /sort -(rn|nr)/.test(line) && outputContains(output, '3 web'),
      },
      {
        // The trap, met on purpose: every count comes back as 1.
        id: 'ch8-l4-the-trap',
        text: 'Now count the same column with no `sort` in front of `uniq`, and see the counts go wrong',
        check: ({ line, output }) =>
          commandMatches(line, /^cut -d , -f 3 lab\/servers\.csv \| uniq -c$/) &&
          !outputContains(output, '3 web'),
      },
      {
        id: 'ch8-l4-distinct',
        text: 'List which roles exist, without counting them',
        check: ({ line, output }) =>
          line.includes('sort -u') &&
          outputContains(output, 'web') &&
          !outputContains(output, '3 web'),
      },
    ],
    solution: [
      'cut -d , -f 3 lab/servers.csv',
      'cut -d , -f 3 lab/servers.csv | sort',
      'cut -d , -f 3 lab/servers.csv | sort | uniq -c',
      'cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -rn',
      'cut -d , -f 3 lab/servers.csv | uniq -c',
      'cut -d , -f 3 lab/servers.csv | sort -u',
    ],
  },
  quiz: [
    {
      id: 'ch8-l4-why-sort-first',
      question: 'Why must `sort` come before `uniq -c`?',
      options: [
        '`uniq` only collapses lines that are next to each other',
        '`uniq` refuses to run on unsorted input',
        '`sort` removes the heading line first',
        'It does not matter which order they go in',
      ],
      answer: 0,
      explain:
        'It reads one line at a time and compares it with the previous one. Sorting is what makes repeats adjacent.',
    },
    {
      id: 'ch8-l4-broken-tally',
      question:
        'A tally comes back with every count showing `1` and some values repeated. What happened?',
      options: [
        'The file genuinely has no repeats',
        'The input was never sorted, so `uniq` saw no runs',
        '`uniq -c` was written as `uniq`',
        'The counts need `sort -n` to display properly',
      ],
      answer: 1,
      explain:
        'No error is printed for this. Repeated values with a count of 1 beside them is the tell.',
    },
    {
      id: 'ch8-l4-numeric-sort',
      question: 'Why does the last stage need `sort -rn` rather than `sort -r`?',
      options: [
        'Because `-r` alone reverses the file rather than sorting it',
        'Because the counts are compared as text otherwise, putting `100` before `9`',
        'Because `uniq` output cannot be sorted without `-n`',
        'Because `-n` removes the leading spaces',
      ],
      answer: 1,
      explain:
        'Text comparison goes character by character, so `1` beats `9`. `-n` reads the numbers as numbers.',
    },
    {
      id: 'ch8-l4-sort-u',
      question: 'What does `sort -u` give you that `sort | uniq -c` does not?',
      options: [
        'The counts, without the values',
        'The values in the order they appeared',
        'Just the distinct values, in one command and with no counts',
        'The same thing, written differently',
      ],
      answer: 2,
      explain:
        '"Which values exist" and "how many of each" are different questions. Use whichever you actually asked.',
    },
  ],
  recap: {
    points: [
      '`sort` gathers identical lines together without removing any.',
      '`uniq -c` collapses runs and puts the count in front.',
      '`sort -rn` at the end ranks the tally, biggest first.',
      'Learn `sort | uniq -c | sort -rn` as one phrase: gather, count, rank.',
      '**Always sort before uniq.** Unsorted input gives wrong counts and no error.',
    ],
    homework:
      'On your own machine, run `cut -d : -f 7 /etc/passwd | sort | uniq -c | sort -rn` to see which login programs are most used. Then run it again without the first `sort` and compare.',
  },
});
