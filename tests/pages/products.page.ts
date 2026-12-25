import { expect, type Page } from '@playwright/test';
import type { Product } from '../data/test-data';

// Product-category navigation and add-to-cart interactions.
export class ProductsPage {
  constructor(private readonly page: Page) {}

  // Add each requested item and dismiss its confirmation modal before continuing.
  async addProducts(categoryId: number, products: Product[]): Promise<void> {
    await this.page.goto(`/category_products/${categoryId}`);

    for (const product of products) {
      const card = this.page.locator('.product-image-wrapper')
        .filter({ hasText: product.name })
        .first();
      await expect(card).toBeVisible();
      await card.locator(`.productinfo a.add-to-cart[data-product-id="${product.id}"]`).click();
      await this.page.getByRole('button', { name: /continue shopping/i }).click();
    }
  }
}
