import { test } from './fixtures/test';
import { account } from './data/test-data';

// Verify the storage state produced by setup signs the browser in as the new user.
test('log in with the newly created account using saved API storage state', async ({ homePage }) => {
  await homePage.expectLoggedInAs(account.name);
});
