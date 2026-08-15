import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The chapter's payoff, and the one habit nobody teaches.
 *
 * Beginners believe a five-stage pipeline is typed in one go by someone who
 * knew the answer in advance. It is not. It is built one stage at a time, with
 * a look at the output between each, and saying that plainly is worth more
 * than any single command in this chapter.
 *
 * The investigation is real: the learner discovers, by building it themselves,
 * that every missing page in the web log was requested by one address, and
 * that it is the same address brute-forcing ssh in the auth log they read in
 * Chapter 3. Nothing announces this before they run it.
 */
export default defineLesson({
  slug: 'building-a-pipeline',
  title: 'Building a pipeline',
  summary:
    'Build a real investigation one stage at a time, and find something in a log you have had since Chapter 3.',
  minutes: 12,
  objectives: [
    'Build a pipeline one stage at a time',
    'Check the output before adding the next stage',
    'Turn a question about a machine into a pipeline',
    'Read a result you did not know in advance',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You now have every part. This lesson is about putting them together, and about how that is actually done.',
    },
    {
      type: 'warning',
      text: 'Nobody types a five-stage pipeline from memory. They write one stage, look at what comes out, add the next, and look again. If you try to write the whole thing first, you will not know which part is wrong.',
    },
    {
      type: 'paragraph',
      text: 'There is a web server log on this machine that you have never opened. Start there.',
    },
    { type: 'heading', text: 'Stage one: look at it' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ head -n 3 /var/log/access.log',
        '192.168.1.22 - - [10/Aug/2026:06:00:00 +0000] "GET /index.html HTTP/1.1" 500 800',
        '192.168.1.40 - - [10/Aug/2026:06:00:15 +0000] "GET /about.html HTTP/1.1" 200 837',
        '203.0.113.9 - - [10/Aug/2026:06:00:30 +0000] "GET /docs/install.html HTTP/1.1" 200 874',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Every line has the same shape: who asked, when, what they asked for, and a three-digit result. This one is regular, so `cut` will work on it.',
    },
    {
      type: 'paragraph',
      text: 'Count the fields along one line. The address is field 1, the page is field 7, and the result code is field 9.',
    },
    { type: 'heading', text: 'Stage two: how did the requests turn out?' },
    {
      type: 'paragraph',
      text: 'Take the result code column and tally it, using the phrase from the last lesson.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn',
        '    163 200',
        '     29 404',
        '      8 500',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`200` means the page was sent. `404` means it was not found. `500` means the server broke.',
    },
    {
      type: 'paragraph',
      text: 'Twenty-nine requests for pages that do not exist. On a small site that is a lot, and it is worth asking what they were.',
    },
    { type: 'heading', text: 'Stage three: which pages were missing?' },
    {
      type: 'paragraph',
      text: 'Keep only the lines with `404` in them, then take the page column and tally that.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep " 404 " /var/log/access.log | cut -d " " -f 7 | sort | uniq -c | sort -rn',
        '      6 /wp-admin',
        '      6 /backup.zip',
        '      6 /admin',
        '      6 /.env',
        '      5 /admin/login',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Stop and read that list. Nobody browsing a website asks for those.',
    },
    {
      type: 'paragraph',
      text: '`/admin` and `/wp-admin` are administration pages. `/backup.zip` would be a copy of everything. `/.env` is where a program keeps its passwords.',
    },
    {
      type: 'note',
      text: 'This is somebody trying names to see what exists. They were not found, which is why they are 404s — but the asking is the interesting part.',
    },
    { type: 'heading', text: 'Stage four: who was it?' },
    {
      type: 'paragraph',
      text: 'Same filter, different column. Field 1 is the address, and this time the question is which ones rather than how many.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep " 404 " /var/log/access.log | cut -d " " -f 1 | sort -u',
        '203.0.113.44',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One address. Every single one of those twenty-nine requests came from the same place.',
    },
    {
      type: 'paragraph',
      text: 'You have seen that address before. It was in the log you read in Chapter 3.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep 203.0.113.44 /var/log/auth.log | wc -l',
        '     4',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Four failed password attempts on the machine itself, from the same address that spent the morning guessing at web pages.',
    },
    {
      type: 'note',
      text: 'Nothing on this machine was written to tell you that. You asked it, in four commands you already knew, and it answered.',
    },
    { type: 'heading', text: 'What you actually did' },
    {
      type: 'paragraph',
      text: 'Look back at the shape of it. Every stage narrowed or reshaped what the one before produced.',
    },
    {
      type: 'table',
      headers: ['Stage', 'Its job'],
      rows: [
        ['`grep " 404 "`', 'Keep only the lines that matter'],
        ['`cut -d " " -f 1`', 'Keep only the column that matters'],
        ['`sort`', 'Gather the repeats together'],
        ['`uniq -c`', 'Turn repeats into counts'],
        ['`sort -rn`', 'Put the biggest first'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Filter, then reshape, then summarise. Most pipelines you write for the rest of your life will be some version of those three steps.',
    },
    {
      type: 'note',
      text: 'And build them the way this lesson did. One stage, look, next stage. That is not a beginner’s crutch — it is how everybody does it.',
    },
  ],
  commands: [
    { command: 'head -n 3 <file>', description: 'Look at a file before you parse it' },
    {
      command: 'grep <pattern> <file> | cut -d " " -f <n>',
      description: 'Filter, then take a column',
    },
    { command: '... | sort | uniq -c | sort -rn', description: 'Summarise into a ranked tally' },
    {
      command: '... | sort -u',
      description: 'The distinct values, when the count does not matter',
    },
  ],
  drills: [
    {
      id: 'look-before-parsing',
      prompt: 'Look at the first three lines of `/var/log/access.log` before parsing it.',
      answer: 'head -n 3 /var/log/access.log',
      accept: ['^head -n 3 /var/log/access\\.log$', '^head -3 /var/log/access\\.log$'],
      reject: [
        'cat /var/log/access.log',
        'tail -n 3 /var/log/access.log',
        'wc -l /var/log/access.log',
        'head /var/log/access.log',
      ],
      hint: 'Always look at a file before deciding which field number you want.',
      explain:
        'Choosing a field number without reading a line first is guessing. This costs one command.',
    },
    {
      id: 'tally-the-codes',
      prompt: 'Tally the result codes — field 9 — of `/var/log/access.log`, biggest first.',
      answer: 'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn',
      accept: ['^cut -d " " -f 9 /var/log/access\\.log \\| sort \\| uniq -c \\| sort -rn$'],
      reject: [
        'cut -d " " -f 9 /var/log/access.log | uniq -c | sort -rn',
        'cut -d " " -f 9 /var/log/access.log | sort | uniq -c',
        'cut -d " " -f 7 /var/log/access.log | sort | uniq -c | sort -rn',
        'grep 404 /var/log/access.log | wc -l',
      ],
      hint: 'The column, then the phrase from the last lesson.',
      explain:
        'Three results, ranked, out of two hundred lines. That is the whole file summarised.',
    },
    {
      id: 'which-pages-missing',
      prompt: 'Of the requests that returned `404`, tally which pages were asked for — field 7.',
      answer: 'grep " 404 " /var/log/access.log | cut -d " " -f 7 | sort | uniq -c | sort -rn',
      accept: [
        '^grep " 404 " /var/log/access\\.log \\| cut -d " " -f 7 \\| sort \\| uniq -c \\| sort -rn$',
      ],
      reject: [
        'cut -d " " -f 7 /var/log/access.log | sort | uniq -c | sort -rn',
        'grep " 404 " /var/log/access.log | cut -d " " -f 1 | sort | uniq -c | sort -rn',
        'grep " 404 " /var/log/access.log',
        'grep 404 /var/log/access.log | cut -d " " -f 7',
      ],
      hint: 'Filter first, then take the column, then summarise.',
      explain: 'Filter, reshape, summarise. That order is the shape of nearly every pipeline.',
    },
    {
      id: 'who-was-it',
      prompt:
        'Of those same `404` requests, list which addresses asked — field 1 — without counting them.',
      answer: 'grep " 404 " /var/log/access.log | cut -d " " -f 1 | sort -u',
      accept: ['^grep " 404 " /var/log/access\\.log \\| cut -d " " -f 1 \\| sort -u$'],
      reject: [
        'grep " 404 " /var/log/access.log | cut -d " " -f 1',
        'grep " 404 " /var/log/access.log | cut -d " " -f 7 | sort -u',
        'grep " 404 " /var/log/access.log | cut -d " " -f 1 | uniq',
        'cut -d " " -f 1 /var/log/access.log | sort -u',
      ],
      hint: 'The question is which ones, not how many — so one option on `sort` finishes it.',
      explain: 'One address, out of twenty-nine requests. That single line is the finding.',
    },
  ],
  lab: {
    brief:
      'Run the investigation yourself, one stage at a time. Read each result before you type the next command — the last two goals only make sense if you do.',
    objectives: [
      {
        id: 'ch8-l5-look',
        text: 'Look at the first few lines of `/var/log/access.log` to work out its shape',
        check: ({ output }) => outputContains(output, 'GET /index.html'),
      },
      {
        id: 'ch8-l5-codes',
        text: 'Tally the result codes in field 9, biggest first',
        check: ({ line, output }) =>
          line.includes('uniq -c') &&
          outputContains(output, '163 200') &&
          outputContains(output, '29 404'),
      },
      {
        id: 'ch8-l5-pages',
        text: 'Of the `404` lines, tally which pages were asked for',
        check: ({ line, output }) =>
          line.includes('grep') &&
          outputContains(output, '/.env') &&
          outputContains(output, '/wp-admin'),
      },
      {
        id: 'ch8-l5-who',
        text: 'Of those same lines, find which addresses asked — there is only one',
        check: ({ line, output }) =>
          line.includes('grep') &&
          outputContains(output, '203.0.113.44') &&
          !outputContains(output, '192.168'),
      },
      {
        id: 'ch8-l5-connect',
        text: 'Count how many lines of `/var/log/auth.log` mention that same address',
        check: ({ line, output }) =>
          commandMatches(line, /^grep 203\.0\.113\.44 \/var\/log\/auth\.log \| wc -l$/) &&
          outputContains(output, '4'),
      },
    ],
    solution: [
      'head -n 3 /var/log/access.log',
      'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn',
      'grep " 404 " /var/log/access.log | cut -d " " -f 7 | sort | uniq -c | sort -rn',
      'grep " 404 " /var/log/access.log | cut -d " " -f 1 | sort -u',
      'grep 203.0.113.44 /var/log/auth.log | wc -l',
    ],
  },
  quiz: [
    {
      id: 'ch8-l5-how-built',
      question: 'How is a five-stage pipeline actually written?',
      options: [
        'One stage at a time, checking the output before adding the next',
        'All at once, by somebody who knows the answer in advance',
        'From the last stage backwards',
        'By copying one that already works and changing the file name',
      ],
      answer: 0,
      explain: 'Written all at once, a wrong answer tells you nothing about which stage was wrong.',
    },
    {
      id: 'ch8-l5-the-shape',
      question: 'What is the usual shape of a pipeline like the one in this lesson?',
      options: [
        'Sort, then filter, then count',
        'Count, then filter, then reshape',
        'Filter the lines, reshape into a column, then summarise',
        'Reshape, then sort, then filter',
      ],
      answer: 2,
      explain:
        '`grep` narrows, `cut` reshapes, `sort | uniq -c` summarises. Most pipelines are a version of that.',
    },
    {
      id: 'ch8-l5-why-look-first',
      question: 'Why run `head` on a log before writing `cut -d " " -f 7`?',
      options: [
        'To check the file is not empty',
        'To make sure you may read it',
        'Because `cut` is faster on a file that has been read once',
        'Because you cannot know which field number you want until you have seen a line',
      ],
      answer: 3,
      explain:
        'Picking a field number without looking is guessing, and a wrong guess gives a plausible wrong answer.',
    },
    {
      id: 'ch8-l5-what-it-showed',
      question: 'What did the investigation actually establish?',
      options: [
        'That the web server is misconfigured',
        'That one address asked for every missing page, and had also tried to log in',
        'That the site has broken links',
        'That twenty-nine pages need to be created',
      ],
      answer: 1,
      explain:
        'Two logs, one address. Neither file says that on its own — the pipeline is what connected them.',
    },
  ],
  recap: {
    points: [
      'Build a pipeline one stage at a time, and look at the output between stages.',
      'Look at a file with `head` before choosing a field number.',
      'The usual shape is filter, reshape, summarise.',
      '`grep " 404 " | cut -d " " -f 1 | sort -u` answered a question nothing on the machine was written to answer.',
      'One address asked for every missing page, and had tried to log in as well.',
    ],
    homework:
      'On your own machine, find a log you can read in `/var/log` and tally something in it, building the pipeline one stage at a time. Resist writing the whole thing before you have looked at the file.',
  },
});
