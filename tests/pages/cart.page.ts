import { expect, type Locator, type Page } from '@playwright/test';

// Cart operations and assertions shared by the category order scenarios.
export class CartPage {
  constructor(private readonly page: Page) {}

  // Remove existing cart items so this test starts with only its selected products.
  async clear(): Promise<void> {
    await this.page.goto('/view_cart');
    const deleteButtons = this.page.locator('.cart_quantity_delete');

    while (await deleteButtons.count() > 0) {
      const deleteButton = deleteButtons.first();
      const productId = await deleteButton.getAttribute('data-product-id');
      if (!productId) {
        throw new Error('Cart delete control is missing its product ID.');
      }

      await deleteButton.click();
      await expect(this.page.locator(`#product-${productId}`)).toHaveCount(0);
    }
  }

  // Confirm the cart contains exactly the expected products.
  async expectProducts(productNames: string[]): Promise<void> {
    await this.page.goto('/view_cart');
    const productRows = this.page.locator('#cart_info tbody tr[id^="product-"]');
    await expect(productRows).toHaveCount(productNames.length);

    for (const name of productNames) {
      await expect(productRows.filter({ hasText: name })).toHaveCount(1);
    }
  }

  // Continue to checkout from the cart.
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  // Keep the checkout control selector in one place for this page object.
  private get checkoutButton(): Locator {
    return this.page.locator('.check_out');
  }
}
