/**
 * Chapter 3, lesson 4 — string methods.
 *
 * The first time the learner calls something **on** a value rather than
 * passing a value to something. The word "object" is not used; the phrasing is
 * that a piece of text knows how to do things to itself, which is true and is
 * enough until Chapter 12.
 *
 * **`.split()` is not here, though the roadmap put it here.** It hands back a
 * list, and lists are Chapter 5. Showing one now would put `['Ada',
 * 'Lovelace']` on screen with no explanation available, which is the exact
 * shape non-negotiable 9 forbids. It moves to Chapter 5, where a list made by
 * splitting text is a better motivation for lists than an authored one.
 *
 * The lesson plants immutability rather than teaching it: `.upper()` hands
 * back new text and leaves the name alone, which is shown, predicted and
 * repaired here. Lesson 5 makes it the general rule and says why it matters.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printedExactly, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'asking-text-to-do-work',
  title: 'Asking text to do work',
  summary:
    'Tidy, change case and swap parts of a piece of text, by asking the text itself to do it.',
  minutes: 13,
  weight: 'standard',
  objectives: [
    'Ask a piece of text to do something to itself',
    'Remove stray spaces and change case',
    'Swap one part of a piece of text for another',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Text you did not type',
      body: [
        {
          type: 'paragraph',
          text: 'Since Chapter 2 your programs have taken text from a person. People are untidy. They hit the space bar before the word, or after it, or write in capitals when you expected none.',
        },
        {
          type: 'paragraph',
          text: 'None of that is an error, and all of it wrecks a program that expected the tidy version. So text arrives needing work before it can be used.',
        },
        {
          type: 'paragraph',
          text: 'You could do that work with what you already have: `len` and slices could find the spaces and cut them off. It would take six lines, and every piece of text ever written has needed the same six.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Trimming the ends',
      code: 'answer = "  ada  "\nprint(len(answer))\nprint(answer.strip())\nprint(len(answer.strip()))',
      output: '7\nada\n3\n',
      note: [
        {
          type: 'paragraph',
          text: 'Seven characters went in and three came out. `strip` removed the spaces at both ends and left everything between them alone.',
        },
        {
          type: 'paragraph',
          text: 'Look at how it is written: a dot after the value, then a name, then brackets. That shape is new.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Text that knows how to do things to itself',
      body: [
        {
          type: 'paragraph',
          text: '`len(answer)` passes the text **to** something. `answer.strip()` asks the text to do something **to itself**. The dot is what makes the difference.',
        },
        {
          type: 'table',
          headers: ['Written', 'Reads as'],
          rows: [
            ['`len(answer)`', 'Give this text to `len`'],
            ['`answer.strip()`', 'Ask this text to strip itself'],
          ],
        },
        {
          type: 'paragraph',
          text: 'A thing a value knows how to do to itself is called a **method**. Every piece of text in Python carries the same set of them, and you never have to set that up.',
        },
        {
          type: 'paragraph',
          text: 'The brackets are still needed, and still mean the same thing they did for `print` and `len`: do it now. A method with nothing to say goes in with empty brackets.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'trim-an-answer',
      prompt:
        'Point `answer` at the text `  Ada  ` — two spaces at each end — and print it with square brackets around the trimmed version, so the result reads `[Ada]`.',
      solution: 'answer = "  Ada  "\nprint(f"[{answer.strip()}]")',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'answer', '  Ada  ') &&
        printedExactly(context, '[Ada]'),
      hints: [
        'The brackets are ordinary characters in a sentence, so this is a job for an f-string.',
        'A slot can hold anything Python can work out, and asking text to strip itself is such a thing.',
        'Leave `answer` as it is. Only what gets printed should change.',
      ],
      explain:
        'The brackets are there so you can see the result. Stray spaces are invisible, which is exactly why they cost people so much time.',
    },
    {
      kind: 'example',
      title: 'Changing case',
      code: 'name = "ada lovelace"\nprint(name.upper())\nprint(name.title())\nprint("ADA".lower())',
      output: 'ADA LOVELACE\nAda Lovelace\nada\n',
      note: [
        {
          type: 'paragraph',
          text: '`upper` and `lower` do what they say. `title` puts a capital on each word, which is what you want for a name someone typed in a hurry.',
        },
        {
          type: 'paragraph',
          text: 'The last line asks a piece of text to do something without ever giving it a name. A method belongs to the value, not to the name pointing at it.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Where does the answer go?',
      body: [
        {
          type: 'paragraph',
          text: 'Every method so far has been written inside a `print`, which hides a question worth asking. When a piece of text strips itself, what happens to the original?',
        },
        {
          type: 'paragraph',
          text: 'You have met this shape before. In Chapter 2, `int(age)` handed back a new value and left `age` exactly as it was.',
        },
        {
          type: 'paragraph',
          text: 'Decide what you think happens here before the next screen.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'name = "Anna"\nname.upper()\nprint(name)',
      question: 'Line 2 asks the text to upper-case itself. What does line 3 show?',
      options: ['`ANNA`', '`Anna`', 'Nothing', 'An error'],
      answer: 1,
      whenRight: 'The same reasoning as `int(age)` in Chapter 2, applied to a method.',
      whenWrong:
        'Run it. Then look again at what Chapter 2 lesson 4 said about a converter, and ask what line 2 did with its answer.',
    },
    {
      kind: 'read',
      title: 'A method hands something back',
      body: [
        {
          type: 'paragraph',
          text: 'A method does not change the text it was asked about. It works out a **new** piece of text and hands it back.',
        },
        {
          type: 'paragraph',
          text: 'So line 2 produced `ANNA`, found no name pointed at it, and threw it away. That is the same thing that happened to `total + 5` in Chapter 2 lesson 2, and it is just as silent.',
        },
        {
          type: 'paragraph',
          text: 'To keep the result, point a name at it. To keep it under the same name, point that name at it — the arrow works exactly as it always has.',
        },
        {
          type: 'note',
          text: 'This is not a quirk of `upper`. **No method ever changes the text it was called on**, and lesson 5 is about why that is so and what it costs you.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'keep-the-shout',
      prompt:
        'Point `word` at hello. Point `shout` at the upper-case version of it, and print `shout`. Leave `word` as it was.',
      solution: 'word = "hello"\nshout = word.upper()\nprint(shout)',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'word', 'hello') &&
        holds(context, 'shout', 'HELLO') &&
        printedExactly(context, 'HELLO'),
      hints: [
        'Three lines: make one name, make the second from it, print the second.',
        'The method hands something back, and an arrow is what catches it.',
        '`word` must still be lower case at the end. Nothing you write should touch it.',
      ],
      explain:
        'Two names, two values, both still available. Keeping the original alongside the changed version is normal, and it is free.',
    },
    {
      kind: 'example',
      title: 'Swapping part of it',
      code: 'path = "report.txt"\nprint(path.replace(".txt", ".pdf"))\nprint(path)',
      output: 'report.pdf\nreport.txt\n',
      note: [
        {
          type: 'paragraph',
          text: '`replace` takes two pieces of text: what to look for, and what to put there instead. It replaces **every** match, not only the first.',
        },
        {
          type: 'paragraph',
          text: 'Line 3 makes the point again. `path` is untouched, because a method never changes what it was called on.',
        },
      ],
    },
    {
      kind: 'reference',
      title: 'What text knows how to do',
      rows: [
        { syntax: '`text.strip()`', meaning: 'A copy with spaces removed from both ends.' },
        { syntax: '`text.upper()`', meaning: 'A copy in capitals.' },
        { syntax: '`text.lower()`', meaning: 'A copy in small letters.' },
        { syntax: '`text.title()`', meaning: 'A copy with each word capitalised.' },
        { syntax: '`text.replace(a, b)`', meaning: 'A copy with every `a` swapped for `b`.' },
      ],
    },
    {
      kind: 'drill',
      id: 'change-the-extension',
      prompt: 'Point `filename` at `notes.txt` and print it with the extension changed to `.md`.',
      solution: 'filename = "notes.txt"\nprint(filename.replace(".txt", ".md"))',
      check: (context) =>
        succeeded(context) &&
        holds(context, 'filename', 'notes.txt') &&
        printedExactly(context, 'notes.md'),
      hints: [
        'One method, and it takes two pieces of text rather than none.',
        'The first is what to look for and the second is what to put in its place.',
        'Include the dot in both, or the `n` at the start of `notes` is at risk.',
      ],
      explain:
        'Lesson 3 could have done this with a slice and a join. This says what you meant instead of describing where the characters were.',
    },
    {
      kind: 'fix',
      id: 'result-thrown-away',
      broken: 'name = "Anna"\nname.upper()\nprint(name)',
      // Runs, and does nothing. The new text was made and discarded.
      wrongOutput: 'Anna\n',
      goal: 'Make it show: ANNA',
      solution: 'name = "Anna"\nname = name.upper()\nprint(name)',
      check: (context) =>
        succeeded(context) && holds(context, 'name', 'ANNA') && printedExactly(context, 'ANNA'),
      hints: [
        'No error, and nothing changed. Line 2 did run.',
        'Something was made on line 2 and nothing caught it.',
        'The name is allowed to point at the result, even though it is the same name.',
      ],
      explain:
        'You have now fixed this twice in the course, once for a converter and once for a method. Both times the missing piece was the arrow.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'what-the-dot-means',
          question: 'What is the difference between `len(text)` and `text.upper()`?',
          options: [
            'The first passes the text to something, the second asks the text to act',
            'They are two spellings of the same thing',
            'The first is faster',
            'The second only works on names, not values',
          ],
          answer: 0,
          explain: 'The dot is what marks something a value knows how to do to itself.',
        },
        {
          id: 'strip-what',
          question: 'What does `"  a b  ".strip()` give?',
          options: ['`ab`', '`a b`', '`  a b  `', '`ab  `'],
          answer: 1,
          explain: 'Only the ends are trimmed. Spaces inside the text are left alone.',
        },
        {
          id: 'replace-how-many',
          question: 'What does `"banana".replace("a", "o")` give?',
          options: ['`bonana`', '`banano`', '`bonono`', '`banana`'],
          answer: 2,
          explain: 'Every match is replaced, not only the first one it finds.',
        },
        {
          id: 'method-changes-nothing',
          question: 'After `title = "notes"` and then `title.upper()`, what does `title` hold?',
          options: ['`NOTES`', '`notes`', 'Nothing', 'Both versions'],
          answer: 1,
          explain: 'The capitalised copy was made and discarded, because no arrow caught it.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          'A **method** is something a value knows how to do to itself, written after a dot.',
          '`len(text)` passes text to something; `text.strip()` asks the text to act.',
          '`strip` trims both ends, `upper`, `lower` and `title` change case.',
          '`replace(a, b)` swaps **every** `a` for `b`.',
          'A method hands back a new piece of text and never changes the original.',
          'To keep the result, point a name at it — including the name you started with.',
        ],
        homework:
          'On your own machine, write a program that asks for a name, then prints it tidied: no stray spaces, and each word capitalised. Answer it with extra spaces and all lower case, and check the output. Then print the original answer again to prove it never changed.',
      },
    },
  ],
});
