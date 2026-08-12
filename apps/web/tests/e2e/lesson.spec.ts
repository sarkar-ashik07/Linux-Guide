import { expect, test } from '@playwright/test';

/**
 * The journey that matters: a learner completes a lesson, and their progress is
 * still there when they come back. Everything else in the product is in service
 * of this working.
 */

const LESSON = '/learn/the-shell-and-the-prompt';

test('the dashboard lists the curriculum and links into it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Learn Linux by doing it' })).toBeVisible();
  await page
    .getByRole('link', { name: /The shell and the prompt/ })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(LESSON));
});

test('lesson prose is server-rendered for search engines', async ({ request }) => {
  // Fetched without JavaScript: the content must be in the HTML itself.
  const response = await request.get(LESSON);
  const html = await response.text();
  expect(html).toContain('The shell and the prompt');
  // Prose and the command table are server components; both must be in the
  // HTML itself, not injected by the client bundle.
  expect(html).toContain('Before anything else');
  expect(html).toContain('Print the working directory');
  expect(html).toContain('application/ld+json');
});

test('a drill accepts the right answer and rejects a wrong one', async ({ page }) => {
  await page.goto(LESSON);
  const drill = page.getByTestId('drill').first();

  await drill.getByRole('textbox').fill('id');
  await drill.getByTestId('drill-check').click();
  await expect(drill.getByText('Not quite')).toBeVisible();
  await expect(drill).toHaveAttribute('data-solved', 'false');

  await drill.getByRole('textbox').fill('whoami');
  await drill.getByTestId('drill-check').click();
  await expect(drill).toHaveAttribute('data-solved', 'true');
});

test('the sandbox runs real commands and ticks objectives off', async ({ page }) => {
  await page.goto(LESSON);
  const terminal = page.getByLabel('Terminal input');

  await terminal.fill('whoami');
  await terminal.press('Enter');
  await expect(page.getByRole('log')).toContainText('ash');

  await expect(page.getByTestId('objective').first()).toHaveAttribute('data-done', 'true');
});

test('an unknown command reports command not found', async ({ page }) => {
  await page.goto('/sandbox');
  const terminal = page.getByLabel('Terminal input');
  await terminal.fill('frobnicate');
  await terminal.press('Enter');
  await expect(page.getByRole('log')).toContainText('command not found');
});

test('progress survives a reload', async ({ page }) => {
  await page.goto(LESSON);
  const drill = page.getByTestId('drill').first();
  await drill.getByRole('textbox').fill('whoami');
  await drill.getByTestId('drill-check').click();
  await expect(drill).toHaveAttribute('data-solved', 'true');

  await page.reload();
  await expect(page.getByTestId('drill').first()).toHaveAttribute('data-solved', 'true');
});

test('an unknown lesson slug returns the not-found page', async ({ page }) => {
  const response = await page.goto('/learn/does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByText('No such file or directory')).toBeVisible();
});
