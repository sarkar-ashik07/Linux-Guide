/**
 * Chapter 1, lesson 2 — why quotes exist.
 *
 * The first draft of this chapter gave this idea a single sentence: "the quotes
 * tell Python that the bit inside is text to be shown, not an instruction to be
 * carried out." Accurate, and it teaches nothing — it hands over the conclusion
 * and throws away the mechanism, which is the part that makes the idea reusable.
 *
 * The mechanism is small enough for a beginner and explains half of Chapter 1's
 * errors: **Python reads a bare word as a name and goes looking for it.** Quotes
 * are how you say "do not look this up".
 *
 * It also seeds types without naming them, through the `"7" + "7"` contrast. A
 * learner who has seen that once will meet Chapter 2 ready.
 */

import { definePythonLesson } from '../../../authoring';
import { printedExactly, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'words-and-names',
  title: 'Words and names',
  summary:
    'Find out what the quotes are really doing, and why leaving them off changes the meaning completely.',
  minutes: 14,
  weight: 'heavy',
  objectives: [
    'Explain what Python does with a word that has no quotes',
    'Choose correctly between quoted and unquoted',
    'Recognise a NameError and know what caused it',
    'See that quoted digits and bare digits behave differently',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'A question worth asking',
      body: [
        {
          type: 'paragraph',
          text: 'In the last lesson you typed quotes around every message without being told why. That was on purpose. Here is the why, and it explains more errors than anything else in this chapter.',
        },
        {
          type: 'paragraph',
          text: 'Start with a puzzle. In `print("Hello")` there are two words: `print` and `Hello`. One has quotes and one does not.',
        },
        {
          type: 'paragraph',
          text: 'So what would happen if you took the quotes off the second one?',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print(hello)',
      question: 'The word hello has no quotes. What does Python do?',
      options: [
        'Shows hello, the quotes were optional',
        'Shows an empty line',
        'Stops, and explains what went wrong',
        'Puts the quotes back for you',
      ],
      answer: 2,
      whenRight:
        'It stops. The next screen shows exactly what it says, and the wording is the clue.',
      whenWrong:
        'Type it into the box and run it. Read the very last line of what comes back, and notice which word it is talking about.',
    },
    {
      kind: 'example',
      title: 'What actually happens',
      code: 'print(hello)',
      output: '',
      raises: {
        type: 'NameError',
        traceback:
          "Traceback (most recent call last):\n  File \"<lesson>\", line 1, in <module>\nNameError: name 'hello' is not defined. Did you mean: 'help'?\n",
      },
      note: [
        {
          type: 'paragraph',
          text: 'Read the last line slowly. Python did not say "you forgot the quotes". It said **name**. It went looking for something called `hello`.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Python assumes a bare word is a name',
      body: [
        {
          type: 'paragraph',
          text: 'This is the mechanism, and it is worth reading twice.',
        },
        {
          type: 'paragraph',
          text: 'When Python meets a bare word, it assumes you are pointing at something and goes looking for a thing with that name. That is its default, and it is not a strange habit — it is how `print` itself works.',
        },
        {
          type: 'paragraph',
          text: '`print` is a name. Python looks it up, finds an instruction, and carries it out. When it looked up `hello` it searched the same way, found nothing with that name, and stopped.',
        },
        {
          type: 'paragraph',
          text: 'So quotes are not decoration and they are not about being polite. **Quotes mean: do not look this up. This is the thing itself.**',
        },
        {
          type: 'note',
          text: 'Python sometimes adds a guess, like `Did you mean: help?`. It is only ever a guess based on similar spellings. Read it as a suggestion, not an answer.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'The same line, both ways',
      body: [
        {
          type: 'paragraph',
          text: 'Put the two side by side and the difference stops being about punctuation.',
        },
        {
          type: 'table',
          headers: ['You write', 'Python does', 'You get'],
          rows: [
            [
              '`print(hello)`',
              'Looks for something named `hello`',
              'A `NameError` — nothing has that name',
            ],
            ['`print("hello")`', 'Takes the letters as they are', 'The word `hello`'],
          ],
        },
        {
          type: 'paragraph',
          text: 'A piece of text written between quotes has a name of its own. It is called a **string** — a string of characters, threaded together in order.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'quote-a-word',
      prompt: 'This is meant to show the word goodbye, and it does not. Make it work.',
      starter: '',
      solution: 'print("goodbye")',
      check: (context) => succeeded(context) && printedExactly(context, 'goodbye'),
      hints: [
        'Python is being asked to look something up. You do not want it to look anything up.',
        'You want the letters themselves, not a thing named after them.',
        'What did the table say stops Python looking a word up?',
      ],
      explain:
        'Two characters change the meaning of the whole line. That is why this lesson exists rather than a footnote about punctuation.',
    },
    {
      kind: 'fix',
      id: 'misspelled-instruction',
      broken: 'prnt("hello")',
      traceback:
        "Traceback (most recent call last):\n  File \"<lesson>\", line 1, in <module>\nNameError: name 'prnt' is not defined. Did you mean: 'print'?\n",
      goal: 'Make it show hello.',
      solution: 'print("hello")',
      check: (context) => succeeded(context) && printedExactly(context, 'hello'),
      hints: [
        'This is the same error as before, but it is not the quoted part that is wrong.',
        'Python looked up a name and found nothing. Which name did it look up?',
        'Compare the name it reports against the instruction you meant.',
      ],
      explain:
        'The same rule catches your typos. Python looked up `prnt`, found nothing, and said so — exactly as it did for `hello`. One rule, two situations.',
    },
    {
      kind: 'read',
      title: 'The part that surprises everyone',
      body: [
        {
          type: 'paragraph',
          text: 'Digits can go in quotes too, and that changes what they are.',
        },
        {
          type: 'paragraph',
          text: 'Before you run the next example, decide what you think it shows. Both lines add something to something, and only one of them is arithmetic.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'print("7" + "7")',
      question: 'Both sevens are in quotes. What appears?',
      options: ['14', '77', '7 7', 'An error'],
      answer: 1,
      whenRight:
        'Yes. Neither of them was a number, so nothing was added up. They were joined end to end.',
      whenWrong:
        'Run it, then run `print(7 + 7)` with no quotes and compare. The difference is what this screen is about.',
    },
    {
      kind: 'example',
      title: 'Quoted and bare, side by side',
      code: 'print("7" + "7")\nprint(7 + 7)',
      output: '77\n14\n',
      note: [
        {
          type: 'paragraph',
          text: 'Same symbol, two jobs. Between two strings, `+` joins them end to end. Between two numbers, it adds them up.',
        },
        {
          type: 'paragraph',
          text: 'Python is not guessing what you meant. It looks at what it has been given and does the sensible thing for that kind of value. Quoted digits are text that happens to look like a number, and text is not for counting with.',
        },
        {
          type: 'warning',
          text: 'This is the single most common source of confusion in a beginner Python program. If arithmetic gives an answer that looks glued together rather than added up, check your quotes.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'join-two-words',
      prompt: 'Join the two strings Sun and shine into one word using `+`, and show the result.',
      solution: 'print("Sun" + "shine")',
      check: (context) => succeeded(context) && printedExactly(context, 'Sunshine'),
      hints: [
        'You want the letters joined end to end, not added up.',
        'That means both pieces have to be strings.',
        'The symbol is the same one used for adding. What differs is what sits either side of it.',
      ],
      explain:
        'Joining strings has a name — concatenation — and you will use it constantly once you start building messages out of pieces.',
    },
    {
      kind: 'drill',
      id: 'choose-quoted-or-not',
      prompt:
        'Show the answer to 20 plus 5 as a number, worked out by Python — not the characters 205.',
      solution: 'print(20 + 5)',
      check: (context) => succeeded(context) && printedExactly(context, '25'),
      hints: [
        'You are choosing between two things that look almost identical on the page.',
        'One of them makes Python count. The other makes it glue.',
        'Which one needs the quotes taken off?',
      ],
      explain:
        'This is the choice the whole lesson was for: you now decide whether something is text or a number, rather than typing quotes out of habit.',
    },
    {
      kind: 'fix',
      id: 'accidental-join',
      broken: 'print("10" + "5")',
      // Runs, and is wrong. No traceback to read — the learner has to notice
      // the answer itself is nonsense, which is the harder and more useful skill.
      wrongOutput: '105\n',
      goal: 'This is meant to show the total of ten and five. Make it show 15.',
      solution: 'print(10 + 5)',
      check: (context) => succeeded(context) && printedExactly(context, '15'),
      hints: [
        'This one runs. It just gives the wrong answer, which is worse than an error.',
        'Look at what it printed and work out what Python thought it was joining.',
        'Both values need to stop being text.',
      ],
      explain:
        'A program that runs and is wrong is harder to catch than one that stops. That is why the quotes rule is worth knowing rather than guessing.',
    },
    {
      kind: 'read',
      title: 'Either kind of quote',
      body: [
        {
          type: 'paragraph',
          text: 'Python accepts single quotes as well as double ones. `\'Hello\'` and `"Hello"` mean exactly the same thing.',
        },
        {
          type: 'paragraph',
          text: 'Having both is useful, because a string can then contain the other kind. `"It\'s fine"` works because the apostrophe is not the mark that closed the string.',
        },
        {
          type: 'paragraph',
          text: 'Pick one and stick to it. This course uses double quotes throughout, and only reaches for single ones when the text contains an apostrophe.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'An apostrophe inside a string',
      code: 'print("It\'s fine")',
      output: "It's fine\n",
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-bare-word-means',
          question: 'Python meets a word with no quotes around it. What does it assume?',
          options: [
            'That you want the word shown',
            'That it is the name of something, and goes looking for it',
            'That you forgot the quotes and adds them',
            'That it is a comment',
          ],
          answer: 1,
          explain:
            'Looking a name up is its default. That is how it finds `print` too — the same rule, working for you rather than against you.',
        },
        {
          id: 'quotes-meaning',
          question: 'What do the quotes actually tell Python?',
          options: [
            'That this is important',
            'That the text should be shown in a different colour',
            'Do not look this up — this is the thing itself',
            'That the line has ended',
          ],
          answer: 2,
          explain: 'Quotes switch off the lookup. What is inside is taken exactly as written.',
        },
        {
          id: 'quoted-digits',
          question: 'What does `print("3" + "4")` show?',
          options: ['34', '7', '3 4', 'An error'],
          answer: 0,
          explain:
            'Neither is a number, so nothing is added. Two strings joined with `+` go end to end.',
        },
        {
          id: 'nameerror-cause',
          question:
            "You see `NameError: name 'total' is not defined`. What is the most likely cause?",
          options: [
            'Python is broken',
            'The file has the wrong name',
            'You used a word Python cannot find anything called',
            'The line is too long',
          ],
          answer: 2,
          explain:
            'Either it needed quotes, or it was a typo, or it names something that does not exist yet. All three are the same mistake wearing different clothes.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A bare word is a **name**. Python goes looking for something called that.',
          'Quotes mean: do not look this up, this is the thing itself.',
          'Text between quotes is called a **string**.',
          '`NameError` means Python searched for a name and found nothing.',
          '`+` joins two strings end to end, and adds two numbers up. Quoted digits are text.',
          'Single and double quotes both work. Use single ones when the text has an apostrophe.',
        ],
        homework:
          'On your own machine, write a file with `print(python)` in it and run it. Read the error. Now add the quotes and run it again. Doing that on purpose, while nothing is at stake, is what stops the same error being frightening when it turns up in the middle of something you care about.',
      },
    },
  ],
});
