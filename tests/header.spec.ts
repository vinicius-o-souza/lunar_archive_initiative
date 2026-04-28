/**
 * Header tests — anonymous visitor.
 * Covers US1 (desktop dark header + CTA), US2 (mobile menu with CTA), US3 (sticky + scroll state).
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from "@playwright/test";

test.describe("US1 — Desktop Header", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("US1: header is visible on page load", async ({ page }) => {
    const header = page.locator(".region-header");
    await expect(header).toBeVisible();
  });

  test("US1: logo is present and links to homepage", async ({ page }) => {
    const logoLink = page.locator('.region-header a[rel="home"]').first();
    await expect(logoLink).toBeVisible();
    const href = await logoLink.getAttribute("href");
    expect(href).toMatch(/^\/$/);
  });

  test("US1: navbar has dark background", async ({ page }) => {
    const navbar = page.locator(".navbar").first();
    await expect(navbar).toBeVisible();
    // After design-system token refactor, background is now via CSS var (not hardcoded hex)
    await expect(navbar).toHaveClass(/bg-\[var\(--surface-inverted\)\]/);
  });

  test("US1: header spans full width with no top gap (no floating card)", async ({
    page,
  }) => {
    const header = page.locator(".region-header");
    const headerBox = await header.boundingBox();
    const viewportSize = page.viewportSize();
    expect(headerBox?.y).toBeLessThanOrEqual(2); // flush to top
    expect(headerBox?.width).toBeCloseTo(viewportSize!.width, -1);
  });

  test('US1: "Fund the Vault" CTA button is visible on desktop', async ({
    page,
  }) => {
    const cta = page
      .locator(".region-header")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).toBeVisible();
  });

  test("US1: CTA button href points to /donate", async ({ page }) => {
    const cta = page
      .locator(".region-header")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).toHaveAttribute("href", "/donate");
  });

  test("US1: primary nav links are visible on desktop", async ({ page }) => {
    const nav = page.locator(".navbar nav[aria-label]").first();
    await expect(nav).toBeVisible();
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(3);
    await expect(links).toContainText([/home/i, /shop/i, /blog/i]);
  });

  test("US1: active page nav link has accent underline class", async ({
    page,
  }) => {
    // On homepage, the "Home" link should be in the active trail (navbar--active + accent border)
    const activeLink = page.locator(".navbar nav a.navbar--active").first();
    await expect(activeLink).toBeVisible();
  });

  test("US1: CTA button is keyboard-focusable", async ({ page }) => {
    const cta = page
      .locator(".region-header")
      .getByRole("link", { name: /fund the vault/i });
    await cta.focus();
    await expect(cta).toBeFocused();
  });
});

test.describe("US2 — Mobile Header", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test('US2: "Fund the Vault" CTA is NOT visible in collapsed header on mobile', async ({
    page,
  }) => {
    const cta = page
      .locator(".region-header")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).not.toBeVisible();
  });

  test("US2: hamburger toggle is visible on mobile", async ({ page }) => {
    const hamburger = page.locator(".navbar--hamburger");
    await expect(hamburger).toBeVisible();
    await expect(hamburger).toHaveAttribute("aria-label", /show menu/i);
  });

  test("US2: CTA is visible inside menu after hamburger tap", async ({
    page,
  }) => {
    const hamburger = page.locator(".navbar--hamburger");
    await hamburger.click();

    const cta = page
      .locator(".navbar--menu")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).toBeVisible();
  });

  test("US2: CTA href points to /donate on mobile", async ({ page }) => {
    const hamburger = page.locator(".navbar--hamburger");
    await hamburger.click();

    const cta = page
      .locator(".navbar--menu")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).toHaveAttribute("href", "/donate");
  });

  test("US2: close button collapses the menu without navigating", async ({
    page,
  }) => {
    const hamburger = page.locator(".navbar--hamburger");
    await hamburger.click();

    const closeButton = page.locator(".navbar--hide-menu");
    await closeButton.click();

    const cta = page
      .locator(".navbar--menu")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).not.toBeVisible();
    await expect(page).toHaveURL("/");
  });
});

test.describe("US3 — Sticky Header & Scroll State", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("US3: header remains in viewport after scrolling 500px", async ({
    page,
  }) => {
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(100);

    // Use getBoundingClientRect for viewport-relative coordinates (sticky element stays visible)
    const rect = await page.evaluate(() => {
      const el = document.querySelector(".region-header");
      const r = el?.getBoundingClientRect();
      return r ? { y: r.top, height: r.height } : null;
    });
    expect(rect).not.toBeNull();
    expect(rect!.y).toBeGreaterThanOrEqual(0);
    expect(rect!.y).toBeLessThan(100);
  });

  test("US3: .navbar--scrolled class is added to .navbar after scroll", async ({
    page,
  }) => {
    await page.evaluate(() => window.scrollBy(0, 100));
    await page.waitForTimeout(100);

    const navbar = page.locator(".navbar").first();
    await expect(navbar).toHaveClass(/navbar--scrolled/);
  });

  test("US3: .navbar--scrolled class is absent before scroll", async ({
    page,
  }) => {
    // Page is at top on load
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);

    const navbar = page.locator(".navbar").first();
    await expect(navbar).not.toHaveClass(/navbar--scrolled/);
  });

  test('US3: "Fund the Vault" CTA is still visible and clickable after scroll', async ({
    page,
  }) => {
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(100);

    const cta = page
      .locator(".region-header")
      .getByRole("link", { name: /fund the vault/i });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "/donate");
  });
});
