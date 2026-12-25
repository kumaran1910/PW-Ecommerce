import { expect, test, type APIResponse } from '@playwright/test';
import { apiAccount } from './data/test-data';

interface ApiResponse {
  responseCode: number;
  message?: string;
  products?: Array<{ id: number; name: string }>;
  brands?: Array<{ id: number; brand: string }>;
  user?: { email?: string; name?: string };
}

interface HtmlResponseFallback {
  status: number;
  bodyPattern?: RegExp;
}

function isApiResponse(value: unknown): value is ApiResponse {
  return typeof value === 'object'
    && value !== null
    && 'responseCode' in value
    && typeof value.responseCode === 'number';
}

async function expectResponseCode(
  response: APIResponse,
  expectedCode: number,
  htmlFallback?: HtmlResponseFallback,
): Promise<ApiResponse> {
  const responseText = await response.text();
  let parsedBody: unknown;

  try {
    // Parse the payload itself; this API sometimes labels JSON with a non-JSON content type.
    parsedBody = JSON.parse(responseText);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    const fallbackStatus = htmlFallback?.status ?? expectedCode;
    expect(response.status()).toBe(fallbackStatus);
    if (htmlFallback?.bodyPattern) {
      const visibleText = responseText.replace(/<[^>]*>/g, ' ');
      expect(visibleText).toMatch(htmlFallback.bodyPattern);
    }
    return { responseCode: expectedCode };
  }

  if (!isApiResponse(parsedBody)) {
    throw new Error(`Expected an API responseCode payload, received: ${responseText.slice(0, 200)}`);
  }

  expect(parsedBody.responseCode).toBe(expectedCode);
  return parsedBody;
}

test.describe('AutomationExercise API endpoints', () => {
  test('GET products list returns the catalog', async ({ request }) => {
    const response = await request.get('/api/productsList');
    const body = await expectResponseCode(response, 200);

    expect(body.products?.length).toBeGreaterThan(0);
  });

  test('POST products list is not supported', async ({ request }) => {
    const response = await request.post('/api/productsList');
    const body = await expectResponseCode(response, 405);

    expect(body.message).toContain('not supported');
  });

  test('GET brands list returns the brands', async ({ request }) => {
    const response = await request.get('/api/brandsList');
    const body = await expectResponseCode(response, 200);

    expect(body.brands?.length).toBeGreaterThan(0);
  });

  test('PUT brands list is not supported', async ({ request }) => {
    const response = await request.put('/api/brandsList');
    const body = await expectResponseCode(response, 405);

    expect(body.message).toContain('not supported');
  });

  test('search products returns matching catalog items', async ({ request }) => {
    const response = await request.post('/api/searchProduct', {
      form: { search_product: 'jean' },
    });
    const body = await expectResponseCode(response, 200);

    expect(body.products?.length).toBeGreaterThan(0);
    expect(body.products?.some((product) => /jean/i.test(product.name))).toBe(true);
  });

  test('search products requires a search term', async ({ request }) => {
    const response = await request.post('/api/searchProduct');
    const body = await expectResponseCode(response, 400);

    expect(body.message).toContain('search_product');
  });

  test('verifyLogin requires an email', async ({ request }) => {
    const response = await request.post('/api/verifyLogin', {
      form: { password: apiAccount.password },
    });
    const body = await expectResponseCode(response, 400);

    expect(body.message).toContain('email or password');
  });

  test('verifyLogin rejects invalid credentials', async ({ request }) => {
    const response = await request.post('/api/verifyLogin', {
      form: { email: 'missing-user@example.com', password: 'InvalidPassword123!' },
    });
    const body = await expectResponseCode(response, 404, {
      status: 200,
      bodyPattern: /user not found|email or password is incorrect/i,
    });
    if (body.message) {
      expect(body.message).toContain('User not found');
    }
  });

  test('DELETE verifyLogin is not supported', async ({ request }) => {
    const response = await request.delete('/api/verifyLogin', {
      form: { email: apiAccount.email, password: apiAccount.password },
    });
    const body = await expectResponseCode(response, 405);

    expect(body.message).toContain('not supported');
  });

  test('create, update, read, and delete an account', async ({ request }) => {
    const createResponse = await request.post('/api/createAccount', {
      form: {
        name: apiAccount.name,
        email: apiAccount.email,
        password: apiAccount.password,
        title: apiAccount.title,
        birth_date: apiAccount.birthDay,
        birth_month: apiAccount.birthMonth,
        birth_year: apiAccount.birthYear,
        firstname: apiAccount.firstName,
        lastname: apiAccount.lastName,
        company: apiAccount.company,
        address1: apiAccount.address,
        address2: '',
        country: apiAccount.country,
        zipcode: apiAccount.zipCode,
        state: apiAccount.state,
        city: apiAccount.city,
        mobile_number: apiAccount.mobileNumber,
      },
    });
    const createBody = await expectResponseCode(createResponse, 201);

    try {
      expect(createBody.message).toContain('User created');

      // Verify login with this account in the same worker that created it.
      const loginResponse = await request.post('/api/verifyLogin', {
        form: { email: apiAccount.email, password: apiAccount.password },
      });
      const loginBody = await expectResponseCode(loginResponse, 200);
      expect(loginBody.message).toContain('User exists');

      const updateResponse = await request.put('/api/updateAccount', {
        form: {
          name: 'Updated API Shopper',
          email: apiAccount.email,
          password: apiAccount.password,
          title: apiAccount.title,
          birth_date: apiAccount.birthDay,
          birth_month: apiAccount.birthMonth,
          birth_year: apiAccount.birthYear,
          firstname: apiAccount.firstName,
          lastname: apiAccount.lastName,
          company: apiAccount.company,
          address1: apiAccount.address,
          address2: '',
          country: apiAccount.country,
          zipcode: apiAccount.zipCode,
          state: apiAccount.state,
          city: apiAccount.city,
          mobile_number: apiAccount.mobileNumber,
        },
      });
      const updateBody = await expectResponseCode(updateResponse, 200);
      expect(updateBody.message).toContain('User updated');

      const detailResponse = await request.get('/api/getUserDetailByEmail', {
        params: { email: apiAccount.email },
      });
      const detailBody = await expectResponseCode(detailResponse, 200);
      expect(detailBody.user?.email).toBe(apiAccount.email);
      expect(detailBody.user?.name).toBe('Updated API Shopper');
    } finally {
      // Remove the API-created account even if update or lookup assertions fail.
      const deleteResponse = await request.delete('/api/deleteAccount', {
        form: { email: apiAccount.email, password: apiAccount.password },
      });
      const deleteBody = await expectResponseCode(deleteResponse, 200, { status: 200 });
      if (deleteBody.message) {
        expect(deleteBody.message).toContain('Account deleted');
      }

      // Confirm deletion even when the endpoint responds with an HTML page.
      const loginAfterDelete = await request.post('/api/verifyLogin', {
        form: { email: apiAccount.email, password: apiAccount.password },
      });
      await expectResponseCode(loginAfterDelete, 404, {
        status: 200,
        bodyPattern: /user not found|email or password is incorrect/i,
      });
    }
  });
});
