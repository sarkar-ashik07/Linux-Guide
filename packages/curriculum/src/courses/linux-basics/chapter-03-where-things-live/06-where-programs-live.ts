import { defineLesson } from '../../../authoring';
import { commandMatches, outputContains } from '../../../checks';

/**
 * Closing the loop: the commands they have been typing are files.
 *
 * `which` answers a question a beginner has not thought to ask, and the answer
 * reframes everything before it — `ls` was never magic, it was a file in a
 * directory all along. `type` is included only to explain why `cd` has no file,
 * which would otherwise look like `which` is broken.
 */
export default defineLesson({
  slug: 'where-programs-live',
  title: 'Where programs live',
  summary:
    'Every command you type is a file somewhere on the disk. Find out where, and why one of them has no file at all.',
  minutes: 7,
  objectives: [
    'Find the file behind any command',
    'Say which directories hold installed programs',
    'Explain why `cd` has no file of its own',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You have typed `ls` a hundred times. It is a file, sitting in a directory, like everything else.',
    },
    {
      type: 'paragraph',
      text: '`which` tells you where.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ which ls',
        '/usr/bin/ls',
        'ash@linux-box:~$ which cat',
        '/usr/bin/cat',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Both are ordinary files in `/usr/bin`. Nothing about them is special except that they are marked as runnable.',
    },
    { type: 'heading', text: 'The program directories' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ ls /usr/bin',
        'apropos  chown  echo    grep      ls     nl       rmdir  sudo   tree   whatis',
        'apt      clear  env     groups    lsuid  passwd   sed    tail   true   which',
        'awk      cp     false   head      man    ping     sleep  tar    uname  whoami',
        'bash     cut    file    hostname  mkdir  python3  sort   tee    uniq   xargs',
        'cat      date   find    id        mount  rev      stat   touch  vim',
        'chmod    dpkg   getcap  ln        mv     rm       su     tr     wc',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A real machine has thousands here. This is where installing software puts things.',
    },
    {
      type: 'paragraph',
      text: 'Every command you have run so far is one of these files. Chapter 11 adds one more to the list.',
    },
    {
      type: 'table',
      headers: ['Directory', 'Holds'],
      rows: [
        ['`/usr/bin`', 'Commands for everybody'],
        ['`/usr/sbin`', 'Commands meant for the administrator'],
        ['`/usr/lib`', 'Shared code those commands depend on'],
        ['`/usr/share`', 'Files that are not programs: icons, manuals, translations'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Chapter 1 showed `/bin` at the top of the tree. It is a shortcut into `/usr/bin`, so both paths find the same file.',
    },
    { type: 'heading', text: 'How the shell finds them' },
    {
      type: 'paragraph',
      text: 'You type `ls`, not `/usr/bin/ls`. The shell fills in the rest by searching a list of directories called the **PATH**.',
    },
    {
      type: 'paragraph',
      text: 'It checks each directory in order and runs the first match it finds. That is the whole mechanism.',
    },
    {
      type: 'note',
      text: 'This is why a program you write yourself is run as `./backup.sh`. Your own directory is not on that list, so the shell needs telling where to look.',
    },
    { type: 'heading', text: 'The command with no file' },
    {
      type: 'paragraph',
      text: 'Try `which cd` and you get nothing back. The file does not exist.',
    },
    {
      type: 'paragraph',
      text: '`cd` is built into the shell itself. `type` explains the difference.',
    },
    {
      type: 'terminal',
      lines: ['ash@linux-box:~$ type cd', 'cd is a shell builtin', 'ash@linux-box:~$ '],
    },
    {
      type: 'paragraph',
      text: "There is a reason it has to be. A separate program cannot change your shell's working directory — it would move itself and then exit, leaving you where you started.",
    },
    {
      type: 'paragraph',
      text: 'So the shell handles `cd` on its own. A handful of commands work this way, and `type` is how you tell.',
    },
  ],
  commands: [
    { command: 'which <command>', description: 'Print the file behind a command' },
    {
      command: 'type <command>',
      description: 'Say whether a command is a file or built into the shell',
    },
    { command: 'ls /usr/bin', description: 'List the installed commands' },
  ],
  drills: [
    {
      id: 'locate-grep',
      prompt: 'Find out which file runs when you type `grep`.',
      answer: 'which grep',
      accept: ['^which grep$'],
      reject: ['where grep', 'find grep', 'type grep', 'whereis grep', 'ls grep'],
      hint: 'One word, asking which file it is.',
      explain:
        'Useful when two versions of a program are installed. `which` tells you which one you are actually running.',
    },
    {
      id: 'identify-cd',
      prompt: 'Find out whether `cd` is a file or built into the shell.',
      answer: 'type cd',
      accept: ['^type cd$'],
      reject: ['which cd', 'ls cd', 'cat cd', 'file cd'],
      hint: 'One word, asking what kind of thing it is.',
      explain:
        '`which` searches for files, so it finds nothing for a builtin. `type` answers the question `which` cannot.',
    },
    {
      id: 'list-programs',
      prompt: 'List the commands installed for everybody to use.',
      answer: 'ls /usr/bin',
      accept: ['^ls /usr/bin$'],
      reject: ['ls /bin/usr', 'ls /usr', 'ls /usr/sbin', 'ls bin'],
      hint: 'The listing command, then the directory holding programs for everyone.',
      explain:
        'On a real machine this prints thousands of names. Everything you can type lives in a directory like this one.',
    },
  ],
  lab: {
    brief:
      'Find the files behind the commands you have been using, and the one command that has no file.',
    objectives: [
      {
        id: 'found-a-command-file',
        text: 'Find the file behind any command',
        check: ({ line, output }) =>
          commandMatches(line, /^which \w+$/) && outputContains(output, '/usr/bin/'),
      },
      {
        id: 'identified-a-builtin',
        text: 'Show that `cd` is built into the shell',
        check: ({ output }) => outputContains(output, 'shell builtin'),
      },
      {
        id: 'listed-programs',
        text: 'List the commands in `/usr/bin`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls \/usr\/bin$/) && outputContains(output, 'python3'),
      },
    ],
    solution: ['which ls', 'type cd', 'ls /usr/bin'],
  },
  quiz: [
    {
      id: 'what-is-a-command',
      question: 'What is the command `ls`, on disk?',
      options: [
        'An ordinary file in `/usr/bin` that is marked runnable',
        'Part of the Linux kernel',
        'A setting stored in `/etc`',
        'Something the terminal provides',
      ],
      answer: 0,
      explain:
        'Nothing about it is special. `which ls` prints its path, and you could read it like any other file.',
    },
    {
      id: 'how-shell-finds',
      question: 'You type `grep` rather than `/usr/bin/grep`. How does the shell find it?',
      options: [
        'It searches the whole disk each time',
        'It asks the kernel where the program is',
        'The terminal remembers where commands are',
        'It checks each directory in the PATH and runs the first match',
      ],
      answer: 3,
      explain:
        'The PATH is an ordered list of directories. First match wins, which is why order matters when two versions exist.',
    },
    {
      id: 'why-cd-is-builtin',
      question: 'Why must `cd` be built into the shell rather than being a program?',
      options: [
        'It runs too often for a program to be fast enough',
        'A separate program would change its own directory, then exit',
        'It needs administrator rights',
        'It was written before `/usr/bin` existed',
      ],
      answer: 1,
      explain:
        'Each program gets its own working directory. Only the shell can change the shell’s, so `cd` has to live inside it.',
    },
  ],
  recap: {
    points: [
      'Every command is a file. `which` prints where it is.',
      'Programs live under `/usr/bin`, with `/usr/sbin` for administrator commands.',
      'The shell finds commands by searching the **PATH**, in order.',
      '`cd` is a **shell builtin** and has no file, because only the shell can move the shell.',
      '`type` tells you which kind you are dealing with.',
    ],
    homework:
      'On your own machine, run `which` on three commands you use often and see where they live. Then run `type cd` and `type ls`, and notice that the answers are different kinds of thing.',
  },
});
