import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

// Browser tests reuse this file after the setup project writes signed-in cookies.
const authFile = resolve(__dirname, 'playwright/.auth/user.json');

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  // Keep the test runner focused on this project's test files.
  testDir: './tests',
  // Run tests sequentially because they share one account and cart.
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* The suite uses a shared authenticated server session, so keep orders sequential. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    // Let page objects navigate using paths relative to the website origin.
    baseURL: 'https://automationexercise.com',
    // Capture a trace on the first retry to help diagnose CI failures.
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'setup',
      // Create the user and save its authenticated storage state before browser tests.
      testMatch: /auth\.setup\.ts/,
      retries: 0,
      // Account creation can take longer than ordinary browser tests.
      timeout: 90_000,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      // Wait for setup and exclude the setup test from the browser suite.
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts|api\.spec\.ts|network-mock\.spec\.ts/,
      // Load saved cookies so browser tests start signed in.
      use: { ...devices['Desktop Chrome'], storageState: authFile },
    },
    {
      name: 'api',
      // Run the documented endpoint checks independently from browser-page tests.
      testMatch: /api\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: authFile },
    },
    {
      name: 'network-mock',
      // Keep the mocked-response test independent of account creation and authentication.
      testMatch: /network-mock\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    // {
    //   name: 'firefox',
    //   dependencies: ['setup'],
    //   testIgnore: /auth\.setup\.ts/,
    //   use: { ...devices['Desktop Firefox'], storageState: authFile },
    // },
    // {
    //   name: 'webkit',
    //   dependencies: ['setup'],
    //   testIgnore: /auth\.setup\.ts/,
    //   use: { ...devices['Desktop Safari'], storageState: authFile },
    // },
  ],
});
