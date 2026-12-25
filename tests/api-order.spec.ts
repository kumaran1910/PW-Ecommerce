import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { account, pantsProducts, paymentData } from './data/test-data';

const authFile = resolve(__dirname, '../playwright/.auth/user.json');

test("place an order for three men's pants using API requests only", async ({ playwright }) => {
  const api = await playwright.request.newContext({
    baseURL: 'https://automationexercise.com',
    storageState: authFile,
  });

  try {
    // Remove any existing cart items so the review covers only these three products.
    const initialCartResponse = await api.get('/view_cart');
    await expect(initialCartResponse).toBeOK();
    const initialCartHtml = await initialCartResponse.text();
    const existingProductIds = [...initialCartHtml.matchAll(/id=["']product-(\d+)["']/g)]
      .map(([, productId]) => productId)
      .filter((productId): productId is string => productId !== undefined);

    for (const productId of existingProductIds) {
      await expect(await api.get(`/delete_cart/${productId}`)).toBeOK();
    }

    // Add each item through the same HTTP route used by the site's cart controls.
    for (const product of pantsProducts) {
      await expect(await api.get(`/add_to_cart/${product.id}`)).toBeOK();
    }

    const cartResponse = await api.get('/view_cart');
    await expect(cartResponse).toBeOK();
    const cartHtml = await cartResponse.text();
    const cartRows = cartHtml.match(/<tr[^>]*id=["']product-\d+["'][^>]*>/g) ?? [];
    expect(cartRows).toHaveLength(pantsProducts.length);

    for (const product of pantsProducts) {
      expect(cartHtml).toContain(`id="product-${product.id}"`);
      expect(cartHtml).toContain(product.name);
    }

    // Review the order via HTTP and verify account address and selected products.
    const checkoutResponse = await api.get('/checkout');
    await expect(checkoutResponse).toBeOK();
    const checkoutHtml = await checkoutResponse.text();
    expect(checkoutHtml).toContain(account.address);
    expect(checkoutHtml).toContain(account.city);
    for (const product of pantsProducts) {
      expect(checkoutHtml).toContain(product.name);
    }

    // The site's Place Order link opens /payment; submit its CSRF-protected form directly.
    const paymentPage = await api.get('/payment');
    await expect(paymentPage).toBeOK();
    const paymentHtml = await paymentPage.text();
    const csrfToken = paymentHtml.match(/name="csrfmiddlewaretoken" value="([^"]+)"/)?.[1];
    if (!csrfToken) {
      throw new Error('Could not find the CSRF token required for payment submission.');
    }

    const orderResponse = await api.post('/payment', {
      form: {
        csrfmiddlewaretoken: csrfToken,
        name_on_card: paymentData.nameOnCard,
        card_number: paymentData.cardNumber,
        cvc: paymentData.cvc,
        expiry_month: paymentData.expiryMonth,
        expiry_year: paymentData.expiryYear,
      },
      headers: { referer: 'https://automationexercise.com/payment' },
    });
    await expect(orderResponse).toBeOK();
    const confirmationHtml = await orderResponse.text();
    expect(confirmationHtml).toContain('Order Placed!');
    expect(confirmationHtml).toContain('Your order has been confirmed!');
  } finally {
    await api.dispose();
  }
});
