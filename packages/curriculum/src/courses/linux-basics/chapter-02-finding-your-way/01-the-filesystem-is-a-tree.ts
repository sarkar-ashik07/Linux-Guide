import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * The shape of the whole system, before any navigation.
 *
 * A beginner coming from Windows is carrying a wrong model: drives with
 * letters, each its own island. Replacing that model first makes every path in
 * the rest of the course readable. Nothing is memorised here — the tour of what
 * each folder holds is Chapter 3's job.
 */
export default defineLesson({
  slug: 'the-filesystem-is-a-tree',
  title: 'The filesystem is a tree',
  summary:
    'Everything on Linux lives in one tree that starts at a single slash. Learn the shape of it before you start moving around.',
  minutes: 6,
  objectives: [
    'Explain what the `/` at the start of a path means',
    'Say why Linux has no drive letters',
    'List what is at the top of the tree',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'On Windows, storage is split into drives. `C:` is one place, `D:` is another, and a USB stick becomes a third. They are separate islands.',
    },
    {
      type: 'paragraph',
      text: 'Linux does not work that way. There is **one** tree, and everything is somewhere inside it. There are no drive letters at all.',
    },
    { type: 'heading', text: 'The root of the tree' },
    {
      type: 'paragraph',
      text: 'The top of the tree is written as a single `/`. It is called the **root directory**.',
    },
    {
      type: 'paragraph',
      text: 'A **directory** is the same thing as a folder. Both words mean a container that holds files and other directories. This course says directory, because that is the word the commands use.',
    },
    {
      type: 'note',
      text: 'Root is a confusing word, because it means two different things. Here it means the top of the tree. It is also the name of the administrator account. Which one is meant is always clear from context.',
    },
    { type: 'heading', text: 'Everything hangs off it' },
    {
      type: 'paragraph',
      text: 'Under `/` sit around twenty directories. Every file on the machine is inside one of them, however deep.',
    },
    {
      type: 'terminal',
      caption: 'The top of the tree',
      lines: [
        'ash@linux-box:~$ ls /',
        'bin   dev  home  media  opt   root  sbin  sys  usr',
        'boot  etc  lib   mnt    proc  run   srv   tmp  var',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Do not try to learn what those mean yet. The next chapter walks through them. For now, notice only that there is one list, and it starts at `/`.',
    },
    { type: 'heading', text: 'Reading a path' },
    {
      type: 'paragraph',
      text: 'A **path** is the address of a file or directory. Slashes separate the steps.',
    },
    {
      type: 'terminal',
      caption: 'One path, read left to right',
      lines: [
        '/home/ash/notes/todo.txt',
        '│    │   │     └── the file',
        '│    │   └──────── a directory inside ash',
        '│    └──────────── a directory inside home',
        '└───────────────── start at the root of the tree',
      ],
    },
    {
      type: 'paragraph',
      text: 'So that path says: start at the top, go into `home`, then into `ash`, then into `notes`, and the file is called `todo.txt`.',
    },
    {
      type: 'warning',
      text: 'The first `/` and the separating `/` look identical but mean different things. A leading slash means "start at the top". The rest are only separators.',
    },
    { type: 'heading', text: 'Where a USB stick goes' },
    {
      type: 'paragraph',
      text: 'Plugging in a USB stick does not create a new drive letter. Its contents appear at a path inside the same tree, usually under `/media`. This is called **mounting**.',
    },
    {
      type: 'paragraph',
      text: 'That is why there is only ever one tree. New storage is attached into it, not kept beside it.',
    },
  ],
  commands: [
    { command: 'ls', description: 'List what is inside a directory' },
    { command: 'ls /', description: 'List what is at the top of the tree' },
  ],
  drills: [
    {
      id: 'list-root',
      prompt: 'List what is at the very top of the tree.',
      answer: 'ls /',
      accept: ['^ls /$'],
      reject: ['ls', 'ls ~', 'ls root', 'ls /root', 'cd /'],
      hint: 'The listing command, then the shortest possible path.',
      explain:
        'A single `/` is the whole address of the root directory. Every other path on the machine starts from it.',
    },
    {
      id: 'list-home-dir',
      prompt: 'List what is inside the `/home` directory.',
      answer: 'ls /home',
      accept: ['^ls /home$'],
      reject: ['ls', 'ls home', 'ls ~', 'ls /home/ash', 'cd /home'],
      hint: 'Same command, but give it the full path starting from the top.',
      explain:
        '`/home` holds one directory per user. On a machine with three people, you would see three names here.',
    },
  ],
  lab: {
    brief:
      'Use the terminal beside this lesson to look at the tree from the top. You are only reading, so nothing can change.',
    objectives: [
      {
        id: 'saw-the-root',
        text: 'List the top of the tree',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/$/) && outputContains(output, 'etc'),
      },
      {
        id: 'saw-home',
        text: 'List what is inside `/home`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/home$/) && outputContains(output, 'ash'),
      },
      {
        id: 'went-deeper',
        text: 'List what is inside `/home/ash`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/home\/ash$/) && outputContains(output, 'notes'),
      },
    ],
    solution: ['ls /', 'ls /home', 'ls /home/ash'],
  },
  quiz: [
    {
      id: 'what-is-root',
      question: 'What does the `/` at the very start of a path mean?',
      options: [
        'Start at the top of the tree',
        'This path is a directory rather than a file',
        'The path belongs to the administrator',
        'The file is on a different drive',
      ],
      answer: 0,
      explain:
        'A leading slash means the path is measured from the root of the tree, so it means the same thing wherever you type it.',
    },
    {
      id: 'no-drive-letters',
      question: 'Where does a USB stick appear on Linux?',
      options: [
        'As a new drive letter, usually `E:`',
        'In a second tree of its own',
        'At a path inside the same tree, usually under `/media`',
        'It cannot be used until it is formatted',
      ],
      answer: 2,
      explain:
        'Attaching storage into the existing tree is called mounting. It is why Linux never needs drive letters.',
    },
    {
      id: 'read-a-path',
      question: 'In the path `/home/ash/notes/todo.txt`, what is `notes`?',
      options: [
        'The name of the file',
        'The user who owns the file',
        'The machine the file is on',
        'A directory that contains `todo.txt`',
      ],
      answer: 3,
      explain:
        'Everything between the slashes is a directory. Only the last part is the file itself.',
    },
  ],
  recap: {
    points: [
      'Linux has **one tree**, and no drive letters.',
      'The top of the tree is a single `/`, called the **root directory**.',
      'A **directory** is the same thing as a folder.',
      'A **path** is an address. Slashes separate the steps along it.',
      'A leading `/` means "start at the top". The other slashes are separators.',
    ],
    homework:
      'On your own machine, run `ls /` and count how many directories are at the top. Then run `ls /home` and check that your own user name is in the list.',
  },
});
