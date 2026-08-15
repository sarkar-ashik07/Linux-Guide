import { commandMatches, outputContains } from '../../../checks';
import type { ChapterTestInput } from '../../../types';

/**
 * The gate at the end of Chapter 1.
 *
 * Every item must be answered correctly to pass, so the questions stay within
 * what the chapter actually taught — a 100% bar and a trick question together
 * would just be a wall.
 *
 * None of these are copied from the lessons. Each asks a taught idea from a
 * different angle: the drills asked for `whoami` by name, so the test shows a
 * prompt and asks what it says. Repeating the lesson questions would measure
 * memory of this app rather than knowledge of Linux.
 */
const test: ChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'kernel-vs-distro',
      question: 'Why can you not install the Linux kernel on its own and use it?',
      options: [
        'It is not free unless you buy a licence',
        'It only runs on servers, not on laptops',
        'It is only the core of the system, with none of the programs that make it usable',
        'It has to be compiled by hand every time',
      ],
      answer: 2,
      explain:
        'A distribution adds the desktop, browser, editor and software installer around the kernel. Ubuntu and Fedora are two such distributions.',
    },
    {
      kind: 'quiz',
      id: 'window-or-program',
      question: 'You type a command and press Enter. Which part actually works out what you meant?',
      options: ['The terminal', 'The kernel', 'The keyboard driver', 'The shell'],
      answer: 3,
      explain:
        'The terminal only draws text and collects keystrokes. The shell, usually `bash`, reads the command and runs it.',
    },
    {
      kind: 'quiz',
      id: 'read-this-prompt',
      question: 'You sit down at a machine showing `root@web-01:~#`. What is true?',
      options: [
        'You are a normal user called root, with no special powers',
        'You are on a machine called root, logged in as web-01',
        'The machine is still starting up',
        'You are root on a machine called web-01, and commands will not ask you to confirm',
      ],
      answer: 3,
      explain:
        'The user is before the `@` and the machine after it. The `#` at the end is the warning: this is root.',
    },
    {
      kind: 'quiz',
      id: 'tilde-expands-to',
      question: 'Your prompt shows `~` and `pwd` prints `/home/ash`. What does that tell you?',
      options: [
        'The prompt is wrong and should be fixed',
        '`~` is shorthand for your home directory, which is `/home/ash`',
        '`pwd` shows a different folder from the one you are in',
        '`~` means the folder is empty',
      ],
      answer: 1,
      explain: 'The prompt shows the short form. `pwd` shows the same place written out in full.',
    },
    {
      kind: 'quiz',
      id: 'find-the-option',
      question: 'In the command `ls -l Documents`, what is `Documents`?',
      options: [
        'An option',
        'A second command',
        'The target the command acts on',
        'The name of the shell',
      ],
      answer: 2,
      explain:
        'Name first, then options starting with a dash, then targets. `ls` is the name, `-l` the option, `Documents` the target.',
    },
    {
      kind: 'quiz',
      id: 'stuck-in-manual',
      question:
        'A manual page fills the screen. You press `Ctrl` + `C` and nothing happens. What should you press?',
      options: ['`Ctrl` + `D`', '`q`', '`Ctrl` + `C` again, harder', '`Enter`'],
      answer: 1,
      explain:
        '`q` quits a full-screen viewer. `Ctrl` + `D` would close your shell entirely, which is not what you want.',
    },
    {
      kind: 'quiz',
      id: 'case-sensitivity',
      question: 'Why does `PWD` fail when `pwd` works?',
      options: [
        'Capital commands need root',
        'Only three-letter commands can be capitalised',
        'The shell is set to lowercase mode',
        'Linux treats capital letters as different letters, so the name does not match',
      ],
      answer: 3,
      explain:
        'Case matters everywhere in Linux, in command names and in file names. This catches everyone at least once.',
    },
    {
      kind: 'command',
      id: 'test-whoami',
      prompt:
        'You have connected to a machine and you are not sure which account you are using. Find out.',
      answer: 'whoami',
      accept: ['^whoami$'],
      reject: ['who', 'id', 'hostname', 'echo $USER'],
      explain: '`whoami` prints the user you are acting as right now.',
    },
    {
      kind: 'command',
      id: 'test-pwd',
      prompt: 'You have lost track of which folder you are in. Print the full path.',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls', 'cd', 'whoami', 'dir'],
      explain: '`pwd` prints the working directory as a full path, starting from `/`.',
    },
    {
      kind: 'command',
      id: 'test-ls-long',
      prompt:
        'List the current folder so that each item appears on its own line with extra detail beside it.',
      answer: 'ls -l',
      accept: ['^ls -l$'],
      reject: ['ls', 'ls -a', 'll', 'ls --long', 'list -l'],
      explain: 'The `-l` option switches `ls` to its long form, one item per line.',
    },
    {
      kind: 'command',
      id: 'test-history',
      prompt:
        'You ran a long command an hour ago and want to see it again. Show everything you have run.',
      answer: 'history',
      accept: ['^history$'],
      reject: ['ls', 'last', 'log', 'clear', 'up'],
      explain:
        '`history` lists your past commands with a number beside each. It survives logging out and back in.',
    },
    {
      kind: 'command',
      id: 'test-read-file',
      prompt:
        'A colleague says the answer you need is written in `report.txt`, here in this directory. Put it on the screen.',
      answer: 'cat report.txt',
      accept: ['^cat report\\.txt$', '^cat \\./report\\.txt$'],
      reject: ['cat', 'ls report.txt', 'ls -l report.txt', 'cat report', 'echo report.txt'],
      explain:
        '`cat` prints a file exactly as it is stored. It needs a target, because there is no default file for it to guess at.',
    },
    {
      kind: 'command',
      id: 'test-echo',
      prompt: 'Print the words `it works` on the screen.',
      answer: 'echo it works',
      accept: ['^echo it works$', "^echo 'it works'$", '^echo "it works"$'],
      reject: ['echo', 'print it works', 'it works', 'echo itworks'],
      explain:
        '`echo` prints whatever follows it. Quotes are optional here, and become necessary once the text contains special characters.',
    },
  ],
  lab: {
    brief:
      'Four things to find out about this machine. No hints, and nothing here tells you which command to use.',
    objectives: [
      {
        id: 'test-identify-self',
        text: 'Find out which user you are acting as',
        check: ({ line, output }) =>
          commandMatches(line, /^whoami$/) && outputContains(output, 'ash'),
      },
      {
        id: 'test-locate-self',
        text: 'Print the full path of the directory you are in',
        check: ({ output }) => outputContains(output, '/home/ash'),
      },
      {
        id: 'test-list-long',
        text: 'List this directory in long form',
        check: ({ line }) => commandMatches(line, /^ls -l$/),
      },
      {
        id: 'test-read-the-only-file',
        text: 'Read the one thing here that is a file rather than a directory',
        check: ({ output }) => outputContains(output, 'Everything is a file'),
      },
    ],
    solution: ['whoami', 'pwd', 'ls -l', 'cat report.txt'],
  },
};

export default test;
