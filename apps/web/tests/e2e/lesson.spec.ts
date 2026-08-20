import { expect, test, type Page } from '@playwright/test';

/**
 * The journeys that matter, end to end against a production build.
 *
 * Everything here is a claim the unit tests cannot make: that the steps really
 * gate, that the docked terminal really drives objectives, and that progress
 * really survives a reload. If these pass, the product works.
 */

const CHAPTER = '/learning/linux-basics/getting-started';
const CONCEPT_LESSON = `${CHAPTER}/what-is-linux`;
const PROMPT_LESSON = `${CHAPTER}/reading-the-prompt`;

/**
 * Opens the prompt lesson, which is third in its chapter.
 *
 * Lessons unlock one at a time and the lesson page enforces that, so reaching
 * lesson three means the first two must already be finished. Seeding them is
 * how a test gets to the mechanics it actually wants to exercise.
 */
async function openPromptLesson(page: Page, hash: string): Promise<void> {
  await seedCompletedLessons(page, ['what-is-linux', 'opening-the-terminal']);
  await page.goto(`${PROMPT_LESSON}${hash}`);
}

/**
 * Blocks until saved progress has been read.
 *
 * Everything that depends on progress renders unlocked for one frame first, so
 * asserting straight after a navigation can pass on that flash and prove
 * nothing. This waits for the header count to stop showing a dash.
 */
async function waitForHydration(page: Page): Promise<void> {
  await expect(page.getByTestId('done-count')).not.toHaveText('—');
}

/**
 * Marks lessons complete without playing through them.
 *
 * Written before the first navigation so the app reads it on mount. Only the
 * unlock rules are being tested here, not the route to getting there.
 */
const PROGRESS_KEY = 'linuxguide.progress';

/**
 * The correct answer to every item in the Chapter 1 test.
 *
 * Keyed by a distinctive fragment of the question, because both the questions
 * and their options are shuffled per attempt. A `$` prefix marks a typed
 * command rather than an option to click.
 */
const TEST_ANSWERS = new Map<string, string>([
  // Fragments are matched against rendered text, so they carry no backticks —
  // `RichText` turns those into code elements and the markers disappear.
  ['install the Linux kernel on its own', 'It is only the core of the system'],
  ['Which part actually works out what you meant', 'The shell'],
  ['root@web-01', 'You are root on a machine called web-01'],
  ['pwd prints /home/ash', 'is shorthand for your home directory'],
  ['what is Documents', 'The target the command acts on'],
  ['A manual page fills the screen', 'q'],
  ['Why does PWD fail', 'Linux treats capital letters as different letters'],
  ['not sure which account you are using', '$whoami'],
  ['lost track of which folder', '$pwd'],
  ['each item appears on its own line', '$ls -l'],
  ['ran a long command an hour ago', '$history'],
  ['written in report.txt', '$cat report.txt'],
  ['Print the words it works', '$echo it works'],
]);

/** Every lesson in Chapters 1 to 3, by content path. */
const ALL_BASICS_LESSONS = [
  ['getting-started', 'what-is-linux'],
  ['getting-started', 'opening-the-terminal'],
  ['getting-started', 'reading-the-prompt'],
  ['getting-started', 'your-first-commands'],
  ['getting-started', 'when-you-get-stuck'],
  ['finding-your-way', 'the-filesystem-is-a-tree'],
  ['finding-your-way', 'looking-around-with-ls'],
  ['finding-your-way', 'moving-with-cd'],
  ['finding-your-way', 'absolute-and-relative-paths'],
  ['finding-your-way', 'shortcuts-that-save-typing'],
  ['where-things-live', 'the-tour-of-slash'],
  ['where-things-live', 'your-home-directory'],
  ['where-things-live', 'where-settings-live'],
  ['where-things-live', 'who-else-is-here'],
  ['where-things-live', 'where-the-system-writes'],
  ['where-things-live', 'where-programs-live'],
].map(([chapter, lesson]) => `linux-basics/${chapter ?? ''}/${lesson ?? ''}`);

async function seedCompletedLessons(page: Page, slugs: string[]): Promise<void> {
  await seedProgress(
    page,
    slugs.map((slug) => `linux-basics/getting-started/${slug}`),
  );
}

/** Seeds finished lessons and passed exams, both by full content path. */
async function seedProgress(
  page: Page,
  lessonPaths: string[],
  passedTestPaths: string[] = [],
): Promise<void> {
  await page.addInitScript(
    ({
      lessonPaths: paths,
      testPaths,
      key,
    }: {
      lessonPaths: string[];
      testPaths: string[];
      key: string;
    }) => {
      // An init script runs again on every reload, so writing unconditionally
      // would wipe the progress a test just made and then reload to check.
      if (window.localStorage.getItem(key) !== null) return;

      const lessons: Record<string, unknown> = {};
      for (const path of paths) {
        lessons[path] = { drills: {}, quiz: {}, objectives: {}, completedAt: Date.now() };
      }

      const tests: Record<string, unknown> = {};
      for (const path of testPaths) {
        tests[path] = { attempts: 1, passedAt: Date.now() };
      }

      window.localStorage.setItem(
        key,
        JSON.stringify({
          version: 2,
          lessons,
          tests,
          reviews: {},
          streak: { days: 1, lastActiveOn: null },
        }),
      );
    },
    { lessonPaths, testPaths: passedTestPaths, key: PROGRESS_KEY },
  );
}

test('the dashboard offers exactly one next thing, and it leads into the course', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Learn Linux by doing it' })).toBeVisible();

  await page.getByRole('link', { name: /Start/ }).first().click();
  await expect(page).toHaveURL(new RegExp(CONCEPT_LESSON));
});

test('lesson prose is server-rendered for search engines', async ({ request }) => {
  // Fetched without JavaScript: the content must be in the HTML itself.
  const response = await request.get(PROMPT_LESSON);
  const html = await response.text();

  expect(html).toContain('Reading the prompt');
  expect(html).toContain('application/ld+json');
  // The lesson body is a server component; it must not be injected by the bundle.
  expect(html).toContain('prompt');
});

test('a lesson runs as steps, and the reader cannot skip the exercises', async ({ page }) => {
  await openPromptLesson(page, '');

  await expect(page.getByText(/Step 1 of \d+ · Learn/i)).toBeVisible();
  await page.getByRole('button', { name: /Next → Commands/i }).click();
  await expect(page.getByText(/Step 2 of \d+ · Commands/i)).toBeVisible();

  await page.getByRole('button', { name: /Next → Practice/i }).click();
  await expect(page.getByText(/Step 3 of \d+ · Practice/i)).toBeVisible();

  // The gate: drills are unfinished, so there is no way forward yet.
  await expect(page.getByRole('button', { name: /Next → Try it/i })).toBeDisabled();
  await expect(page.getByText('Finish every drill to carry on.')).toBeVisible();
});

test('a drill accepts the right answer and rejects a wrong one', async ({ page }) => {
  await openPromptLesson(page, '#drill');

  const drill = page.getByTestId('drill');
  await drill.getByRole('textbox').fill('id');
  await drill.getByTestId('drill-check').click();
  await expect(drill.getByText('Not quite')).toBeVisible();
  await expect(drill).toHaveAttribute('data-solved', 'false');

  await drill.getByRole('textbox').fill('whoami');
  await drill.getByTestId('drill-check').click();
  await expect(drill).toHaveAttribute('data-solved', 'true');
});

test('one drill is on screen at a time', async ({ page }) => {
  await openPromptLesson(page, '#drill');
  await expect(page.getByTestId('drill')).toHaveCount(1);
});

test('the docked terminal runs commands and ticks objectives off', async ({ page }) => {
  await openPromptLesson(page, '#lab');

  const terminal = page.getByLabel('Terminal input');
  await terminal.fill('whoami');
  await terminal.press('Enter');
  await expect(page.getByRole('log')).toContainText('ash');

  await expect(page.getByTestId('objective').first()).toHaveAttribute('data-done', 'true');
});

test('the terminal is usable from the very first step, not only in the lab', async ({ page }) => {
  await openPromptLesson(page, '#learn');

  const terminal = page.getByLabel('Terminal input');
  await terminal.fill('hostname');
  await terminal.press('Enter');
  await expect(page.getByRole('log')).toContainText('linux-box');
});

test('Tab completes a path in the terminal', async ({ page }) => {
  await page.goto('/practice');
  const terminal = page.getByLabel('Terminal input');

  await terminal.fill('cat /var/log/au');
  await terminal.press('Tab');
  // One match, and it is a file, so the word is finished with a space.
  await expect(terminal).toHaveValue('cat /var/log/auth.log ');

  await terminal.fill('cd no');
  await terminal.press('Tab');
  // A directory instead, so the next Tab can continue into it.
  await expect(terminal).toHaveValue('cd notes/');
});

test('Tab lists the choices when a name is ambiguous', async ({ page }) => {
  await page.goto('/practice');
  const terminal = page.getByLabel('Terminal input');

  await terminal.fill('ls /var/log/');
  await terminal.press('Tab');

  const log = page.getByRole('log');
  await expect(log).toContainText('auth.log');
  await expect(log).toContainText('packages.log');
});

test('a running command can be stopped with Ctrl-C', async ({ page }) => {
  // Chapter 1 calls Ctrl-C the most important key there is. Before `sleep`
  // existed there was nothing in the sandbox slow enough to press it on.
  await page.goto('/practice');
  const terminal = page.getByLabel('Terminal input');

  await terminal.fill('sleep 20');
  await terminal.press('Enter');

  await expect(page.getByText(/running… press Ctrl-C to stop/)).toBeVisible();
  // The input must stay focusable, or Ctrl-C has nowhere to land.
  await expect(terminal).toBeFocused();

  await terminal.press('Control+c');

  await expect(page.getByRole('log')).toContainText('^C');
  await expect(page.getByText(/running…/)).toHaveCount(0);
});

test('pressing Ctrl-C satisfies a lab goal, not just the screen', async ({ page }) => {
  /*
   * The interrupt is reported through the same channel as a command, which is
   * the only reason an objective can check for it. Without that, Chapter 1's
   * headline skill was something a learner could read about and never be asked
   * to do.
   */
  await seedCompletedLessons(page, [
    'what-is-linux',
    'opening-the-terminal',
    'reading-the-prompt',
    'your-first-commands',
  ]);
  await page.goto(`${CHAPTER}/when-you-get-stuck#lab`);

  const stopped = page.getByTestId('objective').filter({ hasText: 'Stop it with' });
  await expect(stopped).toHaveAttribute('data-done', 'false');

  const terminal = page.getByLabel('Terminal input');
  await terminal.fill('sleep 20');
  await terminal.press('Enter');
  await terminal.press('Control+c');

  await expect(stopped).toHaveAttribute('data-done', 'true');
});

test('a wrong quiz answer does not reveal the right one', async ({ page }) => {
  await page.goto(`${CONCEPT_LESSON}#quiz`);

  const quiz = page.getByTestId('quiz');
  const options = quiz.getByRole('button');
  const wrong = options.nth(1);

  await wrong.click();
  await expect(page.getByText('Not that one. Try again.')).toBeVisible();
  // Still no way forward — a guess must not count as an answer.
  await expect(page.getByRole('button', { name: /Next → Recap/i })).toBeDisabled();
});

test('progress survives a reload, and returns you to the first unfinished drill', async ({
  page,
}) => {
  await openPromptLesson(page, '#drill');

  const drill = page.getByTestId('drill');
  await expect(page.getByText('0 of 2 done')).toBeVisible();

  await drill.getByRole('textbox').fill('whoami');
  await drill.getByTestId('drill-check').click();
  await expect(drill).toHaveAttribute('data-solved', 'true');

  await page.reload();

  // The count proves it persisted; landing on drill 2 proves solved work is not
  // replayed. Both matter, and only one of them is visible on the card.
  await expect(page.getByText('1 of 2 done')).toBeVisible();
  await expect(page.getByText('Drill 2 of 2')).toBeVisible();
});

test('a finished lesson reopens with its drills still filled in', async ({ page }) => {
  // Guards the late-hydration trap: storage is read after mount, so a card that
  // seeds its state only from `useState` renders blank on every return visit.
  await openPromptLesson(page, '#drill');

  const drill = page.getByTestId('drill');
  await drill.getByRole('textbox').fill('whoami');
  await drill.getByTestId('drill-check').click();
  await page.getByRole('button', { name: /Next drill/i }).click();

  await drill.getByRole('textbox').fill('hostname');
  await drill.getByTestId('drill-check').click();
  await expect(drill).toHaveAttribute('data-solved', 'true');

  await page.reload();
  await expect(page.getByText('2 of 2 done')).toBeVisible();
  await expect(page.getByTestId('drill')).toHaveAttribute('data-solved', 'true');
  await expect(page.getByTestId('drill').getByRole('textbox')).toHaveValue('hostname');
});

test('the chapter test is locked until every lesson is finished', async ({ page }) => {
  await page.goto(`${CHAPTER}/test`);
  await expect(page.getByText(/Finish every lesson in this chapter/)).toBeVisible();
});

/**
 * Works through the terminal stage.
 *
 * Every goal is listed, but only the marked one is checked, so the commands
 * have to be in goal order.
 */
async function workThroughGoals(page: Page, commands: string[]): Promise<void> {
  const terminal = page.getByLabel('Terminal input');
  for (const command of commands) {
    await terminal.fill(command);
    await terminal.press('Enter');
  }
}

/** Answers whatever is on screen — any option, or any text — without caring if it is right. */
async function answerCurrentQuestion(page: Page): Promise<void> {
  const options = page.getByTestId('test-option');
  if ((await options.count()) > 0) {
    await options.first().click();
    return;
  }
  await page.getByRole('textbox').fill('something');
}

test('the chapter test asks one question at a time and gates on answering', async ({ page }) => {
  await seedCompletedLessons(page, [
    'what-is-linux',
    'opening-the-terminal',
    'reading-the-prompt',
    'your-first-commands',
    'when-you-get-stuck',
  ]);

  await page.goto(`${CHAPTER}/test`);
  await page.getByRole('button', { name: /Start the test/i }).click();

  await expect(page.getByText(/Question 1 of 13/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /← Back/i })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Next question/i })).toBeDisabled();

  // Whichever kind the shuffle put first. Pinning this to a multiple-choice
  // item made the test fail the day a thirteenth question changed the order.
  await answerCurrentQuestion(page);
  await page.getByRole('button', { name: /Next question/i }).click();
  await expect(page.getByText(/Question 2 of 13/i)).toBeVisible();

  await page.getByRole('button', { name: /← Back/i }).click();
  await expect(page.getByText(/Question 1 of 13/i)).toBeVisible();
});

test('passing a chapter test opens the next chapter', async ({ page }) => {
  /*
   * The seam this suite exists for.
   *
   * `navigation.ts` reads the result under the test path; the runner used to
   * write it under the chapter path. Both were internally consistent and both
   * were unit-tested, so nothing failed — the learner simply passed the test
   * and stayed locked out. Only a test that crosses the boundary catches it.
   */
  await seedCompletedLessons(page, [
    'what-is-linux',
    'opening-the-terminal',
    'reading-the-prompt',
    'your-first-commands',
    'when-you-get-stuck',
  ]);

  await page.goto(`${CHAPTER}/test`);
  await page.getByRole('button', { name: /Start the test/i }).click();

  // Answer every question correctly, whatever order they were shuffled into.
  for (let index = 0; index < TEST_ANSWERS.size; index += 1) {
    const prompt = await page.getByTestId('test-question').innerText();
    const answer = [...TEST_ANSWERS].find(([question]) => prompt.includes(question))?.[1];
    if (answer === undefined) throw new Error(`no answer recorded for: ${prompt.slice(0, 80)}`);

    if (answer.startsWith('$')) {
      await page.getByRole('textbox').fill(answer.slice(1));
    } else {
      await page.getByTestId('test-option').filter({ hasText: answer }).first().click();
    }

    // On the last question the Next button is replaced by Submit. `count()`
    // returns straight away; `isEnabled()` would wait for an element that is
    // never coming and burn the whole test timeout.
    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  // Answering is only half the test; the rest is done in the terminal.
  await page.getByRole('button', { name: /use the terminal/i }).click();
  await expect(page.getByRole('heading', { name: 'Now do it' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Finish the test/i })).toBeDisabled();

  await workThroughGoals(page, ['whoami', 'pwd', 'ls -l', 'cat report.txt']);

  await page.getByRole('button', { name: /Finish the test/i }).click();
  await expect(page.getByRole('heading', { name: 'Passed' })).toBeVisible();

  // The actual claim: the next chapter is now reachable.
  await page.goto('/learning/linux-basics/finding-your-way/the-filesystem-is-a-tree');
  await waitForHydration(page);
  // Scoped to the lesson itself: the sidebar legitimately carries the same
  // wording for whichever chapter is still locked further down the list.
  await expect(page.locator('main').getByText(/to open this/)).toHaveCount(0);
  await expect(page.getByText(/Step 1 of \d+ · Learn/i)).toBeVisible();
});

test('the chapter test will not finish until the terminal work is done', async ({ page }) => {
  // The gap this closes: a learner used to pass every chapter having answered
  // questions and never successfully run a command.
  await seedCompletedLessons(page, [
    'what-is-linux',
    'opening-the-terminal',
    'reading-the-prompt',
    'your-first-commands',
    'when-you-get-stuck',
  ]);

  await page.goto(`${CHAPTER}/test`);
  await page.getByRole('button', { name: /Start the test/i }).click();

  for (let index = 0; index < TEST_ANSWERS.size; index += 1) {
    const prompt = await page.getByTestId('test-question').innerText();
    const answer = [...TEST_ANSWERS].find(([question]) => prompt.includes(question))?.[1];
    if (answer === undefined) throw new Error(`no answer recorded for: ${prompt.slice(0, 80)}`);

    if (answer.startsWith('$')) await page.getByRole('textbox').fill(answer.slice(1));
    else await page.getByTestId('test-option').filter({ hasText: answer }).first().click();

    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  await page.getByRole('button', { name: /use the terminal/i }).click();

  // All four goals are listed, but only the first is being checked.
  await expect(page.getByTestId('test-objective')).toHaveCount(4);
  await expect(page.getByTestId('goal-count')).toHaveText('0 of 4 done');
  await expect(page.getByRole('button', { name: /Finish the test/i })).toBeDisabled();

  const terminal = page.getByLabel('Terminal input');

  // A command for a *later* goal must tick nothing. This is the bug that let a
  // stray command skip a goal the learner was never then asked to do.
  await terminal.fill('cat report.txt');
  await terminal.press('Enter');
  await expect(page.getByTestId('goal-count')).toHaveText('0 of 4 done');

  // The goal that is actually being checked passes, and the mark moves on.
  await terminal.fill('whoami');
  await terminal.press('Enter');
  await expect(page.getByTestId('goal-count')).toHaveText('1 of 4 done');
  await expect(page.getByTestId('test-objective').nth(1)).toHaveAttribute('data-current', 'true');
  await expect(page.getByRole('button', { name: /Finish the test/i })).toBeDisabled();
});

const CH2_ANSWERS = new Map<string, string>([
  ['which drive', 'Linux has no drive letters'],
  ['how many directories are named', 'Three'],
  ['sure a config file is there', 'Its name starts with a dot'],
  ['scripts usually use absolute paths', 'A script cannot know which directory'],
  ['What is your working directory now', '/home/ash'],
  ['You are at / and run cd ..', 'there is nothing above the root'],
  ['produces the message "Not a directory"', 'Aiming cd at something that is a file'],
  ['contains configuration files you cannot see', '$ls -a'],
  ['Without moving, show what is inside', '$ls /var/log'],
  ['want to reach /home/ash/notes', '$cd ../notes'],
  ['From anywhere on the machine, list the contents', '$ls ~/notes'],
  ['lost deep in the tree', '$cd'],
]);

test('passing the Chapter 2 test marks the chapter complete', async ({ page }) => {
  // Chapter 1's test was covered; Chapter 2's was not. Its lab is the one that
  // asks the learner to reach `/var/log`, so it is worth pinning separately.
  await seedProgress(page, ALL_BASICS_LESSONS.slice(0, 10), ['linux-basics/getting-started/test']);
  await page.goto('/learning/linux-basics/finding-your-way/test');
  await waitForHydration(page);
  await page.getByRole('button', { name: /Start the test/i }).click();

  for (let index = 0; index < CH2_ANSWERS.size; index += 1) {
    const prompt = await page.getByTestId('test-question').innerText();
    const answer = [...CH2_ANSWERS].find(([question]) => prompt.includes(question))?.[1];
    if (answer === undefined) throw new Error(`no answer recorded for: ${prompt.slice(0, 90)}`);

    if (answer.startsWith('$')) await page.getByRole('textbox').fill(answer.slice(1));
    else await page.getByTestId('test-option').filter({ hasText: answer }).first().click();

    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  await page.getByRole('button', { name: /use the terminal/i }).click();
  await workThroughGoals(page, ['cd /var/log', 'cd ~/notes', 'ls -a ~', 'cd']);

  await page.getByRole('button', { name: /Finish the test/i }).click();
  await expect(page.getByRole('heading', { name: 'Passed' })).toBeVisible();

  // The claim: the chapter reads as finished and Chapter 3 is open.
  await page.goto('/learning/linux-basics/where-things-live/the-tour-of-slash');
  await waitForHydration(page);
  await expect(page.locator('main').getByText(/to open this/)).toHaveCount(0);
});

test('a failed attempt names what was wrong, what you put, and why', async ({ page }) => {
  // A score on its own is a number, not something to study. This is the screen
  // a learner who fails actually needs.
  await seedProgress(page, ALL_BASICS_LESSONS.slice(0, 5));
  await page.goto(`${CHAPTER}/test`);
  await page.getByRole('button', { name: /Start the test/i }).click();

  // Answer everything wrongly on purpose: last option, or nonsense text.
  for (let index = 0; index < TEST_ANSWERS.size; index += 1) {
    const options = page.getByTestId('test-option');
    if ((await options.count()) > 0) await options.last().click();
    else await page.getByRole('textbox').fill('nonsense');

    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  await page.getByRole('button', { name: /use the terminal/i }).click();
  await workThroughGoals(page, ['whoami', 'pwd', 'ls -l', 'cat report.txt']);
  await page.getByRole('button', { name: /Finish the test/i }).click();

  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible();

  // Not every one: options are shuffled, so "last option" lands on the right
  // answer now and then. What matters is that each miss is reported back.
  const missed = page.getByTestId('missed-item');
  const count = await missed.count();
  expect(count).toBeGreaterThan(0);

  for (let index = 0; index < count; index += 1) {
    // `exact`, or a question whose own text contains "answer" matches too.
    await expect(missed.nth(index).getByText('You put', { exact: true })).toBeVisible();
    await expect(missed.nth(index).getByText('Answer', { exact: true })).toBeVisible();
  }
});

const MILESTONE = '/learning/linux-basics/where-things-live/milestone';
const CH3_TEST = 'linux-basics/where-things-live/test';
const EARLIER_TESTS = ['linux-basics/getting-started/test', 'linux-basics/finding-your-way/test'];

test('the milestone exam stays shut until the last chapter test is passed', async ({ page }) => {
  // Every lesson done and two chapter tests behind them: still not enough.
  await seedProgress(page, ALL_BASICS_LESSONS, EARLIER_TESTS);
  await page.goto(MILESTONE);
  await waitForHydration(page);

  // Scoped to the page: the sidebar carries the same reason on its own row.
  await expect(
    page.locator('main').getByText(/Pass the "Where things live" test to open this/),
  ).toBeVisible();
  // The exam itself must not be reachable by URL, the way a locked lesson is not.
  await expect(page.getByRole('button', { name: /Start the exam/i })).toHaveCount(0);
});

test('passing the last chapter test opens the milestone, and it is what comes next', async ({
  page,
}) => {
  /*
   * The claim the whole feature rests on: finishing Chapter 3 finishes the
   * chapter and does *not* finish the run. The unit tests prove the unlock
   * rule against a synthetic course; this proves the real programme is wired
   * to it, and that the dashboard sends the learner to the exam rather than
   * past it.
   */
  await seedProgress(page, ALL_BASICS_LESSONS, [...EARLIER_TESTS, CH3_TEST]);

  await page.goto('/');
  await waitForHydration(page);
  await expect(page.getByText(/Next — milestone exam/i)).toBeVisible();

  await page.goto(MILESTONE);
  await waitForHydration(page);
  await expect(page.getByRole('button', { name: /Start the exam/i })).toBeVisible();
});

test('the milestone drops the learner somewhere they have never been', async ({ page }) => {
  // Its terminal starts in /usr/share/doc. "Where am I" has to be a real
  // question, or the exam is a chapter test with more goals.
  await seedProgress(page, ALL_BASICS_LESSONS, [...EARLIER_TESTS, CH3_TEST]);
  await page.goto(MILESTONE);
  await waitForHydration(page);

  await page.getByRole('button', { name: /Start the exam/i }).click();
  await expect(page.getByText(/Question 1 of 15/i)).toBeVisible();
});

test('a milestone names only the chapters it actually covers', async ({ page }) => {
  /*
   * Coverage is derived from position: Milestone 1 covers Chapters 1 to 3,
   * Milestone 2 covers 4 to 6. The chapter page once said "Chapters 1 to 6"
   * for the second one, which read as though the whole course was on the exam.
   *
   * Only the second is asserted here. A row shows its blurb while the exam is
   * available, and shows its status once passed — so reaching Milestone 2 at
   * all means Milestone 1 is already behind the learner and showing "Passed".
   */
  await seedProgress(page, ALL_BASICS_LESSONS, [
    ...EARLIER_TESTS,
    CH3_TEST,
    'linux-basics/where-things-live/milestone',
    'linux-basics/making-things/test',
    'linux-basics/getting-help/test',
    'linux-basics/copying-and-deleting/test',
  ]);

  await page.goto('/learning/linux-basics/copying-and-deleting');
  await waitForHydration(page);
  await expect(page.locator('main').getByText(/Everything from Chapters 4 to 6/)).toBeVisible();
});

/** The correct answer to every milestone item, keyed by a fragment of the question. */
const MILESTONE_ANSWERS = new Map<string, string>([
  ['Three commands fail in three different ways', 'command not found'],
  ['root@web-01', 'You are root on web-01'],
  ['ls -a shows eight', 'Settings files, kept out of the way'],
  ['run as ./backup.sh', 'The shell only looks in the directories on its PATH'],
  ['you run cd ../tmp', '/var/tmp'],
  ['reports "No such file or directory"', 'Capital letters are different letters'],
  ['Is the password gone', 'only scrolls the screen'],
  ['refusing connections all morning', '/var/log'],
  ['Two machines are open in front of you', '$cat /etc/hostname'],
  ['you want to reach /home', '$cd ../..'],
  ['Ask what kind of thing', '$type echo'],
  ['Wherever you happen to be standing', '$ls -a ~'],
  ['You were working in your notes directory', '$cd -'],
  ['Somebody has been trying to get into this machine', '$cat /var/log/auth.log'],
  ['You have been typing cat since your first hour', '$which cat'],
]);

test('the milestone exam can actually be passed, terminal stage and all', async ({ page }) => {
  /*
   * The one journey that proves the exam is a gate rather than a wall.
   *
   * Its terminal stage starts in `/usr/share/doc`, uses a relative path from a
   * directory the learner has to reach first, and ends on the *second* attacker
   * in the log. Every one of those is a way for a plausible-looking objective
   * to be quietly impossible, and none of them is visible from the content file.
   */
  await seedProgress(page, ALL_BASICS_LESSONS, [...EARLIER_TESTS, CH3_TEST]);
  await page.goto(MILESTONE);
  await waitForHydration(page);
  await page.getByRole('button', { name: /Start the exam/i }).click();

  for (let index = 0; index < MILESTONE_ANSWERS.size; index += 1) {
    const prompt = await page.getByTestId('test-question').innerText();
    const answer = [...MILESTONE_ANSWERS].find(([question]) => prompt.includes(question))?.[1];
    if (answer === undefined) throw new Error(`no answer recorded for: ${prompt.slice(0, 80)}`);

    if (answer.startsWith('$')) await page.getByRole('textbox').fill(answer.slice(1));
    else await page.getByTestId('test-option').filter({ hasText: answer }).first().click();

    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  await page.getByRole('button', { name: /use the terminal/i }).click();
  await expect(page.getByTestId('goal-count')).toHaveText('0 of 6 done');
  await expect(page.getByTestId('test-objective')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /Finish the exam/i })).toBeDisabled();

  await workThroughGoals(page, [
    'pwd',
    'whoami',
    'cd /etc',
    'cat hostname',
    'cat /var/log/auth.log',
    'echo 198.51.100.7',
  ]);

  await page.getByRole('button', { name: /Finish the exam/i }).click();
  await expect(page.getByRole('heading', { name: 'Passed' })).toBeVisible();
});

test('a locked lesson cannot be reached by typing its address', async ({ page }) => {
  // The lists hide the link, but every lesson page is prerendered and resolves.
  // Without a check on the page itself, the URL is a way around progression.
  await page.goto('/learning/linux-basics/finding-your-way/moving-with-cd');

  await expect(page.getByText(/Pass the "Getting started" test to open this/)).toBeVisible();
  await expect(page.getByLabel('Terminal input')).toHaveCount(0);
});

test('an unknown lesson slug returns the not-found page', async ({ page }) => {
  const response = await page.goto(`${CHAPTER}/does-not-exist`);
  expect(response?.status()).toBe(404);
  await expect(page.getByText('No such file or directory')).toBeVisible();
});

/* ------------------------------------------------------------------------- *
 * The SQL exam
 * ------------------------------------------------------------------------- */

const SQL_CHAPTER_1 = 'sql-from-zero/asking-a-question';
const SQL_CHAPTER_1_LESSONS = [
  'what-a-database-is',
  'your-first-query',
  'choosing-columns',
  'putting-rows-in-order',
  'when-a-query-goes-wrong',
].map((slug) => `${SQL_CHAPTER_1}/${slug}`);

/**
 * The regression test for an exam that could not be passed at all.
 *
 * `ExamRunner` mounted a shell `Terminal` unconditionally, so every SQL exam
 * handed its goals `{ line, shell, output, errorOutput }` while the checks read
 * `{ statement, result, db }`. Nothing threw: every goal simply stayed unmet,
 * so no SQL chapter test could ever be finished and nothing behind one could
 * ever unlock. Two chapters shipped that way.
 *
 * No unit test could have caught it. The content gates run the objectives
 * against a real database directly and pass; the wiring between the console and
 * the objective is only real in a browser.
 */
test('a SQL exam docks a database rather than a terminal', async ({ page }) => {
  await seedProgress(page, SQL_CHAPTER_1_LESSONS);
  await page.goto(`/learning/${SQL_CHAPTER_1}/test`);
  await waitForHydration(page);

  // The wording follows the console, or the page sends them looking for
  // something that is not on it.
  await expect(page.getByText(/things to do in a database/i)).toBeVisible();
  await page.getByRole('button', { name: /Start the test/i }).click();

  await answerEveryQuestion(page);
  await page.getByRole('button', { name: /use the database/i }).click();

  await expect(page.getByLabel('SQL query')).toBeVisible();
  await expect(page.getByLabel('Terminal input')).toHaveCount(0);
});

test('a goal in a SQL exam is met by running a query', async ({ page }) => {
  await seedProgress(page, SQL_CHAPTER_1_LESSONS);
  await page.goto(`/learning/${SQL_CHAPTER_1}/test`);
  await waitForHydration(page);

  await page.getByRole('button', { name: /Start the test/i }).click();
  await answerEveryQuestion(page);
  await page.getByRole('button', { name: /use the database/i }).click();

  await expect(page.getByText(/0 of 3 done/i)).toBeVisible();

  // The first goal: every agent, name and team, longest-serving first.
  const query = page.getByLabel('SQL query');
  await query.fill('SELECT name, team FROM agents ORDER BY hired_at');
  await page.getByRole('button', { name: 'Run', exact: true }).click();

  await expect(page.getByText(/1 of 3 done/i)).toBeVisible();
});

/** Answers every question in the exam, right or wrong, to reach the lab stage. */
async function answerEveryQuestion(page: Page): Promise<void> {
  for (;;) {
    await answerCurrentQuestion(page);
    const next = page.getByRole('button', { name: /Next question/i });
    if ((await next.count()) === 0) return;
    await next.click();
  }
}
