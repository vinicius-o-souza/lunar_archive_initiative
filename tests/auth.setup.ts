/**
 * Authentication setup for Playwright.
 * Logs in as Drupal admin once and saves the session to tests/.auth/admin.json.
 * All admin tests reuse this session — no repeated logins.
 *
 * Credentials are read from environment variables:
 *   DRUPAL_ADMIN_USER  (default: admin)
 *   DRUPAL_ADMIN_PASS  (default: admin)
 */
import { test as setup, expect } from '@playwright/test';
import path from 'path';

const ADMIN_FILE = path.join(__dirname, '.auth/admin.json');

setup('authenticate as admin', async ({ page }) => {
  const username = process.env.DRUPAL_ADMIN_USER ?? 'admin';
  const password = process.env.DRUPAL_ADMIN_PASS ?? 'admin';

  await page.goto('/user/login');

  await page.getByLabel('Username').fill(username);
  await page.locator('input[name="pass"]').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();

  // Confirm login succeeded — Drupal redirects to /user/<uid> or /admin
  await expect(page).not.toHaveURL(/\/user\/login/);

  await page.context().storageState({ path: ADMIN_FILE });
});
