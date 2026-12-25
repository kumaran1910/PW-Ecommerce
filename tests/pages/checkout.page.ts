import { expect, type Page } from '@playwright/test';

// Checkout-page assertions and order submission.
export class CheckoutPage {
  constructor(private readonly page: Page) {}

  // Verify delivery details are populated from the account created during setup.
  async expectDeliveryAddress(address: string, city: string): Promise<void> {
    await expect(this.page.locator('#address_delivery')).toContainText(address);
    await expect(this.page.locator('#address_delivery')).toContainText(city);
  }

  // Ensure the order review table still contains the selected products.
  async expectProducts(productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await expect(this.page.locator('#cart_info tbody tr').filter({ hasText: name })).toBeVisible();
    }
  }

  // Proceed from order review to the payment form.
  async placeOrder(): Promise<void> {
    await this.page.locator('.check_out').click();
  }
}
