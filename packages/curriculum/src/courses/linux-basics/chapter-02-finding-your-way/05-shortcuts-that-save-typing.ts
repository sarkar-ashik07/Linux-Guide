import { defineLesson } from '../../../authoring';
import { commandMatches, cwdIs } from '../../../checks';

/**
 * The four shorthands, gathered in one place.
 *
 * `~` and `cd -` are pure convenience. `.` is not — it looks useless until
 * Chapter 5 needs `./script.sh`, so it is introduced here with that use named,
 * rather than left to appear from nowhere later.
 *
 * `Tab` is the reason this lesson exists where it does. Three chapters of
 * hand-typing `/var/log/auth.log` is three chapters of avoidable typos, so it
 * arrives as soon as the learner has paths worth completing.
 */
export default defineLesson({
  slug: 'shortcuts-that-save-typing',
  title: 'Shortcuts that save typing',
  summary:
    'Shorthands for the places you go constantly, and the Tab key that finishes long names so you never type them in full.',
  minutes: 8,
  objectives: [
    'Use `~` to mean your home directory anywhere in a path',
    'Finish long names with `Tab` instead of typing them',
    'Jump back to the directory you were in before',
    'Explain what `.` means and why it matters later',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You now know enough to reach anywhere on the machine. This lesson makes the common journeys shorter.',
    },
    {
      type: 'table',
      headers: ['Shorthand', 'Means'],
      rows: [
        ['`~`', 'Your home directory'],
        ['`.`', 'The directory you are in'],
        ['`..`', 'The directory one level up'],
        ['`-`', 'The directory you were in before this one'],
      ],
    },
    { type: 'heading', text: 'The tilde' },
    {
      type: 'paragraph',
      text: '`~` is a stand-in for your home directory. The shell replaces it before the command runs.',
    },
    {
      type: 'paragraph',
      text: 'For a user called `ash`, typing `~/notes` is exactly the same as typing `/home/ash/notes`.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:/etc$ cd ~/notes',
        'ash@linux-box:~/notes$ pwd',
        '/home/ash/notes',
        'ash@linux-box:~/notes$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'This is why the prompt shows `~`. It is the short way of writing where you are, whenever you are inside your own directory.',
    },
    {
      type: 'note',
      text: '`~` works in the middle of a path, not only on its own. `ls ~/lab` lists your lab directory from anywhere on the machine.',
    },
    { type: 'heading', text: 'Back where you came from' },
    {
      type: 'paragraph',
      text: '`cd -` returns you to the directory you were in before the last `cd`. Run it twice and you are back where you started.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd /var/log',
        'ash@linux-box:/var/log$ cd -',
        '/home/ash',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'It prints the directory it moved you to. That is the one case where `cd` says anything at all.',
    },
    {
      type: 'paragraph',
      text: 'It is built for hopping between two places — a config file in one directory and a log in another — without retyping either path.',
    },
    { type: 'heading', text: 'The key that does most of the typing' },
    {
      type: 'paragraph',
      text: 'Everything above saves you characters. **Tab** saves you whole words, and it is the habit that separates a fluent user from a slow one.',
    },
    {
      type: 'paragraph',
      text: 'Type the first few letters of a name and press `Tab`. The shell finishes it for you.',
    },
    {
      type: 'terminal',
      caption: 'Typing `cd no` and pressing Tab',
      lines: ['ash@linux-box:~$ cd no', 'ash@linux-box:~$ cd notes/'],
    },
    {
      type: 'paragraph',
      text: 'It works on command names as well as paths, and it never guesses. If what you typed is enough to identify one thing, `Tab` completes it.',
    },
    {
      type: 'paragraph',
      text: 'If several things match, `Tab` fills in as far as they agree and then stops.',
    },
    {
      type: 'terminal',
      caption: 'Typing `cat /etc/ho` and pressing Tab once',
      lines: ['ash@linux-box:~$ cat /etc/ho', 'ash@linux-box:~$ cat /etc/host'],
    },
    {
      type: 'paragraph',
      text: 'Two files in `/etc` begin with `ho`, and they agree as far as `host`. The shell will not guess which one you meant, so it stops there.',
    },
    {
      type: 'paragraph',
      text: 'Press `Tab` a second time and it shows you both.',
    },
    {
      type: 'terminal',
      caption: 'Pressing Tab again',
      lines: [
        'ash@linux-box:~$ cat /etc/host',
        'hostname  hosts',
        'ash@linux-box:~$ cat /etc/host',
      ],
    },
    {
      type: 'paragraph',
      text: 'Now you know what is there. Type one more letter — an `s` or an `n` — and `Tab` can finish the job.',
    },
    {
      type: 'note',
      text: 'Use `Tab` constantly, not occasionally. It removes typos, it proves the file exists before you press Enter, and it shows you what is there without running `ls`.',
    },
    {
      type: 'warning',
      text: 'A name with a space in it breaks in half unless you quote it. `cd my notes` looks for two things; `cd "my notes"` looks for one. `Tab` handles the quoting for you, which is another reason to use it.',
    },
    { type: 'heading', text: 'The single dot' },
    {
      type: 'paragraph',
      text: '`.` means the directory you are already in. `cd .` therefore does nothing at all, which makes it look pointless.',
    },
    {
      type: 'paragraph',
      text: 'It earns its place elsewhere. Copying a file needs somewhere to put it, and `.` is how you say "right here".',
    },
    {
      type: 'paragraph',
      text: 'It also matters when running a program you wrote. Typing `./backup.sh` means "the `backup.sh` in this directory, not one somewhere else on the system". You will use that in a later chapter.',
    },
  ],
  commands: [
    { command: 'Tab', description: 'Finish the name you have started typing' },
    { command: 'cd ~', description: 'Go to your home directory' },
    { command: 'cd ~/<name>', description: 'Go somewhere inside your home directory' },
    { command: 'cd -', description: 'Go back to the directory you were in before' },
    { command: '.', description: 'The directory you are in right now' },
  ],
  drills: [
    {
      id: 'tilde-into-notes',
      prompt: 'Move into the `notes` directory inside your home, using the home shortcut.',
      answer: 'cd ~/notes',
      accept: ['^cd ~/notes$'],
      reject: ['cd notes', 'cd /home/ash/notes', 'cd ~', 'cd ../notes'],
      hint: 'The shortcut for home, then a slash, then the directory name.',
      explain:
        '`~/notes` works from anywhere on the machine, and it is shorter than the absolute path. Best of both.',
    },
    {
      id: 'list-with-tilde',
      prompt: 'List what is inside the `lab` directory in your home, without moving there.',
      answer: 'ls ~/lab',
      accept: ['^ls ~/lab$'],
      reject: ['ls lab', 'cd ~/lab', 'ls /home/ash/lab', 'ls ~'],
      hint: 'The listing command, then the home shortcut and the directory.',
      explain: 'The `~` shorthand works in any command that takes a path, not only in `cd`.',
    },
    {
      id: 'jump-back',
      prompt: 'Return to whichever directory you were in before this one.',
      answer: 'cd -',
      accept: ['^cd -$'],
      reject: ['cd ..', 'cd', 'cd ~', 'back', 'cd --'],
      hint: 'A single dash after the command.',
      explain:
        'Handy when you are working in two places at once. Two presses of the up arrow would also do it, but this is one keystroke.',
    },
  ],
  lab: {
    brief:
      'Practise the shorthands. Each one replaces a longer path you already know how to type, so compare them as you go.',
    objectives: [
      {
        id: 'tilde-jump',
        text: 'Use `~` to move somewhere inside your home directory',
        // Form matters here: the point is using `~`, not merely arriving.
        check: ({ shell, line }) =>
          line.includes('~') && (cwdIs(shell, '/home/ash/notes') || cwdIs(shell, '/home/ash/lab')),
      },
      {
        id: 'went-far-away',
        text: 'Move to `/var/log`',
        check: ({ shell }) => cwdIs(shell, '/var/log'),
      },
      {
        id: 'jumped-back',
        text: 'Use the shortcut that returns you to the previous directory',
        check: ({ line }) => commandMatches(line, /^cd -$/),
      },
      {
        // Any directory inside home, because that is what the goal says. It
        // used to accept `ls ~/lab` alone, so `ls ~/notes` failed silently.
        id: 'listed-with-tilde',
        text: 'List a directory inside your home using `~`',
        check: ({ line, output }) =>
          commandMatches(line, /^ls ~\/\S+$/) && output.trim().length > 0,
      },
    ],
    solution: ['cd ~/notes', 'cd /var/log', 'cd -', 'ls ~/lab'],
  },
  quiz: [
    {
      id: 'tilde-expands',
      question: 'For a user called `ash`, what does `~/lab` mean?',
      options: [
        'A directory called `~` containing `lab`',
        'The `lab` directory nearest to where you are standing',
        '`/home/ash/lab`',
        'It only works if you are already in `/home/ash`',
      ],
      answer: 2,
      explain:
        'The shell replaces `~` with your home directory before the command runs, so it means the same thing from anywhere.',
    },
    {
      id: 'cd-dash',
      question: 'What does `cd -` do?',
      options: [
        'Returns you to the directory you were in before',
        'Moves up one level',
        'Goes to your home directory',
        'Undoes the last command you ran',
      ],
      answer: 0,
      explain:
        'It swaps between your current and previous directory. Running it twice puts you back where you began.',
    },
    {
      id: 'tab-behaviour',
      question:
        'You type `cat ba` in a directory holding `backup.sh`, and press `Tab`. What happens?',
      options: [
        'The shell completes it to `cat backup.sh`',
        'The shell runs `cat` on every file starting with `ba`',
        'Nothing, because `Tab` only works on command names',
        'The shell asks you which file you meant',
      ],
      answer: 0,
      explain:
        'One match means one answer, so the shell fills it in. Several matches would complete as far as they agree and then stop.',
    },
    {
      id: 'single-dot-use',
      question: 'Why is `.` useful, given that `cd .` does nothing?',
      options: [
        'It hides a file from `ls`',
        'It is the only way to reach the root of the tree',
        'It is required at the start of every absolute path',
        'It is how you say "right here" to commands that need a destination',
      ],
      answer: 3,
      explain:
        'Copying a file needs a target, and `.` supplies one. It is also how you run a program in the current directory, as `./name`.',
    },
  ],
  recap: {
    points: [
      '**`Tab`** finishes names for you. Use it constantly, not occasionally.',
      'Press `Tab` twice to see every match when more than one name fits.',
      '`~` means your home directory, and works anywhere in a path.',
      '`cd -` returns you to the directory you were in before.',
      '`.` means the directory you are in, and `..` means the one above.',
      'A name containing a space needs quotes, which `Tab` adds for you.',
    ],
    homework:
      'On your own machine, type `cd /et` and press `Tab`. Then try `cd /` and press `Tab` twice to see everything at the top. Spend a day forcing yourself to use `Tab` for every path.',
  },
});
