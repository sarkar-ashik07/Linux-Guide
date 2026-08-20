import { defineLesson } from '../../../authoring';
import {
  commandMatches,
  errorContains,
  isFileAt,
  outputContains,
  pathExists,
} from '../../../checks';

/**
 * The one command in the course that cannot be undone.
 *
 * The lesson is built so that the permanence lands before the syntax does. A
 * learner who remembers only one sentence from this chapter should remember
 * that there is no bin to take things out of again.
 *
 * It also settles the permission question rather than deferring it to Chapter
 * 9. Whether you may delete a file is decided by its *directory*, which is why
 * a readable file can refuse to be removed — and Chapter 4 already taught the
 * reading needed to see that in a listing. `ls -d` was added to the emulator
 * for this lesson.
 *
 * `-i` prints its question and the file survives, because there is no keyboard
 * to answer with. That is what real `rm -i` does with nothing to read, so the
 * lab can use it honestly. It writes to stderr, hence `solutionMayFail`.
 */
export default defineLesson({
  slug: 'deleting-for-good',
  title: 'Deleting, and why it is for good',
  summary:
    'Remove files and directories with `rm`, understand why nothing comes back, and find out what actually decides whether you are allowed.',
  minutes: 12,
  objectives: [
    'Delete a file, and a directory with everything inside it',
    'Explain why there is nothing to recover it from',
    'Read what `-r`, `-f` and `-i` each do, and why `-rf` is the dangerous pair',
    'Work out from a listing whether you may delete a file',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'This is the command that cannot be taken back. Read the next three sentences before you read the rest of the lesson.',
    },
    {
      type: 'warning',
      text: 'There is no bin. There is no undo. A file removed at the command line is gone the moment the command returns, and no part of the system kept a copy for you.',
    },
    {
      type: 'paragraph',
      text: 'The bin on a desktop is not part of Linux. It belongs to the desktop program, which moves your file to a hidden directory instead of deleting it. Nothing at the command line does that.',
    },
    {
      type: 'paragraph',
      text: 'This is why Chapter 5 came first. You can now read any command’s manual, and this is the command worth reading one for.',
    },
    { type: 'heading', text: 'Removing a file' },
    {
      type: 'paragraph',
      text: '`rm` removes. The name is short for "remove".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ touch spare.txt',
        'ash@linux-box:~/practice$ ls',
        'spare.txt',
        'ash@linux-box:~/practice$ rm spare.txt',
        'ash@linux-box:~/practice$ ls',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Silence again, and this time the silence is the whole event. Nothing asked, nothing reported, nothing left.',
    },
    { type: 'heading', text: 'It refuses directories' },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ mkdir old',
        'ash@linux-box:~/practice$ touch old/one.txt',
        'ash@linux-box:~/practice$ rm old',
        "rm: cannot remove 'old': Is a directory",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'A file is one thing. A directory may hold a thousand, so `rm` will not take one unless you say plainly that you meant it.',
    },
    {
      type: 'paragraph',
      text: '`-r` says it. It is the same `-r` you used with `cp`, and it means the same thing: go down into everything you find.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rm -r old',
        'ash@linux-box:~/practice$ ls',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The directory went, and so did the file inside it. You were not told how many things it took.',
    },
    {
      type: 'note',
      text: 'You already have a safer tool for this. `rmdir` from Chapter 4 removes a directory only when it is empty. If you believe a directory is empty, `rmdir` is the honest way to find out.',
    },
    { type: 'heading', text: 'The three options, and one bad pair' },
    {
      type: 'paragraph',
      text: '`-i` asks before each thing. This is the option that saves people.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ touch keepme.txt',
        'ash@linux-box:~/practice$ rm -i keepme.txt',
        "rm: remove regular empty file 'keepme.txt'? ",
        'ash@linux-box:~/practice$ ls',
        'keepme.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The file is still there. This terminal runs one command and stops, so there is no way for you to answer the question.',
    },
    {
      type: 'paragraph',
      text: 'A real terminal behaves the same way when it has nothing to read: no answer counts as no. On your own machine you would type `y` and press Enter.',
    },
    {
      type: 'paragraph',
      text: '`-f` is the opposite. It stands for "force", and it means never ask and never complain.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rm nothere.txt',
        "rm: cannot remove 'nothere.txt': No such file or directory",
        'ash@linux-box:~/practice$ rm -f nothere.txt',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Both commands removed nothing. The first told you that you were wrong about something. The second decided you would rather not know.',
    },
    {
      type: 'paragraph',
      text: 'Put the two together and you get `rm -rf`, which walks down into everything and reports none of it. That pair is behind most of the stories you have heard.',
    },
    {
      type: 'note',
      text: '`-f` is for scripts, where a missing file is genuinely not an error worth stopping for. It is a poor habit at a prompt, where an error message is usually the most useful thing on the screen.',
    },
    { type: 'heading', text: 'The one guard that exists' },
    {
      type: 'paragraph',
      text: 'Linux protects exactly one path from `rm -rf`, and only because the mistake was common enough to be worth a special case.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ rm -rf /',
        "rm: it is dangerous to operate recursively on '/'",
        'rm: use --no-preserve-root to override this failsafe',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Read what that message admits. There is an option to turn the guard off, and nothing else on the machine is guarded at all.',
    },
    {
      type: 'paragraph',
      text: '`rm -rf ~` is not protected. Neither is `rm -rf /home`. The failsafe covers one path, not one kind of mistake.',
    },
    { type: 'heading', text: 'What decides whether you are allowed' },
    {
      type: 'paragraph',
      text: 'Here is the thing that surprises people, and you have everything you need to understand it.',
    },
    {
      type: 'paragraph',
      text: 'Deleting a file is not a change to the file. It is a change to the list of names, and that list belongs to the directory above it.',
    },
    {
      type: 'paragraph',
      text: 'So the permission that matters is `w` on the **directory**, not on the file. Take `/etc/hostname`, which anybody may read.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls -l /etc/hostname',
        '-rw-r--r--  1 root      root          10 Aug 14 05:14 /etc/hostname',
        'ash@linux-box:~/practice$ rm /etc/hostname',
        "rm: cannot remove '/etc/hostname': Permission denied",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The file’s own letters said you may read it. To find out why you were refused, look at the directory instead. `ls -d` shows a directory’s own line rather than what is inside it.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ ls -ld /etc',
        'drwxr-xr-x  2 root      root        4096 Aug 14 05:14 /etc',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Owner `root`, group `root`, and you are neither. The last three letters apply to you: `r-x`. You may list `/etc` and enter it. There is no `w`, so you may not change its list of names.',
    },
    {
      type: 'paragraph',
      text: 'Now the same question about your own home directory.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ cd',
        'ash@linux-box:~$ ls -ld .',
        'drwxr-x---  2 ash       ash         4096 Aug 14 05:14 .',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You are the owner, so the first three apply: `rwx`. The `w` is there, and that is why anything in your home can be removed by you.',
    },
    {
      type: 'paragraph',
      text: 'Read the last three as well. They are all dashes, so nobody else may even list your home directory, let alone take something out of it.',
    },
    {
      type: 'note',
      text: 'It follows that you can delete a file you are not allowed to read, as long as you may write its directory. That is not a bug. Deleting never touches the file, only the name.',
    },
  ],
  commands: [
    { command: 'rm <file>', description: 'Remove a file, permanently' },
    { command: 'rm -r <directory>', description: 'Remove a directory and everything inside it' },
    { command: 'rm -i <file>', description: 'Ask before removing each thing' },
    { command: 'rm -f <file>', description: 'Never ask, and say nothing when the file is missing' },
    { command: 'rmdir <directory>', description: 'Remove a directory only if it is empty' },
    { command: 'ls -ld <directory>', description: 'Show a directory’s own line, not its contents' },
  ],
  drills: [
    {
      id: 'remove-a-file',
      prompt: 'Remove the file `spare.txt`.',
      answer: 'rm spare.txt',
      accept: ['^rm spare\\.txt$'],
      reject: ['delete spare.txt', 'rmdir spare.txt', 'rm -r spare.txt', 'rm -f spare.txt'],
      hint: 'Two letters, then the name. Nothing else is needed for a plain file.',
      explain: 'It is gone at once. Nothing kept a copy, and no command brings it back.',
    },
    {
      id: 'remove-a-directory',
      prompt: 'Remove the directory `old` and everything inside it.',
      answer: 'rm -r old',
      accept: ['^rm -r old$', '^rm -R old$'],
      reject: ['rm old', 'rmdir old', 'rm -f old', 'rm -rf old'],
      hint: 'The same option that let `cp` copy a directory.',
      explain:
        'Without `-r` you get "Is a directory", which is `rm` asking you to confirm the size of what you are doing.',
    },
    {
      id: 'remove-asking-first',
      prompt: 'Remove `notes.txt`, but be asked about it first.',
      answer: 'rm -i notes.txt',
      accept: ['^rm -i notes\\.txt$'],
      reject: ['rm notes.txt', 'rm -f notes.txt', 'rm -r notes.txt', 'rmdir notes.txt'],
      hint: 'The same letter `cp` and `mv` use for the same purpose.',
      explain:
        'The question is the point. Read the name in it before answering, because that is the name being removed.',
    },
    {
      id: 'safe-empty-directory',
      prompt:
        'Remove the directory `drafts`, in the way that refuses if anything is still inside it.',
      answer: 'rmdir drafts',
      accept: ['^rmdir drafts$'],
      reject: ['rm -r drafts', 'rm drafts', 'rm -rf drafts', 'rm -ri drafts'],
      hint: 'You met this one in Chapter 4, and it cannot take anything you would miss.',
      explain:
        'When you believe a directory is empty, this is how you check and remove it in one go.',
    },
    {
      id: 'show-directory-line',
      prompt: 'Show the permissions of the directory `/etc` itself, not the files inside it.',
      answer: 'ls -ld /etc',
      accept: ['^ls -ld /etc$', '^ls -dl /etc$'],
      reject: ['ls -l /etc', 'ls /etc', 'ls -a /etc', 'ls -ld /etc/'],
      hint: 'Add one letter to the long listing. It stands for "directory".',
      explain:
        'Without `-d` you get the contents. With it you get the one line that decides what you may delete in there.',
    },
  ],
  lab: {
    brief:
      'Everything here happens inside `practice`, where nothing matters. Build a small mess, take it apart carefully, and find out who decides what you may remove.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch6-l3-build',
        text: 'In `~/practice`, make a directory `old` with a file `one.txt` inside it',
        check: ({ shell }) => isFileAt(shell, '/home/ash/practice/old/one.txt'),
      },
      {
        id: 'ch6-l3-refused',
        text: 'Try to remove `old` without `-r`, and read the refusal',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Is a directory'),
      },
      {
        // Not simply "old is gone" — that is true before they start. The
        // command has to be the one that took it.
        id: 'ch6-l3-recursive',
        text: 'Now remove `old` and the file inside it',
        check: ({ line, shell }) =>
          commandMatches(line, /^rm -[rR] old$/) && !pathExists(shell, '/home/ash/practice/old'),
      },
      {
        id: 'ch6-l3-empty-only',
        text: 'Make an empty directory `drafts`, then remove it with the command that refuses a full one',
        check: ({ line, shell }) =>
          line.trim().startsWith('rmdir') && !pathExists(shell, '/home/ash/practice/drafts'),
      },
      {
        id: 'ch6-l3-asked-first',
        text: 'Make `keepme.txt`, then run the removal that asks first — and see it survive',
        check: ({ errorOutput, shell }) =>
          errorContains(errorOutput, 'remove regular empty file') &&
          isFileAt(shell, '/home/ash/practice/keepme.txt'),
      },
      {
        id: 'ch6-l3-directory-decides',
        text: 'Show the line for `/etc` itself, and find no `w` in the last three letters',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \/etc\/?$/) && outputContains(output, 'drwxr-xr-x'),
      },
      {
        id: 'ch6-l3-your-own',
        text: 'Go home and show the same line for your own home directory, where the `w` is there',
        check: ({ line, output }) =>
          commandMatches(line, /^ls -(ld|dl) \.$/) && outputContains(output, 'drwxr-x---'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'mkdir old',
      'touch old/one.txt',
      'rm old',
      'rm -r old',
      'mkdir drafts',
      'rmdir drafts',
      'touch keepme.txt',
      'rm -i keepme.txt',
      'ls -ld /etc',
      'cd',
      'ls -ld .',
    ],
  },
  quiz: [
    {
      id: 'ch6-l3-no-bin',
      question: 'You remove the wrong file with `rm`. Where is it?',
      options: [
        'In a hidden `.Trash` directory in your home',
        'Nowhere — nothing kept a copy, and no command brings it back',
        'Still on disk until you empty the bin',
        'In `/tmp`, until the machine restarts',
      ],
      answer: 1,
      explain:
        'The bin belongs to a desktop program, not to Linux. At the command line the removal is the whole event.',
    },
    {
      id: 'ch6-l3-force-means',
      question: 'What does `-f` actually change about `rm`?',
      options: [
        'It removes directories as well as files',
        'It removes the file more thoroughly, so it cannot be recovered',
        'It stops the questions and the complaints, including "no such file"',
        'It asks for confirmation once instead of for each file',
      ],
      answer: 2,
      explain:
        'It suppresses the messages, not the risk. That is why it belongs in scripts rather than at a prompt.',
    },
    {
      id: 'ch6-l3-what-decides',
      question:
        'A file shows `-rw-r--r--` and you can read it, but `rm` says "Permission denied". What should you look at?',
      options: [
        'The file’s owner, with `ls -l`',
        'Whether the file is open in another program',
        'The permissions of the directory the file is in',
        'Whether you are in the file’s group',
      ],
      answer: 2,
      explain:
        'Removing a name changes the directory’s list, so `w` on the directory is what decides. `ls -ld` shows it.',
    },
    {
      id: 'ch6-l3-root-guard',
      question: 'What does the refusal of `rm -rf /` tell you about the rest of the machine?',
      options: [
        'Every system directory is protected the same way',
        'Only `/` is guarded, and even that guard has an option to switch off',
        '`rm` always refuses paths outside your home',
        'The guard applies whenever more than a thousand files would go',
      ],
      answer: 1,
      explain:
        'The message names the override itself. `rm -rf ~` and `rm -rf /home` are not protected at all.',
    },
  ],
  recap: {
    points: [
      '`rm` is permanent. There is no bin at the command line and nothing keeps a copy.',
      '`rm -r` takes a directory and everything below it, without saying how much.',
      '`-i` asks before each thing. `-f` stops the asking and the error messages.',
      '`rmdir` is still the safe way to remove a directory you believe is empty.',
      'Whether you may delete a file is decided by `w` on its directory, which `ls -ld` shows.',
    ],
    homework:
      'On your own machine, run `man rm` and find the paragraph about `-f`. Then run `ls -ld /etc` and `ls -ld ~` and compare the two lines letter by letter.',
  },
});
