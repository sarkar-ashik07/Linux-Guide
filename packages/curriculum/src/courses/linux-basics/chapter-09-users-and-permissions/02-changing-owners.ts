import { defineLesson } from '../../../authoring';
import { errorContains, outputContains } from '../../../checks';

/**
 * `chown` is short, and the interesting part is why it needs root.
 *
 * "You cannot give a file away" is the sort of rule that sounds arbitrary
 * until you see the attack it prevents, so the lesson shows the attack.
 */
export default defineLesson({
  slug: 'changing-owners',
  title: 'Changing owners',
  summary:
    'Change who a file belongs to and which group it is in, and find out why only root may do it.',
  minutes: 9,
  objectives: [
    'Change a file’s owner and group',
    'Say why this needs the administrator',
    'Change only the group',
    'Recognise the error when you may not',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 3 taught you that every file has an owner and a group. Last lesson changed what those two may do. This one changes who they are.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ cd practice',
        'ash@linux-box:~/practice$ cp ~/lab/deploy.sh .',
        'ash@linux-box:~/practice$ chmod 755 deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwxr-xr-x  1 ash       ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ chown root deploy.sh',
        "chown: changing ownership of 'deploy.sh': Operation not permitted",
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'You own the file. You may change its permissions freely. You may not give it to somebody else.',
    },
    { type: 'heading', text: 'Why that rule exists' },
    {
      type: 'paragraph',
      text: 'It looks like an odd restriction. It stops a specific trick.',
    },
    {
      type: 'paragraph',
      text: 'Suppose disk space were limited per person, as it is on shared machines. If you could give a file away, you could dump a huge file and hand it to somebody else to be charged for.',
    },
    {
      type: 'paragraph',
      text: 'There is a worse version. The fifth lesson covers files that run **as their owner**. Write a program, give it to root, and you would have made yourself an administrator.',
    },
    {
      type: 'note',
      text: 'So giving a file away is an administrator’s act, always. Taking one is too. Only root can move ownership in either direction.',
    },
    { type: 'heading', text: 'Doing it with sudo' },
    {
      type: 'paragraph',
      text: 'The next lesson covers `sudo` properly. For now, treat it as "do this one command as the administrator".',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ sudo chown root deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwxr-xr-x  1 root      ash           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The first name changed and the second did not. Owner and group are two separate things.',
    },
    { type: 'heading', text: 'Both at once' },
    {
      type: 'paragraph',
      text: 'A colon sets the group as well. The part before it is the owner, and the part after it is the group.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~/practice$ sudo chown ash:adm deploy.sh',
        'ash@linux-box:~/practice$ ls -l deploy.sh',
        '-rwxr-xr-x  1 ash       adm           50 Aug 14 05:14 deploy.sh',
        'ash@linux-box:~/practice$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'The file is yours again, and it now belongs to the `adm` group. That is one of the three `groups` said you were in, back in Chapter 3.',
    },
    {
      type: 'note',
      text: 'That is a real pattern: a file owned by one person but shared with a group that several people belong to. The nine letters then decide what each of them may do.',
    },
    { type: 'heading', text: 'What this is for' },
    {
      type: 'paragraph',
      text: 'You will use `chown` rarely, and always for the same reason: a file has ended up belonging to the wrong account.',
    },
    {
      type: 'table',
      headers: ['Situation', 'What you do'],
      rows: [
        ['A file made with `sudo` belongs to root', '`sudo chown ash file`'],
        ['A web server cannot read its own files', '`sudo chown www-data:www-data file`'],
        ['A shared directory needs a shared group', '`sudo chown :adm file`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The first row is the one that will happen to you. Make a file with `sudo` and it belongs to root, not to you — and then you cannot change it without `sudo` again.',
    },
  ],
  commands: [
    { command: 'chown <user> <file>', description: 'Change who owns a file — needs `sudo`' },
    { command: 'chown <user>:<group> <file>', description: 'Change owner and group at once' },
    { command: 'chown :<group> <file>', description: 'Change only the group, leaving the owner' },
    { command: 'sudo <command>', description: 'Run one command as the administrator' },
  ],
  drills: [
    {
      id: 'give-to-root',
      prompt: 'Make `deploy.sh` belong to `root`. You will need administrator rights.',
      answer: 'sudo chown root deploy.sh',
      accept: ['^sudo chown root deploy\\.sh$'],
      reject: [
        'chown root deploy.sh',
        'sudo chmod root deploy.sh',
        'sudo chown deploy.sh root',
        'su chown root deploy.sh',
      ],
      hint: 'The command, with the word that runs one command as the administrator in front of it.',
      explain:
        'Without it you get "Operation not permitted", because giving a file away is an administrator’s act.',
    },
    {
      id: 'owner-and-group',
      prompt: 'Make `deploy.sh` belong to `ash` and to the group `adm`, in one command.',
      answer: 'sudo chown ash:adm deploy.sh',
      accept: ['^sudo chown ash:adm deploy\\.sh$'],
      reject: [
        'sudo chown ash deploy.sh',
        'sudo chown adm:ash deploy.sh',
        'sudo chgrp adm deploy.sh',
        'sudo chown ash adm deploy.sh',
      ],
      hint: 'Owner, a colon, then group. No spaces.',
      explain:
        'The order matters and never changes: the owner is always the part before the colon.',
    },
    {
      id: 'group-only',
      prompt: 'Change only the group of `report.txt` to `adm`, leaving the owner alone.',
      answer: 'sudo chown :adm report.txt',
      accept: ['^sudo chown :adm report\\.txt$'],
      reject: [
        'sudo chown adm report.txt',
        'sudo chown adm: report.txt',
        'sudo chmod :adm report.txt',
        'chown :adm report.txt',
      ],
      hint: 'Leave the part before the colon empty.',
      explain: 'Nothing before the colon means "do not touch the owner".',
    },
  ],
  lab: {
    brief: 'Hand a file over and take it back. Every change here needs the administrator.',
    solutionMayFail: true,
    objectives: [
      {
        id: 'ch9-l2-refused',
        text: 'In `~/practice`, try to give `deploy.sh` to root without administrator rights',
        check: ({ errorOutput }) => errorContains(errorOutput, 'Operation not permitted'),
      },
      {
        id: 'ch9-l2-give-away',
        text: 'Now do it properly, so the file belongs to root',
        check: ({ line }) => line.startsWith('sudo chown'),
      },
      {
        id: 'ch9-l2-see-it',
        text: 'Show the file and see root in the owner column',
        check: ({ output }) =>
          outputContains(output, 'root') && outputContains(output, 'deploy.sh'),
      },
      {
        id: 'ch9-l2-take-back',
        text: 'Take it back, setting the owner to `ash` and the group to `adm` in one command',
        check: ({ line }) => line.includes('ash:adm'),
      },
      {
        id: 'ch9-l2-confirm',
        text: 'Show it again, and see both columns changed',
        check: ({ output }) => outputContains(output, 'ash') && outputContains(output, 'adm'),
      },
    ],
    solution: [
      'mkdir -p practice',
      'cd practice',
      'cp ~/lab/deploy.sh .',
      'chown root deploy.sh',
      'sudo chown root deploy.sh',
      'ls -l deploy.sh',
      'sudo chown ash:adm deploy.sh',
      'ls -l deploy.sh',
    ],
  },
  quiz: [
    {
      id: 'ch9-l2-why-root',
      question: 'Why may you not give away a file that you own?',
      options: [
        'Because the file might be in use',
        'Because handing a program to root would make its owner an administrator',
        'Because ownership is fixed when a file is created',
        'Because only the group may be changed by an owner',
      ],
      answer: 1,
      explain:
        'A file that runs as its owner is the reason. The fifth lesson of this chapter shows one.',
    },
    {
      id: 'ch9-l2-colon-order',
      question: 'In `chown ash:adm file`, which is the group?',
      options: ['`ash`', '`adm`', 'Both are set as owners', 'Neither — the colon sets neither'],
      answer: 1,
      explain: 'Owner first, then a colon, then the group. The order never changes.',
    },
    {
      id: 'ch9-l2-sudo-side-effect',
      question: 'You make a file with `sudo` and then cannot edit it as yourself. Why?',
      options: [
        'The file was made read-only',
        'Files made with `sudo` are locked until the machine restarts',
        'It belongs to root, so your own permissions are the "everyone else" ones',
        'It was written into a directory you do not own',
      ],
      answer: 2,
      explain: '`sudo chown ash file` fixes it. This is the commonest reason anybody uses `chown`.',
    },
    {
      id: 'ch9-l2-group-only',
      question: 'What does `sudo chown :adm report.txt` do?',
      options: [
        'Sets the owner to `adm` and clears the group',
        'Sets the group to `adm` and leaves the owner alone',
        'Removes the file from every group',
        'Nothing, because a name is missing',
      ],
      answer: 1,
      explain: 'An empty part before the colon means "leave that one as it is".',
    },
  ],
  recap: {
    points: [
      '`chown` changes who a file belongs to, and needs the administrator.',
      'That rule exists because handing a program to root would hand over the machine.',
      '`chown user:group` sets both; `chown :group` sets only the group.',
      'A file made with `sudo` belongs to root, which is why you then cannot edit it.',
      'Owner and group are separate, and the nine letters decide what each may do.',
    ],
    homework:
      'On your own machine, run `sudo touch /tmp/owned.txt` and then try to write into it as yourself. Fix it with `sudo chown`, using your own account name.',
  },
});
