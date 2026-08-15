import { commandMatches, cwdIs, outputContains } from '../../../checks';
import type { MilestoneInput } from '../../../types';

/**
 * The gate at the end of the first three chapters.
 *
 * A chapter test asks whether a chapter landed. This asks the harder question:
 * is any of it still there, and can two chapters be used at once? So every item
 * needs more than one chapter to answer — the prompt from Chapter 1 read in a
 * directory from Chapter 3, a relative path from Chapter 2 typed somewhere only
 * Chapter 3 explains.
 *
 * Nothing is recycled from the three chapter tests. At a hundred per cent, a
 * repeated question is a free pass.
 *
 * The terminal stage is one investigation rather than six errands, and it
 * starts in `/usr/share/doc` — a directory nothing has mentioned, which is
 * empty, and which makes "where am I" a real question rather than a ritual.
 * Its last goal names the *second* attacker in the log, so it cannot be
 * answered by remembering the address Chapter 3 talked about.
 */
const milestone: MilestoneInput = {
  title: 'Milestone: your first three chapters',
  intro:
    'This exam covers everything from the first three chapters at once. Most questions need two chapters to answer, not one. It ends in a terminal, on a machine you have not seen before.',
  items: [
    {
      kind: 'quiz',
      id: 'm1-which-message-is-about-the-command',
      question:
        'Three commands fail in three different ways. Which message says the shell did not recognise the command itself, rather than anything about a file?',
      options: [
        '"No such file or directory"',
        '"Permission denied"',
        '"command not found"',
        '"Not a directory"',
      ],
      answer: 2,
      explain:
        'The other three are all about a path. "No such file" means absence, and "Permission denied" means refusal. "Not a directory" means you aimed at a file.',
    },
    {
      kind: 'quiz',
      id: 'm1-read-an-unfamiliar-prompt',
      question:
        'You connect to a machine and the prompt reads `root@web-01:/var/log#`. What is true?',
      options: [
        'You are a user called root, standing in your own home directory',
        'You are on a machine called root, and `web-01` is the directory you are in',
        'You are root, and the `#` means the machine has not finished starting',
        'You are root on `web-01`, standing where the machine writes its logs',
      ],
      answer: 3,
      explain:
        'The user comes before the `@` and the machine after it. `/var/log` is where logs are kept, and `#` means nothing will ask you to confirm.',
    },
    {
      kind: 'quiz',
      id: 'm1-what-the-extra-entries-are',
      question:
        '`ls` in your home directory shows three things. `ls -a` shows eight. What are the extra five?',
      options: [
        'Files belonging to other users on the machine',
        'Settings files, kept out of the way so `ls` stays readable',
        'Files the administrator has hidden from you',
        'Files that have been deleted but not yet removed',
      ],
      answer: 1,
      explain:
        'A name beginning with a dot is hidden. That is the whole rule — it is tidiness, not security, and your own dotfiles are yours to edit.',
    },
    {
      kind: 'quiz',
      id: 'm1-why-dot-slash',
      question:
        'Why must a script you wrote yourself be run as `./backup.sh` rather than `backup.sh`?',
      options: [
        'The shell only looks in the directories on its PATH, and yours is not one of them',
        'The dot is what marks a file as runnable',
        'A script must always be named with a dot in front of it',
        'Without it the shell would run a different copy of the file',
      ],
      answer: 0,
      explain:
        '`.` means the directory you are in, so `./backup.sh` says "this one, here". Without a path the shell searches PATH and finds nothing.',
    },
    {
      kind: 'quiz',
      id: 'm1-relative-from-var-log',
      question: 'You are standing in `/var/log` and you run `cd ../tmp`. Where do you end up?',
      options: [
        '`/tmp`',
        '`/var/log/tmp`',
        '`/var/tmp`',
        'Nowhere — `..` cannot be combined with a name',
      ],
      answer: 2,
      explain:
        '`..` goes up to `/var`, and `tmp` goes down from there. `/var/tmp` and `/tmp` are different directories, and only one of them survives a restart.',
    },
    {
      kind: 'quiz',
      id: 'm1-capitals-in-a-path',
      question: '`cd /etc` works and `cd /Etc` reports "No such file or directory". Why?',
      options: [
        'Absolute paths have to be written in lowercase',
        'Capital letters are different letters, so `/Etc` is a name that does not exist',
        '`/Etc` exists but is reserved for the administrator',
        'The shell accepts capitals only in command names',
      ],
      answer: 1,
      explain:
        'Case matters everywhere in Linux: in command names, in file names and in paths. A machine can hold both `notes` and `Notes`.',
    },
    {
      kind: 'quiz',
      id: 'm1-clear-does-not-erase',
      question:
        'You type a password by mistake where a command should go, then run `clear`. Is the password gone?',
      options: [
        'Yes — `clear` wipes the screen and the record of what you typed',
        'Yes, as soon as you close the terminal window',
        'Only if you were not root at the time',
        'No — `clear` only scrolls the screen, and the line is still in your history',
      ],
      answer: 3,
      explain:
        '`history` still holds it, and so does `.bash_history` in your home directory. Clearing the screen hides nothing from anybody.',
    },
    {
      kind: 'quiz',
      id: 'm1-where-the-evidence-is',
      question:
        'A machine has been refusing connections all morning. Which directory holds what it recorded while that was happening?',
      options: ['`/var/log`', '`/etc`', '`/tmp`', '`/usr/bin`'],
      answer: 0,
      explain:
        '`/etc` holds what somebody configured. `/var` holds what the machine wrote down as it ran, and `/var/log` is the part worth reading first.',
    },
    {
      kind: 'command',
      id: 'm1-name-this-machine',
      prompt:
        'Two machines are open in front of you and both prompts look the same. Read the file that holds this machine’s name.',
      answer: 'cat /etc/hostname',
      accept: ['^cat /etc/hostname$'],
      reject: [
        'hostname',
        'cat /etc/hosts',
        'cat hostname',
        'cat /etc/os-release',
        'echo $HOSTNAME',
      ],
      explain:
        'The `hostname` command prints the same answer. Reading the file shows you where that answer comes from, which is the thing you can check on any machine.',
    },
    {
      kind: 'command',
      id: 'm1-up-two-levels',
      prompt:
        'You are standing in `/home/ash/notes` and you want to reach `/home`. Do it in one command, without typing a path that starts with a slash.',
      answer: 'cd ../..',
      accept: ['^cd \\.\\./\\.\\.$'],
      reject: ['cd /home', 'cd ..', 'cd ~', 'cd', 'cd ../../..'],
      explain:
        'Each `..` is one step up, and the slash joins them. Two steps up from `notes` is `/home`.',
    },
    {
      kind: 'command',
      id: 'm1-what-kind-of-thing',
      prompt: 'Ask what kind of thing `echo` is — a file on the disk, or part of the shell itself.',
      answer: 'type echo',
      accept: ['^type echo$'],
      reject: ['which echo', 'echo', 'ls echo', 'file echo', 'cat echo'],
      explain:
        '`which` searches for files, so it can only answer half the question. `type` answers all of it — and `echo`, like `cd`, turns out to be built in.',
    },
    {
      kind: 'command',
      id: 'm1-everything-in-home',
      prompt:
        'Wherever you happen to be standing, show everything in your home directory, including what `ls` normally keeps out of the way.',
      answer: 'ls -a ~',
      accept: ['^ls -a ~$', '^ls -a ~/$'],
      reject: ['ls -a', 'ls ~', 'ls -a /home', 'ls -A ~', 'ls -a .'],
      explain:
        'The `~` is what makes this work from anywhere. `ls -a` on its own would show whichever directory you happened to be standing in.',
    },
    {
      kind: 'command',
      id: 'm1-back-where-you-were',
      prompt:
        'You were working in your notes directory, then jumped to `/var/log`. Go back to where you were, without typing its path.',
      answer: 'cd -',
      accept: ['^cd -$'],
      reject: ['cd', 'cd ..', 'cd ~/notes', 'cd ~', 'cd --'],
      explain:
        'A single dash means "the directory I was in before this one". It prints where it took you, which is the one time `cd` says anything.',
    },
    {
      kind: 'command',
      id: 'm1-who-has-been-knocking',
      prompt:
        'Somebody has been trying to get into this machine. Print the file that records every login attempt, successful or not.',
      answer: 'cat /var/log/auth.log',
      accept: ['^cat /var/log/auth\\.log$'],
      reject: [
        'cat /var/log/syslog',
        'ls /var/log',
        'cat auth.log',
        'cat /var/log',
        'cat /etc/passwd',
      ],
      explain:
        'It is the first file to open when you suspect somebody has been at the door, and the first one an intruder clears.',
    },
    {
      kind: 'command',
      id: 'm1-find-the-file-behind-a-command',
      prompt:
        'You have been typing `cat` since your first hour. Show the file on the disk that actually runs when you do.',
      answer: 'which cat',
      accept: ['^which cat$'],
      reject: ['type cat', 'cat', 'ls /usr/bin/cat', 'whereis cat', 'find cat'],
      explain:
        '`/usr/bin/cat` is an ordinary file that happens to be marked runnable. Nothing about a command is magic once you can see where it lives.',
    },
  ],
  lab: {
    // Nothing has ever mentioned this directory, and it is empty. Both facts
    // are the point: the first question on a strange machine is where you are.
    cwd: '/usr/share/doc',
    brief:
      'You have been dropped onto an unfamiliar machine, in a directory nobody has mentioned. Work out where you are, then find out what has been happening here. Nothing below tells you which command to use.',
    objectives: [
      {
        id: 'm1-lab-where-am-i',
        text: 'Find out which directory you are standing in',
        check: ({ output }) => outputContains(output, '/usr/share/doc'),
      },
      {
        id: 'm1-lab-who-am-i',
        text: 'Find out which account you are using',
        check: ({ line, output }) =>
          commandMatches(line, /^whoami$/) && outputContains(output, 'ash'),
      },
      {
        id: 'm1-lab-reach-the-settings',
        text: 'Move to the directory holding the settings for the whole machine',
        check: ({ shell }) => cwdIs(shell, '/etc'),
      },
      {
        // The composition: they had to arrive before they can do this, and the
        // path is only short because of where they are standing.
        id: 'm1-lab-name-from-inside',
        text: 'From inside that directory, read this machine’s name without typing a path that starts with a slash',
        check: ({ line, output }) =>
          commandMatches(line, /^cat hostname$/) && outputContains(output, 'linux-box'),
      },
      {
        id: 'm1-lab-read-the-log',
        text: 'Read the record of who has tried to log in to this machine',
        check: ({ output }) => outputContains(output, 'Accepted publickey'),
      },
      {
        // Deliberately the *second* attacker. The one Chapter 3 discussed was
        // 203.0.113.44, so this cannot be answered from memory of the lesson.
        id: 'm1-lab-name-the-attacker',
        text: 'One address failed three times in the small hours of 10 August. Work out which, and `echo` it back',
        check: ({ line }) => commandMatches(line, /^echo .*198\.51\.100\.7/),
      },
    ],
    solution: [
      'pwd',
      'whoami',
      'cd /etc',
      'cat hostname',
      'cat /var/log/auth.log',
      'echo 198.51.100.7',
    ],
  },
};

export default milestone;
