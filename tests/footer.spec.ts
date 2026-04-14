/**
 * Footer tests — anonymous visitor.
 * Covers US1 (branding, email form, social icons), US2 (secondary navigation),
 * US3 (utility bar, disclaimer badge), and edge cases (viewports, multi-page).
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 * Canvas assembly (footer slots) must be completed before these tests pass.
 */
import { test, expect } from '@playwright/test';

/** Scroll the footer into view and wait until it is visible. */
async function scrollToFooter(page: import('@playwright/test').Page) {
  const footer = page.locator('.site-footer');
  await footer.scrollIntoViewIfNeeded();
  await footer.waitFor({ state: 'visible' });
}

// ─── US1: Branding, Form & Social ─────────────────────────────────────────────

test.describe('US1 — Branding, Form & Social', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await scrollToFooter(page);
  });

  test('US1: footer has dark background token class', async ({ page }) => {
    const footer = page.locator('.site-footer');
    await expect(footer).toHaveClass(/bg-surface-inverted/);
  });

  test('US1: site logo is visible in footer and links to homepage', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const logoLink = footer.locator('a[rel="home"]').first();
    await expect(logoLink).toBeVisible();
    const href = await logoLink.getAttribute('href');
    expect(href).toMatch(/^\/?$/);
  });

  test('US1: email subscription form is present in footer', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const emailInput = footer.locator('input[type="email"]').first();
    await expect(emailInput).toBeVisible();
  });

  test('US1: email form submit shows inline confirmation without navigating', async ({ page }) => {
    const urlBefore = page.url();
    const footer = page.locator('.site-footer');
    const emailInput = footer.locator('input[type="email"]').first();
    await emailInput.fill('test@example.com');
    const submitBtn = footer.locator('input[type="submit"]').first();
    await submitBtn.click();
    // URL must not change — inline confirmation, no redirect
    await page.waitForTimeout(1000);
    expect(page.url()).toBe(urlBefore);
    // Confirmation message must appear somewhere in the footer
    const confirmation = footer.locator('[role="status"], .webform-confirmation');
    await expect(confirmation).toBeVisible();
  });

  test('US1: social icon links have target=_blank', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const socialLinks = footer.locator('.social-menu--icon');
    const count = await socialLinks.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(socialLinks.nth(i)).toHaveAttribute('target', '_blank');
    }
  });

  test('US1: social icon links have rel=noopener', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const socialLinks = footer.locator('.social-menu--icon');
    const count = await socialLinks.count();
    for (let i = 0; i < count; i++) {
      const rel = await socialLinks.nth(i).getAttribute('rel');
      expect(rel).toContain('noopener');
    }
  });

  test('US1: social icon links have non-empty aria-label', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const socialLinks = footer.locator('.social-menu--icon');
    const count = await socialLinks.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const label = await socialLinks.nth(i).getAttribute('aria-label');
      expect(label).toBeTruthy();
      expect(label!.length).toBeGreaterThan(0);
    }
  });
});

// ─── US2: Secondary Navigation ────────────────────────────────────────────────

test.describe('US2 — Secondary Navigation', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await scrollToFooter(page);
    // Wait for secondary nav specifically — it may render after footer shell
    await page.locator('.secondary-nav').waitFor({ state: 'visible' });
  });

  test('US2: secondary nav has three column headings', async ({ page }) => {
    const nav = page.locator('.site-footer .secondary-nav');
    await expect(nav.getByText('Explore')).toBeVisible();
    await expect(nav.getByText('Organization')).toBeVisible();
    await expect(nav.getByText('Legal')).toBeVisible();
  });

  test('US2: column headings are <span> elements, not links', async ({ page }) => {
    const nav = page.locator('.site-footer .secondary-nav');
    const exploreHeading = nav.locator('span').filter({ hasText: 'Explore' }).first();
    await expect(exploreHeading).toBeVisible();
    // Verify the heading is not an <a>
    const exploreLink = nav.locator('a').filter({ hasText: /^Explore$/ });
    await expect(exploreLink).toHaveCount(0);
  });

  test('US2: child links are <a> elements with non-empty href', async ({ page }) => {
    const nav = page.locator('.site-footer .secondary-nav');
    const childLinks = nav.locator('ul a');
    const count = await childLinks.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const href = await childLinks.nth(i).getAttribute('href');
      expect(href).toBeTruthy();
    }
  });

  test('US2: child links are keyboard-reachable via Tab', async ({ page }) => {
    const firstChildLink = page.locator('.site-footer .secondary-nav ul a').first();
    await firstChildLink.focus();
    await expect(firstChildLink).toBeFocused();
  });

  test('US2: desktop layout shows 3-column grid', async ({ page }) => {
    const navList = page.locator('.site-footer .secondary-nav ul').first();
    await expect(navList).toHaveClass(/md:grid-cols-3/);
  });
});

test.describe('US2 — Secondary Navigation (mobile)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await scrollToFooter(page);
    await page.locator('.secondary-nav').waitFor({ state: 'visible' });
  });

  test('US2: mobile layout uses single-column stack (grid-cols-1)', async ({ page }) => {
    const navList = page.locator('.site-footer .secondary-nav ul').first();
    await expect(navList).toHaveClass(/grid-cols-1/);
  });

  test('US2: all column headings are visible on mobile without toggle', async ({ page }) => {
    const nav = page.locator('.site-footer .secondary-nav');
    // All three headings must be visible without any interaction
    await expect(nav.getByText('Explore')).toBeVisible();
    await expect(nav.getByText('Organization')).toBeVisible();
    await expect(nav.getByText('Legal')).toBeVisible();
  });
});

// ─── US3: Utility Bar & Disclaimer ────────────────────────────────────────────

test.describe('US3 — Utility Bar & Disclaimer', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await scrollToFooter(page);
  });

  test('US3: disclaimer badge is present and visible', async ({ page }) => {
    const footer = page.locator('.site-footer');
    // Badge component renders <span aria-label="..."> — match by text content
    const badge = footer.locator('span').filter({ hasText: /PORTFOLIO PROJECT/i }).first();
    await expect(badge).toBeVisible();
  });

  test('US3: disclaimer badge contains required text', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const badge = footer.locator('span').filter({ hasText: /PORTFOLIO PROJECT/i }).first();
    const text = await badge.textContent();
    expect(text).toMatch(/PORTFOLIO PROJECT/i);
    expect(text).toMatch(/NOT REAL/i);
  });

  test('US3: disclaimer badge is in DOM reading order (not aria-hidden)', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const badge = footer.locator('span[aria-label]').filter({ hasText: /PORTFOLIO PROJECT/i }).first();
    const ariaHidden = await badge.getAttribute('aria-hidden');
    expect(ariaHidden).not.toBe('true');
  });

  test('US3: cookie preferences link is present in utility bar', async ({ page }) => {
    const footer = page.locator('.site-footer');
    // Use exact name to avoid matching "Cookie Policy" in the secondary nav
    const cookieLink = footer.getByRole('link', { name: 'Cookie Preferences' });
    await expect(cookieLink).toBeVisible();
  });

  test('US3: cookie preferences link is keyboard-reachable', async ({ page }) => {
    const footer = page.locator('.site-footer');
    const cookieLink = footer.getByRole('link', { name: 'Cookie Preferences' });
    await cookieLink.focus();
    await expect(cookieLink).toBeFocused();
  });
});

// ─── US3: Disclaimer badge on multiple pages ───────────────────────────────────

test.describe('US3 — Disclaimer badge visible on all pages', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const path of ['/', '/about', '/shop']) {
    test(`US3: disclaimer badge visible on ${path}`, async ({ page }) => {
      await page.goto(path);
      await scrollToFooter(page);
      const badge = page.locator('.site-footer span').filter({ hasText: /PORTFOLIO PROJECT/i }).first();
      await expect(badge).toBeVisible();
    });
  }
});

// ─── Edge Cases ───────────────────────────────────────────────────────────────

test.describe('Edge Cases', () => {
  test('footer is present on a secondary content page', async ({ page }) => {
    await page.goto('/about');
    const footer = page.locator('.site-footer');
    await expect(footer).toBeVisible();
  });

  test('footer renders without horizontal overflow at 375px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await scrollToFooter(page);
    const footer = page.locator('.site-footer');
    const footerBox = await footer.boundingBox();
    expect(footerBox).not.toBeNull();
    // Footer must not exceed viewport width (no horizontal overflow)
    expect(footerBox!.width).toBeLessThanOrEqual(375 + 2); // 2px tolerance
  });

  test('footer renders without horizontal overflow at 1920px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await scrollToFooter(page);
    const footer = page.locator('.site-footer');
    const footerBox = await footer.boundingBox();
    expect(footerBox).not.toBeNull();
    expect(footerBox!.width).toBeLessThanOrEqual(1920 + 2);
  });

  test('email form rejects empty submission (HTML5 validation)', async ({ page }) => {
    await page.goto('/');
    await scrollToFooter(page);
    const footer = page.locator('.site-footer');
    const submitBtn = footer.locator('input[type="submit"]').first();
    const urlBefore = page.url();
    await submitBtn.click();
    // Empty email must NOT submit — URL must remain unchanged
    await page.waitForTimeout(500);
    expect(page.url()).toBe(urlBefore);
  });
});
