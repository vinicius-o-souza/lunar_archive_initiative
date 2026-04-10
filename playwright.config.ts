import { defineConfig, devices } from '@playwright/test';

/**
 * Base URL resolves from environment variable (CI) or falls back to DDEV local URL.
 * Override with: BASE_URL=https://my-url npx playwright test
 */
const BASE_URL = process.env.BASE_URL ?? 'https://lunar-archive-initiative.ddev.site';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    /* Ignore DDEV self-signed certificate in local environments */
    ignoreHTTPSErrors: true,
  },

  projects: [
    /* Setup project: saves authenticated admin session to file */
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    /* Desktop browsers — anonymous visitor tests */
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: /.*\.admin\.spec\.ts/,
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
      testIgnore: /.*\.admin\.spec\.ts/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
      testIgnore: /.*\.admin\.spec\.ts/,
    },

    /* Mobile viewport — required for US1 hamburger toggle tests */
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
      dependencies: ['setup'],
      testIgnore: /.*\.admin\.spec\.ts/,
    },

    /* Admin tests — reuse saved admin session */
    {
      name: 'admin',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'tests/.auth/admin.json',
      },
      dependencies: ['setup'],
      testMatch: /.*\.admin\.spec\.ts/,
    },
  ],
});
