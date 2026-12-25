import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { HomePage } from '../pages/home.page';
import { PaymentPage } from '../pages/payment.page';
import { ProductsPage } from '../pages/products.page';

// Declare page-object fixtures so each test can request the pages it needs.
type Pages = {
  homePage: HomePage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
};

// Wrap Playwright's per-test page fixture with reusable page-object instances.
export const test = base.extend<Pages>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
});

// Re-export expect so specs import test and assertions from this fixture module.
export { expect };
