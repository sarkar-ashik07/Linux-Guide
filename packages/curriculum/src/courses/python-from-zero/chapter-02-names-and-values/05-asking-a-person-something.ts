/**
 * Chapter 2, lesson 5 — `input()`.
 *
 * Heavy, and the payoff for putting errors in Chapter 1. `age = input(...)`
 * then `age + 1` raises the single most common beginner `TypeError` there is,
 * and by the time a learner reaches it here they have read a traceback (Ch1
 * L3), met the message itself (Ch2 L3) and learned the repair (Ch2 L4). The
 * lesson says that out loud, because a learner who notices they were being
 * prepared trusts the sequence for the rest of the course.
 *
 * No `trace`: the tracer takes no answers for `input()`, so tracing anything
 * in this lesson would stop at `EOFError`. It earns its weight with a fifth
 * exercise instead, which is what the schema allows for exactly this case.
 *
 * The sandbox is fed its answers before the program starts, so consecutive
 * prompts print on one line. That is real behaviour for a script whose input
 * comes from a file rather than a keyboard, and the second example shows it
 * and explains it rather than hiding it.
 */

import { definePythonLesson } from '../../../authoring';
import { holds, printed, succeeded } from '../../../python-checks';

export default definePythonLesson({
  slug: 'asking-a-person-something',
  title: 'Asking a person something',
  summary:
    'Let a program ask a question, and meet the trap that catches every beginner exactly once.',
  minutes: 16,
  weight: 'heavy',
  objectives: [
    'Ask a question and keep the answer in a name',
    'Explain why the answer is always text',
    'Convert an answer before doing arithmetic with it',
  ],
  blocks: [
    {
      kind: 'read',
      title: 'Programs that already know everything',
      body: [
        {
          type: 'paragraph',
          text: 'Every program you have written knows all its values in advance, because you typed them. Run it twice and it does the same thing twice.',
        },
        {
          type: 'paragraph',
          text: 'That is a calculator with the buttons glued down. To be worth running, a program has to take something from outside itself.',
        },
        {
          type: 'paragraph',
          text: 'The simplest outside is a person. `input` stops the program, waits for someone to type a line, and hands back what they typed.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Asking a question',
      code: 'name = input("What is your name? ")\nprint("Hello,", name)',
      stdin: ['Sam'],
      output: 'What is your name? Hello, Sam\n',
      note: [
        {
          type: 'paragraph',
          text: 'The text inside the brackets is the question, and Python shows it before waiting. Whatever gets typed comes back, and the arrow points `name` at it.',
        },
        {
          type: 'paragraph',
          text: 'The question has a space at the end of it. Without one, the answer would be typed hard against the question mark.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Two questions in a row',
      code: 'first = input("First name: ")\nlast = input("Last name: ")\nprint(first + " " + last)',
      stdin: ['Ada', 'Lovelace'],
      output: 'First name: Last name: Ada Lovelace\n',
      note: [
        {
          type: 'paragraph',
          text: 'The two questions have run together on one line, and that is worth explaining rather than ignoring.',
        },
        {
          type: 'paragraph',
          text: 'This sandbox is given all the answers before the program starts, so nothing ever pauses. The questions print one after another with no gap, because a question never ends with a new line.',
        },
        {
          type: 'paragraph',
          text: 'Run the same file on your own machine and it stops at each question and waits. Feed it answers from a file instead and you get exactly the output above. Both are real Python.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'ask-a-city',
      prompt:
        'Ask the person where they live, keep the answer in a name called `city`, and then show a line reading: I have heard of Rome',
      solution: 'city = input("Where do you live? ")\nprint("I have heard of", city)',
      stdin: ['Rome'],
      check: (context) =>
        succeeded(context) &&
        holds(context, 'city', 'Rome') &&
        printed(context, 'I have heard of Rome') &&
        // Something was asked before anything was announced. The wording of the
        // question is the learner's own, so only its presence is checked.
        !context.stdout.startsWith('I have heard of'),
      hints: [
        'Two lines: one that asks, one that answers back.',
        'The question goes inside the brackets, in quotes, and the answer comes back out.',
        'The sandbox will answer with Rome whatever you ask, so your question can be anything.',
      ],
      explain:
        'Your program now behaves differently depending on who runs it. That is the first thing you have written that could be given to someone else.',
    },
    {
      kind: 'read',
      title: 'The part that catches everybody',
      body: [
        {
          type: 'paragraph',
          text: 'There is one fact about `input` that causes more confusion than anything else in the first weeks of Python.',
        },
        {
          type: 'paragraph',
          text: 'You have everything you need to work it out. Before the next screen, decide what this program does.',
        },
      ],
    },
    {
      kind: 'predict',
      code: 'age = input("How old are you? ")\nprint(age + 1)',
      stdin: ['12'],
      question: 'The person types 12. What happens?',
      options: ['It shows `13`', 'It shows `121`', 'It stops with an error', 'It shows `12`'],
      answer: 2,
      whenRight:
        'You applied lesson 3 to a value you never wrote yourself, which is the whole skill this lesson is teaching.',
      whenWrong:
        'Run it and read the message. Then run `print(type(age))` on the line after the question and look at what it says.',
    },
    {
      kind: 'example',
      title: 'What the answer really is',
      code: 'age = input("How old are you? ")\nprint(type(age))',
      stdin: ['12'],
      output: "How old are you? <class 'str'>\n",
      note: [
        {
          type: 'paragraph',
          text: 'The person typed digits and the answer is text. **`input` always hands back a `str`, whatever was typed.**',
        },
        {
          type: 'paragraph',
          text: 'So `age + 1` is text plus a number, and lesson 3 already showed what Python does with that.',
        },
      ],
    },
    {
      kind: 'read',
      title: 'Why it has to be text',
      body: [
        {
          type: 'paragraph',
          text: 'This looks unhelpful until you ask what the alternative would be.',
        },
        {
          type: 'paragraph',
          text: 'A person types characters. `12` could be a count, and `007` could be an agent number where the zeros matter, and `1-2` is not a number at all.',
        },
        {
          type: 'paragraph',
          text: 'Python cannot know which you meant, and guessing would be worse than useless — it would be right most of the time and silently wrong sometimes.',
        },
        {
          type: 'paragraph',
          text: 'So it hands back exactly what was typed and leaves the decision to you. Saying what a value is meant to be is your job, and lesson 4 gave you the tools.',
        },
        {
          type: 'note',
          text: 'The error you get here is the one from Chapter 1 lesson 3, with the message from lesson 3 of this chapter, repaired by the converter from lesson 4. Nothing here is new — it is four lessons arriving at once.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'answer-times-three',
      prompt:
        'Ask for a number, and show the answer multiplied by three **without converting it**. The sandbox will answer 7. Look closely at what comes out.',
      solution: 'answer = input("A number: ")\nprint(answer * 3)',
      stdin: ['7'],
      check: (context) => succeeded(context) && printed(context, '777'),
      hints: [
        'Two lines, and no converter anywhere.',
        'The answer is text, and lesson 3 showed what `*` means for text.',
        'The result is not 21, and that is the point of the exercise.',
      ],
      explain:
        'This is the dangerous version of the mistake. It does not stop, it does not complain, and it gives an answer that is wrong. A program that stops is doing you a favour.',
    },
    {
      kind: 'read',
      title: 'Saying what you meant',
      body: [
        {
          type: 'paragraph',
          text: 'The repair is lesson 4, applied where the value arrives.',
        },
        {
          type: 'terminal',
          lines: ['age = int(input("How old are you? "))'],
        },
        {
          type: 'paragraph',
          text: 'Read it from the inside out. `input` asks and hands back text. `int` takes that text and hands back a number. The arrow points `age` at the number.',
        },
        {
          type: 'paragraph',
          text: 'Wrapping it at the point of arrival means everything after that line is already the type you want. The alternative is converting at every place you use it, and forgetting once.',
        },
        {
          type: 'note',
          text: 'If the person types something that is not a whole number, this raises the `ValueError` from lesson 4. Chapter 10 shows how to catch that and ask again.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Asking for a number',
      code: 'age = int(input("How old are you? "))\nprint("Next year you will be", age + 1)',
      stdin: ['12'],
      output: 'How old are you? Next year you will be 13\n',
    },
    {
      kind: 'drill',
      id: 'double-a-number',
      prompt:
        'Ask for a number and show twice it. The sandbox will answer 7, so the output must contain 14.',
      solution: 'n = int(input("A number: "))\nprint(n * 2)',
      stdin: ['7'],
      check: (context) => succeeded(context) && printed(context, '14') && !printed(context, '77'),
      hints: [
        'The previous drill gave the wrong answer because nothing converted anything.',
        'You can convert as the value arrives, or convert it where you use it. Both work.',
        'Twice seven is 14. Seven repeated twice is not.',
      ],
      explain:
        'Both places to put the converter are correct. Putting it at the point of arrival is the habit worth building, because it is the one you cannot forget later.',
    },
    {
      kind: 'fix',
      id: 'height-plus-ten',
      broken: 'height = input("Height in cm: ")\nprint(height + 10)',
      stdin: ['150'],
      traceback:
        'Traceback (most recent call last):\n  File "<lesson>", line 2, in <module>\nTypeError: can only concatenate str (not "int") to str\n',
      goal: 'Make it show 160.',
      solution: 'height = int(input("Height in cm: "))\nprint(height + 10)',
      check: (context) => succeeded(context) && printed(context, '160'),
      hints: [
        'Read the traceback. It names two types and says which one it was working with.',
        'The value came from `input`, so you already know what type it is.',
        'One converter, in one of two possible places. Either is fine.',
      ],
      explain:
        'You have now fixed this in both directions: by predicting it, and by repairing it from the traceback alone. That is the pair of skills the rest of the course assumes.',
    },
    {
      kind: 'example',
      title: 'Two answers, two types',
      code: 'price = float(input("Price: "))\ncount = int(input("How many? "))\nprint("Total:", price * count)',
      stdin: ['2.5', '4'],
      output: 'Price: How many? Total: 10.0\n',
      note: [
        {
          type: 'paragraph',
          text: 'A price can have a dot in it, so it is a `float`. A count of things cannot, so it is an `int`. Choosing the converter is choosing what the value is allowed to be.',
        },
        {
          type: 'paragraph',
          text: 'The total prints as `10.0` rather than `10`, because one side of the multiplication was a `float`. Lesson 3 showed the same thing about division.',
        },
      ],
    },
    {
      kind: 'drill',
      id: 'add-two-answers',
      prompt:
        'Ask for two whole numbers and show their total. The sandbox answers 3 and then 4, so the output must contain 7.',
      solution: 'a = int(input("First: "))\nb = int(input("Second: "))\nprint("Total:", a + b)',
      stdin: ['3', '4'],
      check: (context) => succeeded(context) && printed(context, '7') && !printed(context, '34'),
      hints: [
        'Two questions and one answer. The answers come back in the order they were asked.',
        'Both values need converting, or the `+` will join them instead of adding.',
        'Joining 3 and 4 as text gives something four characters shorter than it looks.',
      ],
      explain:
        'This is a whole small program: it asks, it converts, it works something out, it reports. Every project in this course is a longer version of that shape.',
    },
    {
      kind: 'quiz',
      questions: [
        {
          id: 'input-returns',
          question: 'A person types 45 in answer to `input()`. What type is the value handed back?',
          options: ['`int`', '`str`', '`float`', 'Whichever fits what they typed'],
          answer: 1,
          explain: 'Always text. What was typed does not change the type, only the contents.',
        },
        {
          id: 'why-text',
          question: 'Why does `input` hand back text rather than working the type out?',
          options: [
            'Because text is faster',
            'Because numbers are not allowed from a keyboard',
            'Because it is a limitation nobody has fixed',
            'Because Python cannot know what the characters were meant to be',
          ],
          answer: 3,
          explain: 'Guessing would be right most of the time and silently wrong sometimes.',
        },
        {
          id: 'silent-wrong-answer',
          question: 'A program asks for a number, gets 5, and prints `answer * 4`. What appears?',
          options: ['`20`', '`5555`', 'An error', '`54`'],
          answer: 1,
          explain: 'Text multiplied by a number repeats. Nothing stops, and the answer is wrong.',
        },
        {
          id: 'inside-out',
          question: 'In `n = int(input("How many? "))`, what runs first?',
          options: ['`input`', '`int`', 'The arrow', 'They run together'],
          answer: 0,
          explain:
            'The innermost part runs first. `input` produces the text, `int` converts it, and only then is the name pointed.',
        },
        {
          id: 'not-a-number',
          question: 'Someone answers `abc` to `int(input("Age? "))`. What happens?',
          options: ['It gives 0', 'A `TypeError`', 'A `ValueError`', 'It gives the text `abc`'],
          answer: 2,
          explain:
            '`int` was given text, which is the right type. The contents are what it refuses, and that is a ValueError.',
        },
      ],
    },
    {
      kind: 'recap',
      recap: {
        points: [
          '`input("question")` shows the question, waits, and hands back what was typed.',
          '**The answer is always a `str`**, however number-like it looks.',
          'Arithmetic on an unconverted answer either stops or quietly does the wrong thing.',
          '`int(input(...))` converts at the point of arrival, so nothing downstream has to remember.',
          'Choose the converter by what the value is meant to be: `int` to count, `float` to measure.',
          'An answer that does not spell a number raises `ValueError`, which Chapter 10 handles.',
        ],
        homework:
          'On your own machine, write a program that asks for an item, a price and a quantity, and prints one line with the item and the total cost. Run it and answer normally. Then run it again and answer the price question with your name, and read what comes back.',
      },
    },
  ],
});
