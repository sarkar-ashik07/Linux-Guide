/**
 * Chapter 1, lesson 1 — the reference lesson for the Python course.
 *
 * Rewritten once. The first draft asserted its way through `print` in six
 * minutes and three drills: accurate sentences, no mechanism, nothing the
 * learner could have arrived at themselves. See section 5a of
 * `docs/curriculum/python/authoring.md` for what that failure looks like and
 * the shape that replaced it.
 *
 * One idea: an instruction has a shape, and `print` is the first one. The
 * quotes are deliberately **not** explained here — that is lesson 2, and it
 * needs a whole lesson.
 */

import { definePythonLesson } from '../../../authoring';
import { printedExactly, printedLines, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'making-the-computer-speak',
  title: 'Making the computer speak',
  summary: 'Write your first program, and learn the shape every instruction in Python follows.',
  minutes: 11,
  weight: 'standard',
  objectives: [
    'Run a program and see it do something',
    'Recognise the three parts every instruction has',
    'Show more than one thing, on one line or on several',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'A computer does nothing unless told',
      body: [
        {
          type: 'paragraph',
          text: 'Think of a recipe. It is a list of steps, in order, written for someone who will follow them exactly and will not guess.',
        },
        {
          type: 'paragraph',
          text: 'A program is that. You write the steps and the computer carries them out, from the top of the file to the bottom, one at a time.',
        },
        {
          type: 'paragraph',
          text: 'The difference is that a cook will notice when a step makes no sense. A computer will not. It does exactly what is written, which is why being precise matters more here than almost anywhere else.',
        },
        {
          type: 'note',
          text: 'There is a box beside this page where you can type and run things. Nothing you do in it can break anything.',
        },
        {
          type: 'heading',
          text: 'And it works in silence',
        },
        {
          type: 'paragraph',
          text: 'Here is the first thing that will catch you out. Python works things out and then says nothing at all.',
        },
        {
          type: 'paragraph',
          text: 'If you write a program that adds up your shopping, Python will add it up perfectly and then sit there. The answer exists. You cannot see it.',
        },
        {
          type: 'paragraph',
          text: 'So there has to be an instruction that means "show me". In Python that instruction is `print`, and it is the one you will use more than any other while you are learning.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Your first program',
      intro: [
        {
          type: 'paragraph',
          text: 'One line. Type it into the box beside this page and run it.',
        },
      ],
      code: 'print("Hello, world!")',
      output: 'Hello, world!\n',
    },
    {
      kind: 'read',
      title: 'What Python just did',
      body: [
        {
          type: 'paragraph',
          text: 'Python read that line from left to right. Three separate things happened, and it is worth knowing which is which.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            '**`print`** — the name of the instruction. This is what Python looks up to find out what to do.',
            '**`( )`** — the brackets. These say "here comes what to do it to". An instruction is not carried out until Python meets the opening bracket.',
            '**`"Hello, world!"`** — what to do it to. Here, the message to show.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Almost every instruction in Python has that shape: a name, then brackets, then what to work on. You have just learned the shape of the whole language.',
        },
        {
          type: 'note',
          text: 'The quotes are doing something specific too, and it is worth a lesson of its own. That is the next one.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'print-a-word',
      prompt: 'Make Python show the word Ready. Just that word, spelled exactly like that.',
      solution: 'print("Ready")',
      check: (context) => succeeded(context) && printedExactly(context, 'Ready'),
      hints: [
        'You want the instruction that means "show me".',
        'It is `print`, and what it shows goes inside the brackets.',
        'The word needs quotes around it, the same way `Hello, world!` did.',
        'The shape is name, brackets, message. Fill in the message.',
      ],
      explain:
        'That is the whole shape. Everything else you learn will hang off it, so it is worth being able to write it without thinking.',
    },
    {
      kind: 'drill',
      id: 'print-a-sentence',
      prompt: 'Now show a whole sentence: I am learning Python. Keep the full stop at the end.',
      solution: 'print("I am learning Python.")',
      check: (context) => succeeded(context) && printedExactly(context, 'I am learning Python.'),
      hints: [
        'Nothing new here. The same instruction, with more inside the quotes.',
        'Spaces and full stops go inside the quotes like any other character.',
        'Python shows exactly what is between the quotes — no more, no less.',
      ],
      explain:
        'Python does not tidy anything up. What is between the quotes is what appears, character for character.',
    },
    {
      kind: 'read',
      title: 'Line after line',
      body: [
        {
          type: 'paragraph',
          text: 'A program is usually more than one instruction. Write them on separate lines and Python does them in the order they are written.',
        },
        {
          type: 'paragraph',
          text: 'This is the recipe idea again, and it is the first thing to check when a program does something you did not expect. Things happen in the order they appear.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Two instructions',
      code: 'print("My name is Sam.")\nprint("I am learning Python.")',
      output: 'My name is Sam.\nI am learning Python.\n',
      note: [
        {
          type: 'paragraph',
          text: 'Each `print` put its message on a line of its own. You did not ask for that — `print` moves to a new line when it has finished, every time.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'print-three-lines',
      prompt: 'Show three lines. The first should say one, the second two, and the third three.',
      solution: 'print("one")\nprint("two")\nprint("three")',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          lines.length === 3 &&
          lines[0] === 'one' &&
          lines[1] === 'two' &&
          lines[2] === 'three'
        );
      },
      hints: [
        'Three lines of output means three instructions.',
        'Each one goes on its own line in the editor.',
        'Write them in the order you want them to appear.',
      ],
      explain:
        'Three lines in, three lines out, in the same order. That predictability is the thing to rely on when you are hunting a mistake later.',
    },
    {
      kind: 'read',
      title: 'More than one thing at once',
      body: [
        {
          type: 'paragraph',
          text: 'You can hand `print` several things at once by putting a comma between them. It shows them all on one line, with a space between each.',
        },
        {
          type: 'paragraph',
          text: 'That comma is worth remembering. It comes back in a few lessons, when you want to show a word and a number together and find that joining them another way does not work.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Two things, one line',
      code: 'print("Hello", "world")',
      output: 'Hello world\n',
      note: [
        {
          type: 'paragraph',
          text: 'There is no space at the end of `"Hello"` and none at the start of `"world"`. The space in the output came from the comma.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'print-with-comma',
      prompt:
        'Show the two words Good and morning on one line, using a comma to separate them inside the brackets.',
      solution: 'print("Good", "morning")',
      check: (context) => succeeded(context) && printedExactly(context, 'Good morning'),
      hints: [
        'One `print`, with two things inside the brackets.',
        'Each of the two words needs its own pair of quotes.',
        'A comma goes between them, outside the quotes.',
      ],
      explain:
        'Notice you did not type the space. The comma put it there, which is why this is a habit worth having.',
    },
    {
      kind: 'read',
      title: 'An empty line',
      body: [
        {
          type: 'paragraph',
          text: 'A `print` with nothing inside the brackets shows an empty line. It is how you put a gap between two pieces of output.',
        },
        {
          type: 'paragraph',
          text: 'Small thing, but it is the first hint that the brackets can be empty and the instruction still runs. Not everything needs something to work on.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'A gap',
      code: 'print("one")\nprint()\nprint("two")',
      output: 'one\n\ntwo\n',
    },
    {
      kind: 'drill',
      id: 'print-with-gap',
      prompt: 'Show the word top, then a blank line, then the word bottom.',
      solution: 'print("top")\nprint()\nprint("bottom")',
      check: (context) => {
        const lines = printedLines(context);
        return (
          succeeded(context) &&
          lines.length === 3 &&
          lines[0] === 'top' &&
          lines[1] === '' &&
          lines[2] === 'bottom'
        );
      },
      hints: [
        'Three lines of output again, so three instructions.',
        'The middle one has to produce a line with nothing on it.',
        'What goes inside the brackets when there is nothing to show?',
      ],
      explain:
        'Blank lines are how output stops being a wall of text. Worth using once your programs print more than a line or two.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'why-print-exists',
          question: 'Python works out an answer and you never see it. What went wrong?',
          options: [
            'The program failed',
            'Nothing — you did not ask it to show you',
            'Python only shows the last line',
            'The answer was too big',
          ],
          answer: 1,
          explain:
            'Python works in silence. Nothing appears unless an instruction asks for it, and `print` is that instruction.',
        },
        {
          id: 'shape-of-instruction',
          question: 'In `print("hi")`, what are the brackets for?',
          options: [
            'They make the text look tidy',
            'They are decoration and can be left out',
            'They hold what the instruction should work on',
            'They mark the end of the line',
          ],
          answer: 2,
          explain:
            'A name says which instruction. The brackets say what to carry it out on. Nearly everything in Python has that shape.',
        },
        {
          id: 'order-of-instructions',
          question: 'A file has three `print` lines. In what order does the output appear?',
          options: [
            'The order they are written in',
            'Alphabetical order',
            'Shortest line first',
            'All three at the same moment',
          ],
          answer: 0,
          explain: 'Top to bottom, one at a time. Like following a recipe.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A program is a list of steps, carried out in order, by something that will not guess.',
          'Python works in silence. `print` is how you ask to see something.',
          'An instruction has three parts: a name, brackets, and what to work on.',
          'Each `print` finishes on a new line. An empty `print()` gives you a blank one.',
          'A comma inside the brackets shows several things on one line, with spaces between.',
        ],
        homework:
          'Install Python on your own machine from python.org, make a file called hello.py, and write three lines that introduce you: your name, where you live, and one thing you want to build. Run it. Seeing your own words come back from a file you wrote is the moment this stops feeling abstract.',
      },
    },
  ],
});
