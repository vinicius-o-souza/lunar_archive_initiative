/**
 * Utility Pages tests — anonymous visitor.
 * Covers US1 WCAG 2.1 AA scenarios for Canvas-built utility pages.
 *
 * Uses /terms-service as the reference utility page (the only published
 * page node). All tests run as an unauthenticated visitor.
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from '@playwright/test';

const UTILITY_PAGE_URL = '/terms-service';

// ─── Basic rendering ──────────────────────────────────────────────────────────

test.describe('utility page — anonymous visitor', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(UTILITY_PAGE_URL);
  });

  test('site header is visible', async ({ page }) => {
    await expect(page.locator('header[role="banner"]')).toBeVisible();
  });

  test('site footer is visible', async ({ page }) => {
    await expect(page.locator('.site-footer')).toBeVisible();
  });

  test('h1 heading is present', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
  });

  test('breadcrumb navigation is present', async ({ page }) => {
    await expect(page.locator('nav[aria-label="breadcrumb"]')).toBeVisible();
  });

  test('Canvas section wrapper (lai-section) is present', async ({ page }) => {
    await expect(page.locator('section.lai-section')).toBeVisible();
  });
});

// ─── Mobile responsiveness ────────────────────────────────────────────────────

test.describe('utility page — mobile viewport (375px)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(UTILITY_PAGE_URL);
  });

  test('header is visible at 375px', async ({ page }) => {
    await expect(page.locator('header[role="banner"]')).toBeVisible();
  });

  test('h1 heading is visible at 375px', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
  });

  test('footer is visible at 375px', async ({ page }) => {
    await expect(page.locator('.site-footer')).toBeVisible();
  });

  test('Canvas section does not overflow 375px viewport width', async ({ page }) => {
    const section = page.locator('section.lai-section');
    await expect(section).toBeVisible();
    const box = await section.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(375 + 2); // 2px tolerance
  });
});

// ─── WCAG 2.1 AA — keyboard navigation ───────────────────────────────────────

test.describe('utility page — WCAG 2.1 AA keyboard navigation', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(UTILITY_PAGE_URL);
  });

  test('at least one focusable link exists on the page', async ({ page }) => {
    const links = page.locator('a[href]');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });

  test('first focusable link receives keyboard focus via Tab', async ({ page }) => {
    // Tab from body to the first interactive element
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toBeVisible();
  });

  test('breadcrumb links are keyboard-focusable', async ({ page }) => {
    const breadcrumbLink = page.locator('nav[aria-label="breadcrumb"] a').first();
    await breadcrumbLink.focus();
    await expect(breadcrumbLink).toBeFocused();
  });

  test('nav links in the site header are keyboard-reachable', async ({ page }) => {
    const navLink = page.locator('header[role="banner"] a').first();
    await navLink.focus();
    await expect(navLink).toBeFocused();
  });
});
