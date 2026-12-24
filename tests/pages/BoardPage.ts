import { expect, type Locator, type Page } from '@playwright/test';

export class BoardPage {
  constructor(private readonly page: Page) {}

  async openProject(name: string) {
    await this.page.getByRole('button', { name }).click();
    // The h1 at the top of the board shows which project is open.
    await expect(this.page.getByRole('heading', { level: 1, name })).toBeVisible();
  }

  /** Finds a task card, but only inside the given column. */
  taskInColumn(task: string, column: string): Locator {
    // Column headings include a count, e.g. "To Do (2)", so the name is not an exact match.
    const columnBox = this.page.getByRole('heading', { level: 2, name: column }).locator('..');
    return columnBox.getByRole('heading', { level: 3, name: task, exact: true }).locator('..');
  }

  /** All tags on a card. The app has no test IDs, so this uses the rounded tag style. */
  tagsOn(card: Locator): Locator {
    return card.locator('span.rounded-full');
  }
}
