import { test } from './fixtures/test';
import { account, categoryOrders, mensTshirtsUnder1000 } from './data/test-data';

// Each data row becomes a separate category-specific end-to-end purchase test.
for (const order of categoryOrders) {
  test(`place an order for two ${order.name.toLowerCase()} products`, async ({
    homePage,
    productsPage,
    cartPage,
    checkoutPage,
    paymentPage,
  }) => {
    // Confirm authentication and remove leftovers before building this test's cart.
    await homePage.expectLoggedInAs(account.name);
    await cartPage.clear();
    await productsPage.addProducts(order.categoryId, order.products);

    // Verify the selected products remain in both the cart and checkout review.
    const productNames = order.products.map((product) => product.name);
    await cartPage.expectProducts(productNames);
    await cartPage.proceedToCheckout();

    await checkoutPage.expectDeliveryAddress(account.address, account.city);
    await checkoutPage.expectProducts(productNames);
    await checkoutPage.placeOrder();
    await paymentPage.completeOrder();
  });
}

test('add men t-shirts below Rs. 1000 and reach checkout', async ({
  homePage,
  productsPage,
  cartPage,
  checkoutPage,
}) => {
  await homePage.expectLoggedInAs(account.name);
  await cartPage.clear();
  await productsPage.addProducts(3, mensTshirtsUnder1000);

  const productNames = mensTshirtsUnder1000.map((product) => product.name);
  await cartPage.expectProducts(productNames);
  await cartPage.proceedToCheckout();

  await checkoutPage.expectDeliveryAddress(account.address, account.city);
  await checkoutPage.expectProducts(productNames);
});
