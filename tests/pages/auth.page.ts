import { expect, type Locator, type Page } from '@playwright/test';
import type { AccountData } from '../data/test-data';

// Encapsulates signup form interactions and account-created assertions.
export class AuthPage {
  constructor(private readonly page: Page) {}

  // Fill the registration form, submit it, and confirm the account is signed in.
  async signup(account: AccountData): Promise<void> {
    await this.page.goto('/login');
    await this.page.locator('[data-qa="signup-name"]').fill(account.name);
    await this.page.locator('[data-qa="signup-email"]').fill(account.email);
    await this.page.locator('[data-qa="signup-button"]').click();

    await expect(this.page.getByText('Enter Account Information')).toBeVisible();
    await this.page.locator(`#id_gender${account.title === 'Mr' ? '1' : '2'}`).check();
    await this.field('password').fill(account.password);
    await this.page.locator('select[name="days"]').selectOption(account.birthDay);
    await this.page.locator('select[name="months"]').selectOption(account.birthMonth);
    await this.page.locator('select[name="years"]').selectOption(account.birthYear);
    await this.field('first_name').fill(account.firstName);
    await this.field('last_name').fill(account.lastName);
    await this.field('company').fill(account.company);
    await this.field('address1').fill(account.address);
    await this.page.locator('select[name="country"]').selectOption({ label: account.country });
    await this.field('state').fill(account.state);
    await this.field('city').fill(account.city);
    await this.field('zipcode').fill(account.zipCode);
    await this.field('mobile_number').fill(account.mobileNumber);
    await this.page.locator('[data-qa="create-account"]').click();

    await expect(this.page.getByRole('heading', { name: 'Account Created!' })).toBeVisible();
    await this.page.locator('[data-qa="continue-button"]').click();
    await expect(this.page.getByText(`Logged in as ${account.name}`)).toBeVisible();
  }

  // Reuse a name-based locator for account-information inputs.
  private field(name: string): Locator {
    return this.page.locator(`input[name="${name}"]`);
  }
}
