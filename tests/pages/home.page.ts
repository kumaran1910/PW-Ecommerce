import { expect, type Page } from '@playwright/test';

// Home-page checks used to verify that saved authentication is active.
export class HomePage {
  constructor(private readonly page: Page) {}

  // Open the home page and confirm the header identifies the signed-in account.
  async expectLoggedInAs(name: string): Promise<void> {
    await this.page.goto('/');
    await expect(this.page.getByText(`Logged in as ${name}`)).toBeVisible();
  }
}
