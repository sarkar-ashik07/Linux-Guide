import { defineLesson } from '../../../authoring';
import { commandMatches, isFileAt, outputContains } from '../../../checks';

/**
 * The lesson that turns `find` from a name lookup into a question you can ask
 * about a machine.
 *
 * `-type` is the everyday half. `-perm` is the half that only works because of
 * Chapter 4: a learner who can read `rwx` can now ask "what on this machine is
 * runnable" and get an answer, which is the first time searching feels like
 * more than remembering where you put something.
 *
 * Conditions combine with an implied "and". Saying that plainly matters, or a
 * learner reads two conditions as two searches.
 */
export default defineLesson({
  slug: 'narrowing-a-search',
  title: 'Narrowing a search',
  summary:
    'Ask for files but not directories, or for anything runnable, and combine conditions so a search answers a real question.',
  minutes: 9,
  objectives: [
    'Keep only files, or only directories',
    'Search by permission rather than by name',
    'Combine conditions in one search',
    'Turn a question about a machine into a search',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'So far every search has been about a name. But you often know something else about what you want, and not the name at all.',
    },
    { type: 'heading', text: 'Files or directories' },
    {
      type: 'paragraph',
      text: 'A plain `find` reports both. `-type` keeps one kind.',
    },
    {
      type: 'table',
      headers: ['You write', 'You get'],
      rows: [
        ['`-type f`', 'Files only'],
        ['`-type d`', 'Directories only'],
        ['`-type l`', 'Links only — the `l` you met in a long listing'],
      ],
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ mkdir -p archive/2026',
        'ash@linux-box:~/practice$ echo notes > archive/2026/report.txt',
        'ash@linux-box:~/practice$ find . -type d',
        '.',
        './archive',
        './archive/2026',
        'ash@linux-box:~/practice$ find . -type f',
        './archive/2026/report.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The letters are the same ones from the front of an `ls -l` line, which Chapter 4 taught you to read. `d` for a directory, `l` for a link, and a file is `f` here where the listing shows a dash.',
    },
    { type: 'heading', text: 'Two conditions at once' },
    {
      type: 'paragraph',
      text: 'Conditions can be written one after another, and a result has to satisfy **all** of them. There is no word for "and" because it is assumed.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find . -type f -name "*.txt"',
        './archive/2026/report.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A file, and ending in `.txt`. A directory called `notes.txt` would be left out, which is exactly what you asked for.',
    },
    {
      type: 'note',
      text: 'This is the shape to reach for when a search returns too much. Add another condition rather than reading through the results.',
    },
    { type: 'heading', text: 'Searching by permission' },
    {
      type: 'paragraph',
      text: 'Chapter 4 taught you to read the nine letters. `-perm` lets you search for them, and it takes the number form rather than the letters.',
    },
    {
      type: 'paragraph',
      text: 'You have seen that number already: `755` is the `rwxr-xr-x` on a script you can run, and `644` is the `rw-r--r--` on an ordinary file.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls -l ~/lab',
        'total 16',
        '-rwxr-xr-x  1 ash       ash           59 Aug 14 05:14 backup.sh',
        '-rw-r--r--  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'lrwxrwxrwx  1 ash       ash           30 Aug 14 05:14 readme -> /home/ash/notes/shell-notes.md',
        '-rw-r--r--  1 ash       ash          180 Aug 14 05:14 servers.csv',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Two of those four are the same kind of file with different permissions. Ask which one can be run.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find /home/ash/lab -type f -perm 755',
        '/home/ash/lab/backup.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'One answer, and you never opened a file to get it. Chapter 6 told you that a script showing no `x` refuses to run — this is how you find every such file at once.',
    },
    {
      type: 'note',
      text: '`-type f` is doing real work here. Without it the directory itself comes back too, because a directory you can enter and list is also `755`.',
    },
    { type: 'heading', text: 'A search as a question' },
    {
      type: 'paragraph',
      text: 'Put those together and a search stops being about lost files. It becomes a way of asking something about a machine you have just met.',
    },
    {
      type: 'table',
      headers: ['The question', 'The search'],
      rows: [
        ['What can be run in here?', '`find . -type f -perm 755`'],
        ['What directories did I build?', '`find . -type d`'],
        ['Which settings files mention hosts?', '`find /etc -type f -name "host*"`'],
        ['What is actually in this tree?', '`find . -type f`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The last one is worth keeping. On an unfamiliar directory it gives you every file and none of the structure, which is usually what you wanted to know first.',
    },
  ],
  commands: [
    { command: 'find <where> -type f', description: 'Files only' },
    { command: 'find <where> -type d', description: 'Directories only' },
    {
      command: 'find <where> -perm <mode>',
      description: 'Anything with exactly those permissions',
    },
    {
      command: 'find <where> -type f -name "<pattern>"',
      description: 'Both conditions at once',
    },
  ],
  drills: [
    {
      id: 'only-directories',
      prompt: 'List the directories below where you are standing, and nothing else.',
      answer: 'find . -type d',
      accept: ['^find \\. -type d$'],
      reject: ['find . -type f', 'find .', 'ls -d', 'find . -d'],
      hint: 'One letter, and it is the same one that starts a directory’s line in `ls -l`.',
      explain: 'Useful on an unfamiliar tree: the shape first, then the contents.',
    },
    {
      id: 'files-matching-pattern',
      prompt: 'Find files — not directories — ending in `.txt`, below where you are standing.',
      answer: 'find . -type f -name "*.txt"',
      accept: ['^find \\. -type f -name "\\*\\.txt"$', '^find \\. -name "\\*\\.txt" -type f$'],
      reject: [
        'find . -name "*.txt"',
        'find . -type d -name "*.txt"',
        'find . -type f *.txt',
        'find . -type f -name *.txt',
      ],
      hint: 'Two conditions, one after the other. Both have to be true.',
      explain: 'There is no word for "and" — writing them next to each other is what means it.',
    },
    {
      id: 'find-runnable',
      prompt: 'Find every file in `/home/ash/lab` that can be run, by its permissions.',
      answer: 'find /home/ash/lab -type f -perm 755',
      accept: ['^find /home/ash/lab -type f -perm 755$', '^find ~/lab -type f -perm 755$'],
      reject: [
        'find /home/ash/lab -perm 755',
        'find /home/ash/lab -type f',
        'ls -l /home/ash/lab',
        'find /home/ash/lab -perm x',
      ],
      hint: 'The number form of `rwxr-xr-x`, and remember to ask for files only.',
      explain: 'Without `-type f` the directory comes back too, because it is `755` as well.',
    },
  ],
  lab: {
    brief:
      'Ask three questions about this machine that have nothing to do with remembering a file name.',
    objectives: [
      {
        id: 'ch7-l3-build',
        text: 'In `~/practice`, make `archive/2026` and put `report.txt` inside it',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/archive/2026/report.txt'),
      },
      {
        id: 'ch7-l3-directories',
        text: 'List only the directories below where you are standing',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -type d$/) &&
          outputContains(output, './archive/2026') &&
          !outputContains(output, 'report.txt'),
      },
      {
        id: 'ch7-l3-files-only',
        text: 'Now list only the files, and see the one you made',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -type f$/) &&
          outputContains(output, './archive/2026/report.txt'),
      },
      {
        id: 'ch7-l3-both-conditions',
        text: 'Ask for files ending in `.txt`, using two conditions in one search',
        check: ({ line, output }) =>
          line.includes('-type f') &&
          line.includes('-name') &&
          outputContains(output, 'report.txt'),
      },
      {
        id: 'ch7-l3-runnable',
        text: 'Find the one file in `~/lab` that can be run, by its permissions',
        check: ({ output }) =>
          outputContains(output, 'backup.sh') && !outputContains(output, 'deploy.sh'),
      },
    ],
    solution: [
      'mkdir -p practice/archive/2026',
      'cd practice',
      'echo notes > archive/2026/report.txt',
      'find . -type d',
      'find . -type f',
      'find . -type f -name "*.txt"',
      'find /home/ash/lab -type f -perm 755',
    ],
  },
  quiz: [
    {
      id: 'ch7-l3-implied-and',
      question: 'What does `find . -type f -name "*.log"` return?',
      options: [
        'Everything that is a file, and separately everything ending in `.log`',
        'Only things that are both a file and ending in `.log`',
        'Files, unless they end in `.log`',
        'An error, because two conditions need a word between them',
      ],
      answer: 1,
      explain:
        'Conditions written next to each other must all be true. There is no word for "and" because it is assumed.',
    },
    {
      id: 'ch7-l3-why-type-f',
      question: 'Why does `-perm 755` usually need `-type f` beside it?',
      options: [
        'Because `-perm` does not work on files without it',
        'Because permissions are only stored on files',
        'Because directories you can enter and list are `755` as well, so they come back too',
        'Because `-perm` is otherwise ignored',
      ],
      answer: 2,
      explain:
        'A directory needs `x` to be entered at all, so `755` is the ordinary case for one. Asking for files removes them.',
    },
    {
      id: 'ch7-l3-what-can-run',
      question:
        'You have just been given access to an unfamiliar machine. What does `-perm 755` help you ask?',
      options: [
        'Which files have been changed recently',
        'Which files are the largest',
        'Which files somebody has marked as runnable',
        'Which files belong to you',
      ],
      answer: 2,
      explain:
        'You are reading Chapter 4’s nine letters as a question instead of an answer. It is the first search that is about the machine rather than about your memory.',
    },
  ],
  recap: {
    points: [
      '`-type f`, `-type d` and `-type l` keep one kind of thing.',
      'The letters are the same ones that begin a line in `ls -l`.',
      '`-perm` searches the permissions, in the number form: `755` is `rwxr-xr-x`.',
      'Conditions written next to each other must **all** be true.',
      'When a search returns too much, add a condition rather than reading the results.',
    ],
    homework:
      'On your own machine, run `find . -type d` in a project directory to see its shape without the files. Then run `find . -type f -perm 755` and check that everything it names is something you would expect to be runnable.',
  },
});
