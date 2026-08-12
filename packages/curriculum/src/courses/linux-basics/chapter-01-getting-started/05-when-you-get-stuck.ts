import { defineLesson } from '../../../authoring';
import { commandMatches, errorContains } from '../../../checks';

/**
 * The escape hatches, taught before they are needed.
 *
 * Everyone gets stuck in their first week, and the usual response is to close
 * the window and lose the session. Three keys prevent that. This lesson closes
 * the chapter because it is what makes the next chapter survivable.
 */
export default defineLesson({
  slug: 'when-you-get-stuck',
  title: 'When you get stuck',
  summary:
    'Three keys get you out of almost any stuck terminal. Learn what to press, and how to stop retyping commands you already ran.',
  minutes: 7,
  objectives: [
    'Stop a command that will not finish',
    'Get out of a full-screen viewer',
    'Bring back a command you already typed',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You will get stuck. Everyone does, usually in the first ten minutes. The terminal stops responding, or fills the screen with something you cannot leave.',
    },
    {
      type: 'paragraph',
      text: 'You almost never need to close the window. Three key presses cover nearly every case.',
    },
    {
      type: 'table',
      headers: ['Press', 'When to use it'],
      rows: [
        ['`Ctrl` + `C`', 'A command is running and will not stop. This cancels it'],
        ['`q`', 'The screen is filled by a viewer, such as a manual page'],
        ['`Ctrl` + `D`', 'Nothing is running, and you want to close the shell'],
      ],
    },
    { type: 'heading', text: 'Ctrl + C stops things' },
    {
      type: 'paragraph',
      text: '`Ctrl` + `C` tells the running command to stop now. You get your prompt back straight away.',
    },
    {
      type: 'paragraph',
      text: 'It is safe. It stops the command you started; it does not affect the rest of the machine.',
    },
    {
      type: 'note',
      text: 'In most other programs `Ctrl` + `C` means copy. In a terminal it does not. To copy here, use `Ctrl` + `Shift` + `C`.',
    },
    { type: 'heading', text: 'q leaves a viewer' },
    {
      type: 'paragraph',
      text: 'Some commands fill the whole screen so you can scroll through text. Manual pages do this. There is no visible way out, and `Ctrl` + `C` often does nothing.',
    },
    {
      type: 'paragraph',
      text: 'Press `q`, for "quit". The screen returns to your prompt.',
    },
    { type: 'heading', text: 'Ctrl + D closes the shell' },
    {
      type: 'paragraph',
      text: '`Ctrl` + `D` means "there is no more input". At an empty prompt, that closes the shell and usually the window with it.',
    },
    {
      type: 'warning',
      text: 'Do not reach for `Ctrl` + `D` to escape something. It ends your session. Use `Ctrl` + `C` to stop a command.',
    },
    { type: 'heading', text: 'Stop retyping things' },
    {
      type: 'paragraph',
      text: 'Press the up arrow. The last command you ran comes back on the line, ready to edit or run again. Press it repeatedly to go further back.',
    },
    {
      type: 'paragraph',
      text: '`history` shows the whole list at once, with a number beside each one.',
    },
    {
      type: 'terminal',
      lines: [
        'ash@linux-box:~$ history',
        '    1  pwd',
        '    2  ls',
        '    3  whoami',
        'ash@linux-box:~$ ',
      ],
    },
    {
      type: 'paragraph',
      text: 'Most typing mistakes are fixed by pressing up and correcting one letter, rather than typing the whole line again.',
    },
  ],
  commands: [
    { command: 'history', description: 'Show the commands you have run, oldest first' },
    { command: 'clear', description: 'Empty the screen. Your history is not affected' },
  ],
  drills: [
    {
      id: 'show-history',
      prompt: 'Show the list of commands you have already run.',
      answer: 'history',
      accept: ['^history$'],
      reject: ['hist', 'past', 'log', 'commands', 'last'],
      hint: 'One word. It is the record of what happened before.',
      explain:
        '`history` is stored between sessions, so commands from yesterday are still there when you log in tomorrow.',
    },
    {
      id: 'clear-again',
      prompt: 'Empty the screen without losing your command history.',
      answer: 'clear',
      accept: ['^clear$'],
      reject: ['cls', 'reset', 'history -c', 'wipe'],
      hint: 'You met this command in lesson two.',
      explain:
        '`clear` only affects what you can see. `history` still has every command, which is why clearing the screen hides nothing from anyone.',
    },
  ],
  lab: {
    brief:
      'Run a few commands in the practice terminal, then look back at what you did. Try the up arrow as well — it works here exactly as it does on a real machine.',
    objectives: [
      {
        id: 'made-an-error',
        text: 'Type something that is not a command, so there is a mistake in your history',
        check: ({ errorOutput }) => errorContains(errorOutput, 'command not found'),
      },
      {
        id: 'checked-history',
        text: 'Show your command history',
        check: ({ line }) => commandMatches(line, /^history$/),
      },
      {
        id: 'cleared-view',
        text: 'Clear the screen',
        check: ({ line }) => commandMatches(line, /^clear$/),
      },
    ],
    // The typo is the lesson: it has to appear in the history to be found there.
    solution: ['pwd', 'whoami', 'pdw', 'history', 'clear'],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'stop-a-command',
      question: 'A command is running and will not stop. What do you press?',
      options: ['`Ctrl` + `D`', '`q`', '`Ctrl` + `C`', '`Ctrl` + `Z`, then close the window'],
      answer: 2,
      explain:
        '`Ctrl` + `C` cancels the running command and gives your prompt back. `Ctrl` + `D` would end the whole session.',
    },
    {
      id: 'leave-a-viewer',
      question: 'A manual page has filled your screen and you cannot type. What do you press?',
      options: ['`Ctrl` + `C`', '`Escape`', '`Enter` repeatedly', '`q`'],
      answer: 3,
      explain: '`q` quits a full-screen viewer. `Ctrl` + `C` often does nothing inside one.',
    },
    {
      id: 'copy-in-terminal',
      question: 'Why should you not use `Ctrl` + `C` to copy text in a terminal?',
      options: [
        'Terminals cannot copy text at all',
        'In a terminal it cancels the running command instead of copying',
        'It copies the text but also deletes it',
        'It only works when you are root',
      ],
      answer: 1,
      explain:
        'Use `Ctrl` + `Shift` + `C` to copy in a terminal, and `Ctrl` + `Shift` + `V` to paste.',
    },
    {
      id: 'clear-vs-history',
      question: 'You run `clear`. What happens to your command history?',
      options: [
        'Nothing. `clear` only affects what is on screen',
        'It is deleted',
        'It is deleted, but only for the current session',
        'It is saved to a file and then emptied',
      ],
      answer: 0,
      explain:
        '`clear` scrolls the screen. `history` still holds every command, which is worth remembering on a shared machine.',
    },
  ],
  recap: {
    points: [
      '`Ctrl` + `C` stops a running command and gives your prompt back.',
      '`q` leaves a full-screen viewer, such as a manual page.',
      '`Ctrl` + `D` closes the shell. Do not use it to escape a stuck command.',
      'The up arrow brings back what you typed before. `history` shows the whole list.',
      'In a terminal, copy is `Ctrl` + `Shift` + `C`.',
    ],
    homework:
      'On your own machine, run `sleep 60`, wait a moment, then press `Ctrl` + `C` to stop it. Then press the up arrow to bring it back, and change the `60` to a `5` instead of retyping the line.',
  },
});
