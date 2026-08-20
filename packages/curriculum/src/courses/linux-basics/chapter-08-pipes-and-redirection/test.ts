import { commandMatches, fileContains, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 8.
 *
 * Nothing here is copied from the lessons. The lessons demonstrated the
 * unsorted `uniq`; the test shows its symptom and asks what happened. The
 * lessons built the investigation forwards; the test gives a broken pipeline
 * and asks which stage is at fault.
 *
 * The terminal stage is a fresh investigation on the same two logs, so a
 * learner who followed lesson 5 by rote cannot repeat it from memory.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'ch8-why-error-survives',
      question:
        'A command is redirected with `> results.txt` and an error message appears on screen anyway. What has happened?',
      options: [
        'The redirection failed and nothing was written',
        'Errors travel on a second stream, and the plain arrow moves only the first',
        'The command printed the error twice',
        'The file could not be created',
      ],
      answer: 1,
      explain:
        'Nothing went wrong. The arrow did its job on the stream it was aimed at, and stderr was never in scope.',
    },
    {
      kind: 'quiz',
      id: 'ch8-collect-complaints',
      question:
        'You want a long search to print its results on screen while every refusal is collected in a file. What do you use?',
      options: ['`&>`', '`2>`', '`>`', '`>>`'],
      answer: 1,
      explain:
        'Stream 2 carries the refusals. Aiming it elsewhere leaves stream 1 exactly where it was.',
    },
    {
      kind: 'quiz',
      id: 'ch8-why-any-two-join',
      question:
        'Neither `sort` nor `cut` was written with the other in mind. Why can they be joined?',
      options: [
        'The shell rewrites both so that they fit',
        'Any two commands from the same package can be joined',
        'Each reads input and writes output, and the shell decides where those come from',
        '`sort` has support for common commands built in',
      ],
      answer: 2,
      explain:
        'That is the whole design. Small commands that know nothing about each other, joined by whoever needs them.',
    },
    {
      kind: 'quiz',
      id: 'ch8-error-in-a-pipeline',
      question: 'A command in the middle of a pipeline prints an error. Where does it go?',
      options: [
        'Onto your screen, past the rest of the pipeline',
        'Into the next stage, as another line to process',
        'Into whatever file the pipeline ends in',
        'It is discarded, because only stdout survives',
      ],
      answer: 0,
      explain:
        'Only stdout flows down a pipe. A problem interrupts you rather than being silently counted as data.',
    },
    {
      kind: 'quiz',
      id: 'ch8-counts-all-one',
      question:
        'A tally comes back with a count of `1` beside every line, and some values appear more than once. What went wrong?',
      options: [
        'The file has no repeated values',
        '`uniq` was written without `-c`',
        'The counts need `sort -n` to display correctly',
        'The input reached `uniq` unsorted, so no repeats were adjacent',
      ],
      answer: 3,
      explain:
        'No error is printed for this. Repeated values each carrying a count of 1 is the tell.',
    },
    {
      kind: 'quiz',
      id: 'ch8-blank-tally',
      question:
        'A pipeline ends with a single count beside nothing at all. What is the likely cause?',
      options: [
        'A `cut` naming a field number the lines do not have',
        'The file is empty',
        'A missing `sort`',
        'The pattern matched no lines',
      ],
      answer: 0,
      explain:
        '`cut` returns an empty field rather than complaining, so the count is real and the values are not.',
    },
    {
      kind: 'quiz',
      id: 'ch8-debug-order',
      question:
        'A five-stage pipeline returns nothing. What is the reliable way to find the fault?',
      options: [
        'Rewrite it from scratch more carefully',
        'Remove stages from the end until output appears',
        'Add `2> /dev/null` so any error is hidden',
        'Run each command separately on the original file',
      ],
      answer: 1,
      explain:
        'The first shortened version that gives you something recognisable sits just before the broken stage.',
    },
    {
      kind: 'quiz',
      id: 'ch8-cut-limits',
      question: 'Why can `cut` not reliably take a field out of `/var/log/auth.log`?',
      options: [
        'The file is too large',
        'Log files are separated by tabs, not spaces',
        'Single-digit days are padded, so an extra space shifts every later field',
        '`cut` cannot read files owned by another user',
      ],
      answer: 2,
      explain:
        '`Aug  9` has two spaces where `Aug 10` has one. `cut` counts separators, so the numbering moves.',
    },
    {
      kind: 'quiz',
      id: 'ch8-two-quotes',
      question:
        'Quotes appear in `find . -name "*.txt"` and in `grep "Failed password" auth.log`. Do they do the same job?',
      options: [
        'Yes — both stop the shell expanding a pattern',
        'No — the first keeps the shell off the pattern, the second holds two words together as one argument',
        'Yes — both make the match ignore capitals',
        'No — only the second is ever required',
      ],
      answer: 1,
      explain: 'Two different jobs that look identical on the line.',
    },
    {
      kind: 'quiz',
      id: 'ch8-devnull-direction',
      question: 'What does `find / -name x > /dev/null` leave you looking at?',
      options: [
        'Nothing at all',
        'The results, with the refusals hidden',
        'The refusals, with the results thrown away',
        'Both, because `/dev/null` only copies',
      ],
      answer: 2,
      explain:
        'The plain arrow moves the results. That is the wrong way round for silencing noise, and it is a common slip.',
    },
    {
      kind: 'quiz',
      id: 'ch8-tee-purpose',
      question: 'What can `tee` do that `>` cannot?',
      options: [
        'Write to a file without emptying it first',
        'Save what passes through it while letting the pipeline carry on',
        'Write to several files at different stages',
        'Save the error stream as well as the results',
      ],
      answer: 1,
      explain:
        'It also lets you capture the middle of a pipeline, before later stages trim it down.',
    },
    {
      kind: 'quiz',
      id: 'ch8-sort-n-reason',
      question: 'Why does a ranking stage use `sort -rn` rather than `sort -r`?',
      options: [
        'Because `-r` alone reverses the file without sorting',
        'Because `uniq` output cannot be sorted without `-n`',
        'Because the counts would otherwise be compared as text, putting `100` before `9`',
        'Because `-n` strips the leading spaces',
      ],
      answer: 2,
      explain: 'Text comparison goes character by character, so `1` beats `9`.',
    },
    {
      kind: 'command',
      id: 'ch8-test-count-with-a-pipe',
      prompt:
        'Count how many lines of `/var/log/access.log` mention `500`, using two commands joined together.',
      answer: 'grep 500 /var/log/access.log | wc -l',
      accept: [
        '^grep 500 /var/log/access\\.log \\| wc -l$',
        '^grep " 500 " /var/log/access\\.log \\| wc -l$',
      ],
      reject: [
        'grep -c 500 /var/log/access.log',
        'wc -l /var/log/access.log',
        'grep 500 /var/log/access.log',
        'cat /var/log/access.log | grep 500',
      ],
      explain: 'Find the lines, then count them. The pipe is the word "then".',
    },
    {
      kind: 'command',
      id: 'ch8-test-cut-a-column',
      prompt: 'Take the third comma-separated column out of `lab/servers.csv`.',
      answer: 'cut -d , -f 3 lab/servers.csv',
      accept: ['^cut -d , -f 3 lab/servers\\.csv$', '^cut -d "," -f 3 lab/servers\\.csv$'],
      reject: [
        'cut -f 3 lab/servers.csv',
        'cut -d : -f 3 lab/servers.csv',
        'cut -d , -f 4 lab/servers.csv',
        'cut -c 3 lab/servers.csv',
      ],
      explain: 'The separator belongs to the file. Read a line of it before choosing.',
    },
    {
      kind: 'command',
      id: 'ch8-test-full-tally',
      prompt:
        'Tally the status column — field 4 — of `lab/servers.csv`, with the most common first.',
      answer: 'cut -d , -f 4 lab/servers.csv | sort | uniq -c | sort -rn',
      accept: [
        '^cut -d , -f 4 lab/servers\\.csv \\| sort \\| uniq -c \\| sort -rn$',
        '^cut -d , -f 4 lab/servers\\.csv \\| sort \\| uniq -c \\| sort -nr$',
      ],
      reject: [
        'cut -d , -f 4 lab/servers.csv | uniq -c | sort -rn',
        'cut -d , -f 4 lab/servers.csv | sort | uniq -c',
        'cut -d , -f 4 lab/servers.csv | sort -rn | uniq -c',
        'cut -d , -f 3 lab/servers.csv | sort | uniq -c | sort -rn',
      ],
      explain:
        'Gather, count, rank. Leaving out the first `sort` gives a count of 1 for everything.',
    },
    {
      kind: 'command',
      id: 'ch8-test-distinct',
      prompt:
        'List which distinct addresses appear in field 1 of `/var/log/access.log`, without counting them.',
      answer: 'cut -d " " -f 1 /var/log/access.log | sort -u',
      accept: ['^cut -d " " -f 1 /var/log/access\\.log \\| sort -u$'],
      reject: [
        'cut -d " " -f 1 /var/log/access.log | sort | uniq -c',
        'cut -d " " -f 1 /var/log/access.log | uniq',
        'cut -d " " -f 1 /var/log/access.log',
        'cut -d " " -f 1 /var/log/access.log | sort -n',
      ],
      explain:
        '"Which ones" and "how many of each" are different questions with different commands.',
    },
    {
      kind: 'command',
      id: 'ch8-test-silence-noise',
      prompt:
        'Search the whole machine for anything named `passwd`, with the refusals thrown away.',
      answer: 'find / -name passwd 2> /dev/null',
      accept: ['^find / -name passwd 2> /dev/null$', '^find / -name "passwd" 2> /dev/null$'],
      reject: [
        'find / -name passwd > /dev/null',
        'find / -name passwd',
        'find / -name passwd &> /dev/null',
        'find / -name passwd 2> null',
      ],
      explain: 'Stream 2 aimed at nowhere. Aiming stream 1 there instead would discard the answer.',
    },
  ],
  lab: {
    brief:
      'A fresh investigation across the two logs on this machine. Nothing below tells you which commands to join — that is the thing being tested.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch8-lab-shape',
        text: 'Look at the first lines of `/var/log/access.log` to work out its shape',
        check: ({ output }) => outputContains(output, 'GET /index.html'),
      },
      {
        id: 'ch8-lab-busiest',
        text: 'Find which address appears most often in the whole log, ranked with the busiest first',
        check: ({ line, output }) =>
          line.includes('uniq -c') &&
          outputContains(output, '43') &&
          outputContains(output, '203.0.113.9'),
      },
      {
        id: 'ch8-lab-server-errors',
        text: 'Count how many requests ended in a `500`',
        check: ({ line, output }) =>
          line.includes('|') && line.includes('500') && outputContains(output, '8'),
      },
      {
        id: 'ch8-lab-which-pages-broke',
        text: 'Of those `500` lines, list which distinct pages were being asked for',
        check: ({ line, output }) =>
          line.includes('500') && line.includes('cut') && outputContains(output, '/index.html'),
      },
      {
        id: 'ch8-lab-save-it',
        text: 'Save a ranked tally of the result codes into `report.txt` in your home directory',
        check: ({ shell }) =>
          fileContains(shell, '/home/ash/report.txt', '163 200') &&
          fileContains(shell, '/home/ash/report.txt', '29 404'),
      },
      {
        id: 'ch8-lab-quiet-search',
        text: 'Search the whole machine for anything named `hosts`, with the refusals thrown away',
        check: ({ line, output }) =>
          line.includes('/dev/null') && outputContains(output, '/etc/hosts'),
      },
      {
        id: 'ch8-lab-cross-reference',
        text: 'Count how many lines of `/var/log/auth.log` mention the address `198.51.100.7`',
        check: ({ line, output }) =>
          commandMatches(line, /^grep 198\.51\.100\.7 \/var\/log\/auth\.log \| wc -l$/) &&
          outputContains(output, '3'),
      },
    ],
    solution: [
      'head -n 3 /var/log/access.log',
      'cut -d " " -f 1 /var/log/access.log | sort | uniq -c | sort -rn',
      'grep " 500 " /var/log/access.log | wc -l',
      'grep " 500 " /var/log/access.log | cut -d " " -f 7 | sort -u',
      'cut -d " " -f 9 /var/log/access.log | sort | uniq -c | sort -rn > report.txt',
      'find / -name hosts 2> /dev/null',
      'grep 198.51.100.7 /var/log/auth.log | wc -l',
    ],
  },
};

export default test;
