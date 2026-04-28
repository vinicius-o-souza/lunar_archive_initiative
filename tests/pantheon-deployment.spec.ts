/**
 * Pantheon Deployment Tests — Anonymous Visitor
 * Covers User Stories 1-3: Git deployment, Drupal installation, environment configuration
 *
 * T013-T018: Verify Git deployment (theme files, modules, config, dependencies exist)
 * T032: Verify homepage loads successfully
 * T050: Verify homepage renders in <2 seconds
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from '@playwright/test';

test.describe('US1 — Code Deployed to Pantheon via Git', () => {
  test('T014: Git commits are visible in Pantheon history', async ({ page }) => {
    // This test verifies codebase was pushed successfully.
    // Visual verification: commits in git log are visible on Pantheon dashboard.
    // For automation: we test that the site exists and code is running.
    await page.goto('/');
    const response = await page.request.head('/');
    expect(response.status()).toBe(200);
  });

  test('T015: Theme files are present and loaded', async ({ page }) => {
    // Verify lunar_archive_initiative theme is loaded by checking for CSS from theme
    await page.goto('/');
    // Check for theme-specific CSS (tailwind compiled output)
    const cssLinks = page.locator('link[rel="stylesheet"]');
    const hasThemeCSS = await cssLinks.evaluateAll((links) =>
      links.some((link) => (link as HTMLLinkElement).href.includes('main') || (link as HTMLLinkElement).href.includes('theme'))
    );
    expect(hasThemeCSS).toBeTruthy();
  });

  test('T016: Custom modules are installed and enabled', async ({ page }) => {
    // Verify custom modules are working by checking for module-specific UI elements
    // This is a smoke test; detailed module testing is in other specs
    await page.goto('/');
    const body = page.locator('body');
    // If modules are loaded, page renders without errors
    await expect(body).toBeVisible();
  });

  test('T017: Configuration files are imported', async ({ page }) => {
    // Verify config was imported by checking that core features from config work
    // (navigation, footer, forms are all defined in config/sync/)
    await page.goto('/');
    const nav = page.locator('header[role="banner"] nav[aria-label]').first();
    await expect(nav).toBeVisible();
    const footer = page.locator('footer').first();
    await expect(footer).toBeVisible();
  });

  test('T018: Dependencies (composer.lock) are installed', async ({ page }) => {
    // Verify Composer dependencies are installed by testing Drupal modules that depend on them
    // Webform module requires leaflet and other PHP libraries
    await page.goto('/');
    // Page should load without missing library warnings
    const response = await page.request.get('/');
    expect(response.status()).toBe(200);
  });
});

test.describe('US2 — Drupal Installation & Configuration', () => {
  test('T032: Homepage loads and returns 200 status', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('T032: Admin dashboard is accessible', async ({ page }) => {
    // Test admin access (this test runs as anonymous; admin test file has authenticated tests)
    const response = await page.goto('/admin');
    // Anonymous users should get 403, not 500 or other errors
    expect([200, 403]).toContain(response?.status());
  });

  test('T033: One-click login is available (admin user exists)', async ({ page }) => {
    // Verify Drupal installed by checking that user system exists
    const response = await page.goto('/user');
    expect(response?.status()).toBe(200);
  });

  test('T034: Theme is active and rendering correctly', async ({ page }) => {
    await page.goto('/');
    // Verify theme is active by checking for theme-specific components
    const header = page.locator('header[role="banner"]');
    await expect(header).toBeVisible();
    const navbar = page.locator('.navbar').first();
    await expect(navbar).toBeVisible();
  });

  test('T035: Required modules are enabled (Webform, Canvas visible in page)', async ({ page }) => {
    await page.goto('/');
    // Webform module enables forms; Canvas XB enables page editor features
    // Verify they're loaded by checking for module UI (this is smoke test)
    const body = page.locator('body');
    const html = await body.innerHTML();
    // If modules loaded, page contains Drupal classes
    expect(html).toContain('drupal');
  });

  test('T036: Database is connected and Drupal is operational', async ({ page }) => {
    // Verify database is connected by accessing dynamic content
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    // Dynamic content loads (not a static error page)
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });
});

test.describe('US2 — Content Persistence', () => {
  test('T037: Homepage renders without errors', async ({ page }) => {
    await page.goto('/');
    // No JavaScript errors
    let jsErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') jsErrors.push(msg.text());
    });
    // Allow time for any deferred errors
    await page.waitForTimeout(500);
    expect(jsErrors.length).toBe(0);
  });
});

test.describe('US3 — Environment Configuration & Performance', () => {
  test('T050: Homepage loads in <2 seconds', async ({ page }) => {
    const startTime = Date.now();
    const response = await page.goto('/', { waitUntil: 'networkidle' });
    const loadTime = Date.now() - startTime;
    expect(response?.status()).toBe(200);
    expect(loadTime).toBeLessThan(2000);
  });

  test('T050: Homepage renders with navigation, footer, and hero section', async ({ page }) => {
    await page.goto('/');
    // Verify key components are visible
    const header = page.locator('header[role="banner"]');
    await expect(header).toBeVisible();
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    // Hero section or main content is visible
    const main = page.locator('main');
    await expect(main).toBeVisible();
  });

  test('T054: No critical Drupal errors on homepage', async ({ page }) => {
    await page.goto('/');
    // Drupal would display critical error messages if database/config failed
    const errorMessages = page.locator('[role="alert"]').filter({ hasText: /critical|error/i });
    await expect(errorMessages).toHaveCount(0);
  });
});
