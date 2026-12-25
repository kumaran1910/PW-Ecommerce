import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { account } from './data/test-data';
import { AuthPage } from './pages/auth.page';

const authFile = resolve(__dirname, '../playwright/.auth/user.json');

test('create a new account and save an API-authenticated storage state', async ({ page, request }) => {
  // Create the account through the user-facing signup flow first.
  await new AuthPage(page).signup(account);

  // The login form requires a session CSRF token, so request the form before posting credentials.
  const loginPage = await request.get('/login');
  await expect(loginPage).toBeOK();
  const loginHtml = await loginPage.text();
  const csrfToken = loginHtml.match(/name="csrfmiddlewaretoken" value="([^"]+)"/)?.[1];
  if (!csrfToken) {
    throw new Error('Could not find the CSRF token required for API login.');
  }

  const loginResponse = await request.post('/login', {
    form: {
      csrfmiddlewaretoken: csrfToken,
      email: account.email,
      password: account.password,
    },
    headers: { referer: 'https://automationexercise.com/login' },
  });
  await expect(loginResponse).toBeOK();
  expect(await loginResponse.text()).toContain('Logged in as');

  // Save the API context's cookies for browser projects that depend on this setup.
  await mkdir(dirname(authFile), { recursive: true });
  await request.storageState({ path: authFile });
});
