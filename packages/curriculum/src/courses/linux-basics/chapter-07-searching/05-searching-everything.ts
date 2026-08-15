import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, outputContains } from '../../../checks';

/**
 * The chapter ends the way Chapters 5 and 6 did — on the failure case rather
 * than on a command.
 *
 * "I searched and found nothing" is where a beginner concludes the file is
 * gone. Four things could be wrong and only one of them is "it is not there",
 * so the lesson is a checklist rather than a tool.
 *
 * `grep -r` comes first because it is the last piece of searching, and because
 * it produces the chapter's best refusal: a recursive search through `/etc`
 * is denied at exactly the two files Chapter 3 taught them they cannot read.
 */
export default defineLesson({
  slug: 'searching-everything',
  title: 'Searching everything, and finding nothing',
  summary:
    'Search inside every file in a tree at once, and work out what to do when a search comes back empty.',
  minutes: 10,
  objectives: [
    'Search inside every file below a directory',
    'Read a result that names the file it came from',
    'Say which of two commands a question needs',
    'Work through a search that found nothing',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You can search a tree for a file, and you can search a file for a line. The last piece is doing both at once.',
    },
    {
      type: 'paragraph',
      text: '`-r` sends `grep` down into every directory below the one you name, opening every file it meets. It is the same `-r` you used with `cp` and `rm`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -r db01 lab',
        'lab/servers.csv:db01,192.168.1.11,db,up',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You did not know which file held it. That is the point. The answer names the file **and** the line, because with a whole tree searched, "which file" is half of what you asked.',
    },
    {
      type: 'note',
      text: 'This is the command to reach for when somebody says "there is a server called db01 configured somewhere". You do not need to know where. You need to know the name.',
    },
    { type: 'heading', text: 'Reading the result' },
    {
      type: 'paragraph',
      text: 'Add `-n` and a result carries everything you need to go and look.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -rn down lab',
        'lab/servers.csv:4:web02,192.168.1.12,web,down',
        'lab/servers.csv:6:db02,192.168.1.14,db,down',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'File, line number, then the line. Two servers are down and you now know exactly where that was written.',
    },
    { type: 'heading', text: 'Places it cannot look' },
    {
      type: 'paragraph',
      text: 'A recursive search meets the same walls `find` did, and reports them the same way.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ grep -r root /etc',
        '/etc/group:root:x:0:',
        '/etc/passwd:root:x:0:0:root:/root:/bin/bash',
        'grep: /etc/shadow: Permission denied',
        'grep: /etc/sudoers: Permission denied',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Those are the two files Chapter 3 refused you, refusing you again for the same reason. `grep` will not read anything `cat` would not.',
    },
    { type: 'heading', text: 'Which command for which question' },
    {
      type: 'paragraph',
      text: 'Three commands now, and the difference is only ever what you are asking.',
    },
    {
      type: 'table',
      headers: ['What you want', 'What you run'],
      rows: [
        ['A file, and you know its name', '`find <where> -name "<pattern>"`'],
        ['A line, and you know the file', '`grep <pattern> <file>`'],
        ['A line, and you do not know the file', '`grep -r <pattern> <where>`'],
        ['To know only how many', '`grep -c`'],
      ],
    },
    { type: 'heading', text: 'When you find nothing' },
    {
      type: 'paragraph',
      text: 'This is the part worth remembering, because it is where people give up on a file that was there the whole time.',
    },
    {
      type: 'paragraph',
      text: 'An empty result does not mean "it does not exist". It means "not here, spelled that way". Four things could be wrong, and only one of them is the file.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        '**You searched the wrong place.** `find .` only covers where you are standing. Try `~`, then `/`.',
        '**The capitals differ.** `-i` for `grep`, or match less of the name for `find`.',
        '**The pattern was eaten by the shell.** If it was `-name` without quotes, you searched for one literal name. Quote it and run it again.',
        '**You could not see everywhere.** If "Permission denied" appeared, part of the tree was never searched at all.',
      ],
    },
    {
      type: 'note',
      text: 'Work down that list before believing an empty result. Three of the four are mistakes in the search, not facts about the machine.',
    },
    { type: 'heading', text: 'Widening, one step at a time' },
    {
      type: 'paragraph',
      text: 'The reliable way to search is to start narrow and give up ground slowly.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ find . -name "servers.csv"',
        'ash@linux-box:~/practice$ find ~ -name "servers.csv"',
        '/home/ash/lab/servers.csv',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The first search was not wrong. It was answered honestly about a place the file was not in. Widening once was enough.',
    },
    {
      type: 'paragraph',
      text: 'And if you still find nothing after all four checks, then you have learned something real: it is not there. That is a useful answer, and now you can trust it.',
    },
  ],
  commands: [
    {
      command: 'grep -r <pattern> <where>',
      description: 'Search inside every file below a directory',
    },
    { command: 'grep -rn <pattern> <where>', description: 'The same, with line numbers' },
    { command: 'grep -ri <pattern> <where>', description: 'The same, ignoring capitals' },
    { command: 'find ~ -name "<pattern>"', description: 'Widen a search that found nothing' },
  ],
  drills: [
    {
      id: 'grep-recursive',
      prompt:
        'Search every file below `lab` for the text `db01`, without knowing which file holds it.',
      answer: 'grep -r db01 lab',
      accept: ['^grep -r db01 lab/?$'],
      reject: [
        'grep db01 lab',
        'find lab -name db01',
        'grep db01 lab/servers.csv',
        'grep -r lab db01',
      ],
      hint: 'The same option that let `cp` and `rm` go down into directories.',
      explain:
        'Without `-r`, `grep` reports that `lab` is a directory and stops. The option is what makes it walk.',
    },
    {
      id: 'grep-recursive-numbered',
      prompt:
        'Search every file below `lab` for `down`, and show which line of which file each is.',
      answer: 'grep -rn down lab',
      accept: ['^grep -rn down lab/?$', '^grep -nr down lab/?$'],
      reject: ['grep -r down lab', 'grep -n down lab', 'grep -rc down lab', 'grep down lab'],
      hint: 'Two options together: one walks the tree, the other numbers the lines.',
      explain: 'File, line number, then the line — everything you need to go and look at it.',
    },
    {
      id: 'widen-the-search',
      prompt:
        'Searching from where you stand found nothing. Widen it to your whole home directory, for a file called `servers.csv`.',
      answer: 'find ~ -name "servers.csv"',
      accept: ['^find ~ -name "servers\\.csv"$', '^find ~ -name servers\\.csv$'],
      reject: [
        'find . -name "servers.csv"',
        'find / -name "servers.csv"',
        'grep -r servers.csv ~',
        'ls ~/servers.csv',
      ],
      hint: 'One step wider, not all the way to the top of the tree.',
      explain:
        'Widening one step at a time keeps the answer readable. `/` should be the last thing you try, not the first.',
    },
  ],
  lab: {
    brief:
      'Find something without being told where it is, then work through a search that comes back empty.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch7-l5-recursive',
        text: 'Search every file below `~/lab` for `db01`, and see which file holds it',
        check: ({ output }) =>
          outputContains(output, 'servers.csv') && outputContains(output, 'db01'),
      },
      {
        id: 'ch7-l5-numbered',
        text: 'Search the same place for `down`, showing the line number of each result',
        // `-rn`, `-nr` and `-r -n` all count. A bare /-n/ would miss `-rn`.
        check: ({ line, output }) =>
          /-\w*r/.test(line) && /-\w*n/.test(line) && outputContains(output, ':4:'),
      },
      {
        id: 'ch7-l5-refused',
        text: 'Search every file in `/etc` for `root`, and read where it was refused',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch7-l5-empty',
        text: 'In `~/practice`, search from here for a file called `servers.csv` and find nothing',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -name ["']?servers\.csv["']?$/) && output.trim() === '',
      },
      {
        id: 'ch7-l5-widen',
        text: 'Widen that search to your whole home directory, and find it',
        check: ({ output }) => outputContains(output, '/home/ash/lab/servers.csv'),
      },
      {
        id: 'ch7-l5-case',
        text: 'Search `~/lab` for `WEB01` in capitals, and make it match anyway',
        check: ({ line, output }) => /-\w*i/.test(line) && outputContains(output, 'web01'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'grep -r db01 lab',
      'grep -rn down lab',
      'grep -r root /etc',
      'cd practice',
      'find . -name "servers.csv"',
      'find ~ -name "servers.csv"',
      'grep -ri WEB01 ~/lab',
    ],
  },
  quiz: [
    {
      id: 'ch7-l5-which-of-three',
      question:
        'Somebody says a machine is configured to talk to a host called `vm-target`, but not where. What do you run?',
      options: [
        '`find / -name vm-target`',
        '`grep -r vm-target /etc`',
        '`ls /etc`',
        '`grep vm-target`',
      ],
      answer: 1,
      explain:
        'It is a piece of text inside a settings file, not a file name. `find` would look for a file called `vm-target`.',
    },
    {
      id: 'ch7-l5-why-labelled',
      question: 'Why does `grep -r` put the file name in front of every line it prints?',
      options: [
        'To keep the output aligned',
        'Because it always does, even for a single file',
        'Because you searched a whole tree, so which file matched is half the answer',
        'To show the search order',
      ],
      answer: 2,
      explain:
        'Plain `grep` on one file leaves it off, because you already knew which file you asked about.',
    },
    {
      id: 'ch7-l5-empty-result',
      question: 'A search comes back with nothing. What is the *least* likely explanation?',
      options: [
        'You searched a directory the file is not under',
        'The capitals differ from what you typed',
        'The file has been permanently destroyed',
        'An unquoted pattern was expanded before the search ran',
      ],
      answer: 2,
      explain:
        'Three of the four are mistakes in the search. Work through them before you believe the fourth.',
    },
    {
      id: 'ch7-l5-denied-matters',
      question:
        'Your recursive search found nothing, but printed two "Permission denied" lines. What does that change?',
      options: [
        'Nothing — the search still covered everything',
        'Part of the tree was never searched, so "nothing" is not yet an answer',
        'The whole search failed and must be run again',
        'The files it could not read were empty',
      ],
      answer: 1,
      explain:
        'An empty result is only trustworthy when the search could see everywhere it was pointed.',
    },
  ],
  recap: {
    points: [
      '`grep -r <pattern> <where>` searches inside every file below a directory.',
      'A recursive result names the file, because "which file" is half of what you asked.',
      '`find` looks for files, `grep` looks inside them, `grep -r` does both.',
      'Nothing found means "not here, spelled that way" — check the place, the capitals, the quotes, and the refusals.',
      'Widen one step at a time. `/` is the last thing to try, not the first.',
    ],
    homework:
      'On your own machine, pick a word you know is in a project and run `grep -rn` for it from the project root. Then run a search you expect to fail and work down the four checks before believing it.',
  },
});
