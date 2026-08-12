import { defineLesson } from '../../../authoring';

/**
 * The first lesson anyone sees.
 *
 * No commands, no drills, no sandbox — on purpose. Someone who has never used
 * Linux needs the words explained before they are asked to do anything, or
 * every later lesson is built on a guess. The lesson ends after four short
 * ideas, because the goal is to finish something in five minutes.
 */
export default defineLesson({
  slug: 'what-is-linux',
  title: 'What Linux is',
  summary:
    'Learn what Linux is, what an operating system does, and what a distribution is, in plain words with no jargon.',
  minutes: 5,
  objectives: [
    'Say what an operating system does',
    'Explain what Linux is and where it is used',
    'Explain what a distribution is and name a few',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every computer needs a program that runs the whole machine. That program is called the **operating system**. It starts your computer, shares the memory between programs, and talks to the screen, keyboard and disk.',
    },
    {
      type: 'paragraph',
      text: 'Windows is an operating system. macOS is another. **Linux** is a third. You have almost certainly used Linux already without knowing it.',
    },
    {
      type: 'list',
      items: [
        'Most websites you visit run on Linux servers.',
        'Every Android phone runs Linux underneath.',
        'Most of the machines that route internet traffic run Linux.',
      ],
    },
    { type: 'heading', text: 'Why people learn it' },
    {
      type: 'paragraph',
      text: 'Linux is free, and anyone can read the code it is built from. That is why companies run it on servers. It is also why you can learn every part of it, which you cannot do with Windows or macOS.',
    },
    { type: 'heading', text: 'What a distribution is' },
    {
      type: 'paragraph',
      text: 'Linux by itself is only the core of the system. That core is called the **kernel**. It is not something you can install and use on its own.',
    },
    {
      type: 'paragraph',
      text: 'So people bundle the kernel together with the other programs you need. They add a desktop, a web browser, a text editor, and a way to install more software. That finished bundle is called a **distribution**, or "distro" for short.',
    },
    {
      type: 'paragraph',
      text: 'There are hundreds of distributions. Ubuntu, Debian, Fedora and Arch are common ones. They all use the same Linux kernel. They differ in which programs they include and how they are set up.',
    },
    { type: 'heading', text: 'Which one should you use?' },
    {
      type: 'paragraph',
      text: 'This course does not pick one for you. Everything taught here is part of Linux itself, so it works the same on Ubuntu, Debian, Fedora, Arch or any other distribution.',
    },
    {
      type: 'note',
      text: 'A few things do differ between distributions, mostly around installing software. When that happens, the lesson will say so and show you both ways.',
    },
    { type: 'heading', text: 'The command line' },
    {
      type: 'paragraph',
      text: 'Most distributions have a desktop you can click, just like Windows. But this course teaches the **command line**: a place where you type instructions instead of clicking.',
    },
    {
      type: 'paragraph',
      text: 'Typing is slower to learn than clicking. It is faster once you know it. More importantly, it works on machines that have no screen at all, which is how most real servers are used.',
    },
  ],
  commands: [],
  drills: [],
  quiz: [
    {
      id: 'what-is-an-os',
      question: 'What does an operating system do?',
      options: [
        'It runs the whole machine and lets programs use the hardware',
        'It is a website you visit to download programs',
        'It is the physical box the computer parts sit in',
        'It is a program for writing documents',
      ],
      answer: 0,
      explain:
        'The operating system starts the computer and manages memory, the disk, the screen and the keyboard for every other program.',
    },
    {
      id: 'what-is-a-distro',
      question: 'What is a Linux distribution?',
      options: [
        'A company that sells Linux',
        'The Linux kernel bundled with the other programs needed to make a usable system',
        'A copy of Linux that has been translated into another language',
        'The place where Linux is stored on your disk',
      ],
      answer: 1,
      explain:
        'The kernel alone is not usable. A distribution adds a desktop, a browser, an editor and a way to install software.',
    },
    {
      id: 'distro-differences',
      question: 'You learn a command on one distribution. Will it work on another?',
      options: [
        'Only if both were released in the same year',
        'No, every distribution has its own commands',
        'Yes, because the command is part of Linux itself, not of the distribution',
        'Only if you are root',
      ],
      answer: 2,
      explain:
        'The commands in this course come from Linux and the shell, so they are the same everywhere. Installing software is the main thing that differs.',
    },
    {
      id: 'why-command-line',
      question: 'Why learn the command line instead of only using the mouse?',
      options: [
        'The mouse does not work on Linux',
        'It uses less electricity',
        'It is the only way to open a web browser',
        'It works on machines with no screen, which is how most servers are used',
      ],
      answer: 3,
      explain:
        'Most distributions have a desktop you can click. But servers usually have no desktop at all, so typing is the only way in.',
    },
  ],
  recap: {
    points: [
      'An **operating system** runs the whole machine.',
      'The **kernel** is the core of Linux. On its own it is not usable.',
      'A **distribution** is the kernel plus the programs that make a complete system.',
      'Ubuntu, Debian, Fedora and Arch are all **distributions**. They share the same Linux underneath.',
      'The **command line** lets you type instructions instead of clicking.',
    ],
    homework:
      'Nothing to type yet. If you have a Linux machine or a virtual machine, turn it on now so it is ready for the next lesson. If you do not have one, keep going anyway. This course gives you a practice terminal in the browser.',
  },
});
