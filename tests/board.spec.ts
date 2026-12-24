import { test, expect } from '@playwright/test';
import testCases from './data/testCases.json';
import user from './data/user.json';
import { BoardPage } from './pages/BoardPage';
import { LoginPage } from './pages/LoginPage';

for (const [index, { project, task, column, tags }] of testCases.entries()) {
  test(`Test ${index + 1}: "${task}" is in "${column}"`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const board = new BoardPage(page);
    const card = board.taskInColumn(task, column);

    await test.step('Step 1: Log in', async () => {
      await loginPage.login(user.username, user.password);
    });

    await test.step(`Step 2: Open "${project}"`, async () => {
      await board.openProject(project);
    });

    await test.step(`Step 3: Verify the column is "${column}"`, async () => {
      await expect(card).toBeVisible();
    });

    await test.step(`Step 4: Verify the tags are "${tags.join(', ')}"`, async () => {
      // Compares the full list, so a missing, wrong or extra tag fails the test.
      await expect(board.tagsOn(card)).toHaveText(tags);
    });
  });
}
