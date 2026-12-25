import { expect, test } from './fixtures/test';

const mockedProduct = {
  id: 9001,
  name: 'Mocked Cargo Trousers',
};

const mockedCartHtml = `<!doctype html>
<html lang="en">
  <body>
    <div id="cart_info">
      <table>
        <tbody>
          <tr id="product-${mockedProduct.id}">
            <td class="cart_description">
              <h4>${mockedProduct.name}</h4>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </body>
</html>`;

test('shows a mocked product in the cart from an intercepted network response', async ({
  page,
  cartPage,
}) => {
  // Replace the server-rendered cart response with a fixture containing a different product.
  await page.route('**/view_cart', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: mockedCartHtml,
    }),
  );

  await cartPage.expectProducts([mockedProduct.name]);
  await expect(page.locator(`#product-${mockedProduct.id}`)).toContainText(mockedProduct.name);
});
