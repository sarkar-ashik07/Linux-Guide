import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains, isFileAt, outputContains } from '../../../checks';

/**
 * The promise Chapter 6 made, kept.
 *
 * "Moved a file somewhere odd — yes, it still exists, and Chapter 7 finds it"
 * is a row in that chapter's recovery table. So this lesson opens on exactly
 * that situation rather than on the command.
 *
 * The important idea is not the syntax. It is that `find` *walks*, where `ls`
 * looks — a learner who thinks of it as a cleverer `ls` will point it at the
 * wrong place forever.
 */
export default defineLesson({
  slug: 'finding-a-file',
  title: 'Finding a file',
  summary:
    'Search a whole tree for a file by name, and understand why searching is a different act from listing.',
  minutes: 9,
  objectives: [
    'Search a directory and everything below it by name',
    'Say how `find` differs from `ls`',
    'Choose where a search should start',
    'Read what a search says when it finds nothing',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Last chapter you learned to move files, and you learned that a move to the wrong place is not a loss. The file still exists. You just do not know where.',
    },
    {
      type: 'paragraph',
      text: 'This is the chapter that finds it.',
    },
    { type: 'heading', text: 'Looking is not searching' },
    {
      type: 'paragraph',
      text: '`ls` shows you one directory. If the file is one level down, `ls` will not mention it, and you would have to `cd` into every directory in turn.',
    },
    {
      type: 'paragraph',
      text: '`find` does that walking for you. Point it at a directory and it goes into every directory below it, however deep.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ mkdir -p archive/2026',
        'ash@linux-box:~/practice$ echo notes > archive/2026/report.txt',
        'ash@linux-box:~/practice$ ls',
        'archive',
        'ash@linux-box:~/practice$ find .',
        '.',
        './archive',
        './archive/2026',
        './archive/2026/report.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: '`ls` said there was one thing here. `find` found four, because it counted the directory you are standing in and everything underneath.',
    },
    {
      type: 'note',
      text: 'The `.` you pointed it at is the directory you are in, from Chapter 2. Every result starts with `./` for the same reason: they are paths relative to where you began.',
    },
    { type: 'heading', text: 'Searching by name' },
    {
      type: 'paragraph',
      text: 'A whole tree is rarely what you want. `-name` keeps only the results whose name matches.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find . -name report.txt',
        './archive/2026/report.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'There it is, two directories down, without you opening either of them. That is the whole point of the command.',
    },
    {
      type: 'note',
      text: 'Read the shape: `find` **where** `-name` **what**. The place comes first and the conditions come after it. That order matters, and the next lesson shows what happens when it is broken.',
    },
    { type: 'heading', text: 'Where to start' },
    {
      type: 'paragraph',
      text: 'The first argument decides how much of the machine gets searched. That is a real choice, not a formality.',
    },
    {
      type: 'table',
      headers: ['You write', 'It searches'],
      rows: [
        ['`find .`', 'Here, and everything below here'],
        ['`find ~`', 'Your home directory and everything in it'],
        ['`find /etc`', 'The settings directory only'],
        ['`find /`', 'The entire machine'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Start narrow. If you know the file is somewhere in your home, say so. Searching the whole machine takes longer and buries your answer among results you did not want.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find /etc -name hostname',
        '/etc/hostname',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You gave it a path beginning with `/`, so the answer came back the same way. Relative in, relative out.',
    },
    { type: 'heading', text: 'Places you may not look' },
    {
      type: 'paragraph',
      text: 'Chapter 3 showed you that `/root` refuses to open. `find` is refused there too, and it tells you so rather than pretending.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find /root',
        '/root',
        "find: '/root': Permission denied",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It named the directory, then said it could not go inside. Searching a large part of the machine as an ordinary user produces several of these, mixed in with the results.',
    },
    {
      type: 'note',
      text: 'Those lines are not failures of your search. They are `find` being honest about the parts it could not reach, and they mean your results may be incomplete.',
    },
    { type: 'heading', text: 'When it finds nothing' },
    {
      type: 'paragraph',
      text: 'A search that matches nothing prints nothing. There is no message, because nothing went wrong.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~/practice$ find . -name missing.txt', 'ash@linux-box:~/practice$ '],
    },
    {
      type: 'paragraph',
      text: 'Silence here means "not in the place you searched, under the name you gave". It does not mean the file is not on the machine. The last lesson of this chapter is about telling those two apart.',
    },
    {
      type: 'paragraph',
      text: 'A start that does not exist is different, and that one does get a message.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ find /nowhere',
        "find: '/nowhere': No such file or directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
  ],
  commands: [
    { command: 'find <where>', description: 'List everything below a directory' },
    { command: 'find <where> -name <name>', description: 'Keep only results with that name' },
    { command: 'find .', description: 'Search from where you are standing' },
    { command: 'find ~', description: 'Search your whole home directory' },
  ],
  drills: [
    {
      id: 'find-everything-here',
      prompt: 'List everything below the directory you are standing in, however deep.',
      answer: 'find .',
      accept: ['^find \\.$'],
      reject: ['ls', 'ls -a', 'find', 'ls -R', 'find /'],
      hint: 'The command, then the one character that means "here".',
      explain:
        '`ls` shows one directory. `find` walks down into every directory it meets and reports what it passes.',
    },
    {
      id: 'find-by-name-here',
      prompt: 'Find a file called `report.txt` somewhere below where you are standing.',
      answer: 'find . -name report.txt',
      accept: ['^find \\. -name report\\.txt$'],
      reject: ['find report.txt', 'find . report.txt', 'find -name report.txt .', 'ls report.txt'],
      hint: 'Where first, then what you are looking for.',
      explain:
        'The place always comes before the condition. `find report.txt` would treat your file name as a directory to search.',
    },
    {
      id: 'find-in-home',
      prompt:
        'You know a file called `notes.md` is somewhere in your home directory, but not where. Find it.',
      answer: 'find ~ -name notes.md',
      accept: ['^find ~ -name notes\\.md$', '^find /home/ash -name notes\\.md$'],
      reject: [
        'find . -name notes.md',
        'find ~ notes.md',
        'find / -name notes.md',
        'ls ~/notes.md',
      ],
      hint: 'The shortcut for your home directory, from Chapter 2.',
      explain:
        'Starting at `~` searches everything you own without wandering into the rest of the machine.',
    },
    {
      id: 'find-in-etc',
      prompt: 'Search only the settings directory for a file called `hostname`.',
      answer: 'find /etc -name hostname',
      accept: ['^find /etc -name hostname$'],
      reject: ['find / -name hostname', 'find etc -name hostname', 'find /etc hostname', 'ls /etc'],
      hint: 'Name the directory you want searched, and nothing wider.',
      explain:
        'Narrowing the start is the cheapest thing you can do. The answer arrives sooner and with less around it.',
    },
  ],
  lab: {
    brief:
      'Bury a file, then find it again without opening the directories on the way. Everything happens inside `practice`.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch7-l1-bury',
        text: 'In `~/practice`, make `archive/2026` and put a file called `report.txt` inside it',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/archive/2026/report.txt'),
      },
      {
        id: 'ch7-l1-walk',
        text: 'List everything below where you are standing, and see all four entries',
        check: ({ line, output }) =>
          commandMatches(line, /^find \.$/) && outputContains(output, './archive/2026/report.txt'),
      },
      {
        id: 'ch7-l1-by-name',
        text: 'Now find only `report.txt`, without listing the rest',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -name report\.txt$/) &&
          outputContains(output, './archive/2026/report.txt') &&
          !outputContains(output, './archive\n'),
      },
      {
        id: 'ch7-l1-narrow-start',
        text: 'Find the file called `hostname`, searching the settings directory and nothing wider',
        check: ({ line, output }) =>
          commandMatches(line, /^find \/etc -name hostname$/) &&
          outputContains(output, '/etc/hostname'),
      },
      {
        id: 'ch7-l1-refused',
        text: 'Point a search at `/root`, and read what it says about the part it could not reach',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Permission denied'),
      },
      {
        id: 'ch7-l1-nothing',
        text: 'Search here for a file called `missing.txt`, and see a search that finds nothing',
        check: ({ line, output }) =>
          commandMatches(line, /^find \. -name missing\.txt$/) && output.trim() === '',
      },
    ],
    solution: [
      'mkdir -p practice/archive/2026',
      'cd practice',
      'echo notes > archive/2026/report.txt',
      'find .',
      'find . -name report.txt',
      'find /etc -name hostname',
      'find /root',
      'find . -name missing.txt',
    ],
  },
  quiz: [
    {
      id: 'ch7-l1-find-vs-ls',
      question: '`ls` shows one file and `find .` shows nine. Why?',
      options: [
        '`find` also counts files that have been deleted',
        '`ls` hides files it thinks are unimportant',
        '`find` walks down into every directory below you, and `ls` shows only this one',
        '`find` shows the same files once for each directory',
      ],
      answer: 2,
      explain:
        'Listing and searching are different acts. That is why `find` needs to be told where to start.',
    },
    {
      id: 'ch7-l1-order',
      question: 'Why does `find` want the directory before `-name`?',
      options: [
        'It reads the place first, then the conditions to apply while walking it',
        'The order does not matter and either works',
        'Because `-name` has to be the last thing on the line',
        'So that the file name can contain spaces',
      ],
      answer: 0,
      explain:
        'The place is what it walks; the conditions are what it keeps. Getting them the wrong way round searches a directory that is really a file name.',
    },
    {
      id: 'ch7-l1-silence',
      question: 'A search prints nothing at all. What have you learned?',
      options: [
        'The file does not exist anywhere on the machine',
        'Nothing matched that name in the place you searched',
        'The command failed and should be run again',
        'You do not have permission to search there',
      ],
      answer: 1,
      explain:
        'Silence covers the place you looked and the name you gave. Either could be wrong, which the last lesson of this chapter is about.',
    },
    {
      id: 'ch7-l1-denied-lines',
      question: 'A search across `/` prints several "Permission denied" lines. What do they mean?',
      options: [
        'The whole search failed and its results cannot be trusted',
        'You must run the search as the administrator',
        'Those directories are empty',
        'Those parts could not be searched, so your results may be incomplete',
      ],
      answer: 3,
      explain:
        'The rest of the search worked. `find` is telling you the boundaries of what it could actually see.',
    },
  ],
  recap: {
    points: [
      '`find <where>` walks a directory and everything below it.',
      '`-name` keeps only the results whose name matches.',
      'The place always comes before the conditions.',
      'Start as narrow as you can: `.` or `~` before `/`.',
      'No output means nothing matched. "Permission denied" means part of the tree was closed to you.',
    ],
    homework:
      'On your own machine, run `find ~ -name "*.pdf"` and see how many you have forgotten about. Then run the same search from `/` and notice both how much longer it takes and how many refusals it prints.',
  },
});
