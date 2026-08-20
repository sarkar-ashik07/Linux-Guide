import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, fileContains, outputContains } from '../../../checks';

/**
 * The chapter ends on failure, as Chapters 5, 6 and 7 do.
 *
 * The debugging technique is the valuable part and is almost never taught:
 * take stages off the end until output appears. A learner without it stares at
 * an empty result and has no move.
 *
 * `/dev/null` finally pays off Chapter 3's tour of `/dev`, and silences the
 * refusals Chapter 7 created. The emulator was corrected for this lesson —
 * writing to `/dev/null` used to collect what it is supposed to discard.
 */
export default defineLesson({
  slug: 'when-a-pipeline-goes-wrong',
  title: 'When a pipeline goes wrong',
  summary:
    'Find the broken stage in a pipeline that gives nothing, throw away the noise, and keep the answer when you get one.',
  minutes: 10,
  objectives: [
    'Find which stage of a pipeline is wrong',
    'Throw output away with `/dev/null`',
    'Save a pipeline’s result to a file',
    'See a result and save it at the same time',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A pipeline that gives nothing back is the most common thing that will happen to you. It looks exactly like a pipeline working correctly on an empty file.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep " 404 " /var/log/access.log | cut -d " " -f 20 | sort | uniq -c',
        '     29 ',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Twenty-nine of nothing. There is no error, because nothing went wrong as far as any single command is concerned.',
    },
    { type: 'heading', text: 'Take stages off the end' },
    {
      type: 'paragraph',
      text: 'This is the technique, and it works every time. Remove the last stage, run it again, and keep removing until you see output you recognise.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep " 404 " /var/log/access.log | cut -d " " -f 20 | head -n 2',
        '',
        '',
        'ash@linux-box:~$ grep " 404 " /var/log/access.log | head -n 2',
        '203.0.113.44 - - [10/Aug/2026:06:00:45 +0000] "GET /.env HTTP/1.1" 404 162',
        '203.0.113.44 - - [10/Aug/2026:06:02:30 +0000] "GET /admin HTTP/1.1" 404 162',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The `grep` was fine. Removing the `cut` brought the lines back, so the `cut` is the broken stage — there is no field 20.',
    },
    {
      type: 'note',
      text: 'Work from the end backwards. The first stage that gives you something recognisable is the one *before* the problem, so the fault is in the stage you just removed.',
    },
    {
      type: 'paragraph',
      text: 'Adding `head` while you do this is worth the habit. It keeps a long file from filling your screen while you are still working out what is wrong.',
    },
    { type: 'heading', text: 'The four things to check' },
    {
      type: 'table',
      headers: ['What you see', 'Usually means'],
      rows: [
        ['Nothing at all', 'A stage matched nothing — check the spelling and the capitals'],
        ['Blank lines, or a count of blanks', 'A `cut` field number that does not exist'],
        ['Every count is `1`', 'You forgot to `sort` before `uniq`'],
        ['Far too much', 'A filter is missing, or is wider than you meant'],
      ],
    },
    {
      type: 'paragraph',
      text: 'You have met all four now. The third one is the only one that lies to you quietly.',
    },
    { type: 'heading', text: 'Throwing output away' },
    {
      type: 'paragraph',
      text: 'Chapter 7 left you with a nuisance. Searching a large part of the machine prints refusals mixed in with the results.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ find / -name shadow',
        '/etc/shadow',
        "find: '/root': Permission denied",
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Chapter 3 showed you `/dev`, where the machine keeps things that are not really files. One of them is `/dev/null`, and everything written to it disappears.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ find / -name shadow 2> /dev/null',
        '/etc/shadow',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The refusals went to stream 2, and stream 2 was aimed at nowhere. The results are untouched.',
    },
    {
      type: 'warning',
      text: 'Use this only when you already know what the noise is. Chapter 7 said an empty result is trustworthy only if the search could see everywhere. Throwing the refusals away throws that warning away too.',
    },
    { type: 'heading', text: 'Keeping the answer' },
    {
      type: 'paragraph',
      text: 'A pipeline’s output is output like any other, so `>` from Chapter 4 works on the end of one.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn > codes.txt',
        'ash@linux-box:~$ cat codes.txt',
        '    163 200',
        '     29 404',
        '      8 500',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The arrow applies to the last stage only. Everything before it fed the stage after it, as usual.',
    },
    { type: 'heading', text: 'Seeing it and saving it' },
    {
      type: 'paragraph',
      text: 'The arrow sends the output away, so you do not see it. `tee` writes to a file **and** passes the text on.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cut -d " " -f 9 /var/log/access.log | sort | uniq -c | tee counts.txt | sort -rn | head -n 2',
        '    163 200',
        '     29 404',
        'ash@linux-box:~$ cat counts.txt',
        '    163 200',
        '     29 404',
        '      8 500',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The screen showed the top two. The file kept all three, saved from the middle of the pipeline before the ranking and trimming happened.',
    },
    {
      type: 'note',
      text: 'It is named after a T-shaped pipe joint, which is exactly what it does to the flow.',
    },
    { type: 'heading', text: 'The end of the chapter' },
    {
      type: 'paragraph',
      text: 'You can now join any commands you meet, reshape what comes out, summarise it and save it. You can also find the stage at fault when it goes wrong.',
    },
    {
      type: 'paragraph',
      text: 'That is the skill the rest of Linux is built on. Every command you learn from here is one more thing you can put in a pipeline.',
    },
  ],
  commands: [
    { command: '<pipeline> | head', description: 'Keep a long result readable while debugging' },
    { command: '<command> 2> /dev/null', description: 'Throw the error messages away' },
    { command: '<pipeline> > <file>', description: 'Save the result of the last stage' },
    { command: '<pipeline> | tee <file> | ...', description: 'Save the text and pass it on' },
  ],
  drills: [
    {
      id: 'silence-the-refusals',
      prompt: 'Search the whole machine for a file called `shadow`, throwing the refusals away.',
      answer: 'find / -name shadow 2> /dev/null',
      accept: ['^find / -name shadow 2> /dev/null$', '^find / -name "shadow" 2> /dev/null$'],
      reject: [
        'find / -name shadow > /dev/null',
        'find / -name shadow',
        'find / -name shadow &> /dev/null',
        'find / -name shadow 2> null',
      ],
      hint: 'Aim stream 2 at the place where things disappear.',
      explain:
        '`> /dev/null` would throw the *results* away and leave the complaints, which is the wrong way round.',
    },
    {
      id: 'save-a-pipeline',
      prompt:
        'Tally field 9 of `/var/log/access.log`, rank it, and save the result into `codes.txt` instead of printing it.',
      answer: 'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn > codes.txt',
      accept: [
        '^cut -d " " -f 9 /var/log/access\\.log \\| sort \\| uniq -c \\| sort -rn > codes\\.txt$',
      ],
      reject: [
        'cut -d " " -f 9 /var/log/access.log > codes.txt | sort | uniq -c | sort -rn',
        'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn',
        'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn >> codes.txt',
        'cut -d " " -f 9 /var/log/access.log | tee codes.txt',
      ],
      hint: 'The arrow goes at the very end, on the last stage.',
      explain:
        'A pipeline’s output is ordinary output. Everything you know about `>` still applies.',
    },
    {
      id: 'shorten-while-debugging',
      prompt:
        'A pipeline gives nothing. Take off its last stage and keep only the first two lines: run `grep " 404 " /var/log/access.log` with `head -n 2` after it.',
      answer: 'grep " 404 " /var/log/access.log | head -n 2',
      accept: [
        '^grep " 404 " /var/log/access\\.log \\| head -n 2$',
        '^grep " 404 " /var/log/access\\.log \\| head -2$',
      ],
      reject: [
        'grep " 404 " /var/log/access.log | tail -n 2',
        'grep " 404 " /var/log/access.log',
        'head -n 2 /var/log/access.log',
        'grep " 404 " /var/log/access.log | wc -l',
      ],
      hint: 'Shorten the pipeline, and keep the output small while you look.',
      explain:
        'Working backwards from the end is how you find the stage that is wrong. `head` keeps the screen usable while you do it.',
    },
  ],
  lab: {
    brief:
      'Break a pipeline, find the stage at fault, then finish by keeping an answer worth keeping.',
    objectives: [
      {
        id: 'ch8-l6-broken',
        text: 'Run a tally on field 20 of the `404` lines, and get blanks instead of an answer',
        check: ({ line, output }) => line.includes('-f 20') && outputContains(output, '29'),
      },
      {
        id: 'ch8-l6-shorten',
        text: 'Take the `cut` off and show the first two matching lines, to see the `grep` was fine',
        check: ({ line, output }) =>
          commandMatches(line, /^grep " 404 " \/var\/log\/access\.log \| head -n 2$/) &&
          outputContains(output, '/admin'),
      },
      {
        id: 'ch8-l6-fixed',
        text: 'Fix the field number to 7 and tally the pages properly',
        check: ({ line, output }) => line.includes('-f 7') && outputContains(output, '/wp-admin'),
      },
      {
        id: 'ch8-l6-quiet',
        text: 'Search the whole machine for `shadow` with the refusals thrown away',
        check: ({ line, output, errorOutput }) =>
          line.includes('/dev/null') &&
          outputContains(output, '/etc/shadow') &&
          !errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch8-l6-save',
        text: 'Save a ranked tally of the result codes into `codes.txt`',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/codes.txt', '163 200') &&
          fileContains(shell, '/home/ash/codes.txt', '8 500'),
      },
      {
        id: 'ch8-l6-tee',
        text: 'Read `codes.txt` back and check the answer really is in there',
        check: ({ output }) =>
          outputContains(output, '163 200') && outputContains(output, '29 404'),
      },
    ],
    solution: [
      'grep " 404 " /var/log/access.log | cut -d " " -f 20 | sort | uniq -c',
      'grep " 404 " /var/log/access.log | head -n 2',
      'grep " 404 " /var/log/access.log | cut -d " " -f 7 | sort | uniq -c | sort -rn',
      'find / -name shadow 2> /dev/null',
      'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn > codes.txt',
      'cat codes.txt',
    ],
  },
  quiz: [
    {
      id: 'ch8-l6-find-the-stage',
      question: 'A four-stage pipeline returns nothing. What do you do first?',
      options: [
        'Run it again with different spelling',
        'Take the last stage off and run it again, then keep removing until output appears',
        'Add `2> /dev/null` to hide any errors',
        'Check that the file exists',
      ],
      answer: 1,
      explain: 'The first stage that gives you something recognisable is the one before the fault.',
    },
    {
      id: 'ch8-l6-blank-lines',
      question: 'A pipeline ends with a count of blank lines. What is most likely wrong?',
      options: [
        'The file is empty',
        'The `sort` was left out',
        'The `cut` names a field number the lines do not have',
        'The pattern matched nothing',
      ],
      answer: 2,
      explain:
        '`cut` returns an empty field rather than an error, so the count is real and the values are not.',
    },
    {
      id: 'ch8-l6-devnull-direction',
      question:
        'What is the difference between `find / -name x 2> /dev/null` and `find / -name x > /dev/null`?',
      options: [
        'The first throws away the errors; the second throws away the results',
        'Nothing — both silence the command',
        'The first is faster',
        'The second is the correct way to hide refusals',
      ],
      answer: 0,
      explain:
        'Getting them the wrong way round leaves you with only the complaints, which is rarely what anybody wants.',
    },
    {
      id: 'ch8-l6-tee-purpose',
      question: 'Why use `tee` instead of `>`?',
      options: [
        'It writes faster on large files',
        'It appends rather than overwriting',
        'It works on the middle of a pipeline as well as the end',
        'It saves the text and passes it on, so you see it and keep it',
      ],
      answer: 3,
      explain:
        'It also lets you capture the middle of a pipeline, before the later stages trim it down.',
    },
  ],
  recap: {
    points: [
      'Take stages off the end until output appears — the fault is in the stage you just removed.',
      'Blank results usually mean a `cut` field that does not exist; counts of `1` mean a missing `sort`.',
      '`2> /dev/null` throws error messages away, and throws their warnings away too.',
      '`>` on the end of a pipeline saves the last stage’s output.',
      '`tee` saves the text and passes it on, so you can see it and keep it.',
    ],
    homework:
      'On your own machine, write a pipeline that names a field which does not exist. Then debug it by shortening from the end until you find the stage at fault.',
  },
});
