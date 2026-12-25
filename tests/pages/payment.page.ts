import { expect, type Page } from '@playwright/test';
import { paymentData } from '../data/test-data';

// Payment form submission and final order confirmation.
export class PaymentPage {
  constructor(private readonly page: Page) {}

  // Fill the practice payment form and assert the resulting confirmation page.
  async completeOrder(): Promise<void> {
    await this.page.locator('[data-qa="name-on-card"]').fill(paymentData.nameOnCard);
    await this.page.locator('[data-qa="card-number"]').fill(paymentData.cardNumber);
    await this.page.locator('[data-qa="cvc"]').fill(paymentData.cvc);
    await this.page.locator('[data-qa="expiry-month"]').fill(paymentData.expiryMonth);
    await this.page.locator('[data-qa="expiry-year"]').fill(paymentData.expiryYear);
    await this.page.locator('[data-qa="pay-button"]').click();
    await expect(this.page.getByRole('heading', { name: 'Order Placed!' })).toBeVisible();
    await expect(this.page.getByText(/your order has been confirmed/i)).toBeVisible();
  }
}
