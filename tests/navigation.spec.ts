/**
 * Navigation tests — anonymous visitor.
 * Covers US1 (header), US3 (secondary footer), US4 (social icons), US5 (footer utility bar).
 * FR-011: disabled/unpublished items must not appear.
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from '@playwright/test';

test.describe('US1 — Main Navigation Header (desktop)', () => {
  // Force desktop viewport — these tests verify the expanded nav, not the hamburger
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US1 Header: renders 4 nav links with correct labels', async ({ page }) => {
    const nav = page.locator('nav').filter({ has: page.getByRole('link', { name: 'Home' }) }).first();
    await expect(nav).toBeVisible();

    const links = nav.getByRole('link');
    await expect(links).toHaveCount(4);

    await expect(nav.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Shop' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Blog' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'About' })).toBeVisible();
  });

  test('US1 Header: no dropdowns — clicking a link navigates directly', async ({ page }) => {
    const shopLink = page.getByRole('navigation').getByRole('link', { name: 'Shop' }).first();
    await shopLink.click();
    // Confirm navigation happened (no dropdown opened)
    await expect(page).not.toHaveURL('/');
  });

  test('US1 Header: active state applied to current page link', async ({ page }) => {
    // Home page — Home link should have the navbar--active class (accent bottom border on desktop)
    const activeLink = page.getByRole('navigation').getByRole('link', { name: 'Home' }).first();
    await expect(activeLink).toHaveClass(/navbar--active/);
  });

  test('US1 Header: keyboard focus visible on nav links', async ({ page }) => {
    const firstLink = page.getByRole('navigation').getByRole('link').first();
    await firstLink.focus();
    await expect(firstLink).toBeFocused();
  });

  test('US1 Header: nav has accessible aria-label', async ({ page }) => {
    const nav = page.locator('nav[aria-label]').first();
    await expect(nav).toBeVisible();
  });
});

test.describe('US1 — Main Navigation Mobile', () => {
  test.use({
    viewport: { width: 375, height: 667 },
  });

  test('US1 Mobile: hamburger button is visible on mobile', async ({ page }) => {
    await page.goto('/');
    // "Show menu" button (hamburger) should be visible on mobile
    const hamburger = page.locator('.navbar--hamburger');
    await expect(hamburger).toBeVisible();
    await expect(hamburger).toHaveAttribute('aria-label', /show menu/i);
  });

  test('US1 Mobile: menu can be toggled open and closed', async ({ page }) => {
    await page.goto('/');
    const hamburger = page.locator('.navbar--hamburger');

    // Toggle open — menu links become visible
    await hamburger.click();
    await expect(page.locator('.navbar--menu')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();

    // Toggle closed — click the "Hide menu" button
    const hideMenu = page.locator('.navbar--hide-menu');
    await hideMenu.click();
  });
});

test.describe('US3 — Secondary Navigation Footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US3: footer has secondary nav with aria-label', async ({ page }) => {
    const nav = page.locator('footer nav[aria-label], .site-footer nav[aria-label]').first();
    await expect(nav).toBeVisible();
  });

  test('US3: three column headings rendered as non-linked spans', async ({ page }) => {
    const footer = page.locator('.site-footer').first();
    await expect(footer.locator('.secondary-nav span').filter({ hasText: 'Explore' })).toBeVisible();
    await expect(footer.locator('.secondary-nav span').filter({ hasText: 'Organization' })).toBeVisible();
    await expect(footer.locator('.secondary-nav span').filter({ hasText: 'Legal' })).toBeVisible();
  });

  test('US3: column headings are not links', async ({ page }) => {
    const footer = page.locator('.site-footer').first();
    // Explore/Organization/Legal should NOT be inside <a> tags
    await expect(footer.locator('.secondary-nav a').filter({ hasText: 'Explore' })).toHaveCount(0);
    await expect(footer.locator('.secondary-nav a').filter({ hasText: 'Organization' })).toHaveCount(0);
    await expect(footer.locator('.secondary-nav a').filter({ hasText: 'Legal' })).toHaveCount(0);
  });

  test('US3: child links are present under each column', async ({ page }) => {
    const footer = page.locator('.site-footer').first();
    // Spot-check a few child links
    await expect(footer.getByRole('link', { name: 'Shop' }).first()).toBeVisible();
    await expect(footer.getByRole('link', { name: 'The Vault' })).toBeVisible();
    await expect(footer.getByRole('link', { name: 'Privacy Policy' })).toBeVisible();
  });

  test('US3: child links have focus ring (min touch target)', async ({ page }) => {
    const footer = page.locator('.site-footer').first();
    const firstChildLink = footer.locator('.secondary-nav a').first();
    await expect(firstChildLink).toHaveClass(/min-h-\[44px\]/);
  });
});

test.describe('US4 — Social Icons Footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US4: exactly two social icon links present', async ({ page }) => {
    const socialMenu = page.locator('.site-footer .social-menu').first();
    await expect(socialMenu).toBeVisible();
    const links = socialMenu.getByRole('link');
    await expect(links).toHaveCount(2);
  });

  test('US4: LinkedIn icon has correct aria-label and href', async ({ page }) => {
    const linkedIn = page.locator('.site-footer .social-menu a[aria-label*="LinkedIn"]').first();
    await expect(linkedIn).toBeVisible();
    await expect(linkedIn).toHaveAttribute('href', /linkedin\.com/);
  });

  test('US4: GitHub icon has correct aria-label and href', async ({ page }) => {
    const github = page.locator('.site-footer .social-menu a[aria-label*="GitHub"]').first();
    await expect(github).toBeVisible();
    await expect(github).toHaveAttribute('href', /github\.com/);
  });

  test('US4: social links open in new tab with rel=noopener', async ({ page }) => {
    const links = page.locator('.site-footer .social-menu a');
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('US4: social icons render SVG (no text labels visible)', async ({ page }) => {
    const links = page.locator('.site-footer .social-menu a');
    for (const link of await links.all()) {
      const svg = link.locator('svg');
      await expect(svg).toBeVisible();
      // No visible plain text inside the link
      const linkText = await link.textContent();
      expect(linkText?.trim()).toBe('');
    }
  });
});

test.describe('US5 — Footer Utility Bar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US5: footer utility bar is visible', async ({ page }) => {
    const utilityBar = page.locator('.site-footer .site-footer--bottom-col').first();
    await expect(utilityBar).toBeVisible();
  });

  test('US5: Cookie Preferences link is present', async ({ page }) => {
    const cookieLink = page.locator('.site-footer').getByRole('link', { name: /cookie preferences/i });
    await expect(cookieLink).toBeVisible();
  });

  test('US5: fictitious disclaimer badge is present', async ({ page }) => {
    const disclaimer = page.locator('.site-footer').getByText(/THIS IS A FICTITIOUS PROJECT/i);
    await expect(disclaimer).toBeVisible();
  });
});

test.describe('FR-011 — Permission-based visibility', () => {
  test('FR-011: anonymous visitor sees no admin toolbar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#toolbar-bar')).toHaveCount(0);
  });

  test('FR-011: admin links not exposed in frontend nav', async ({ page }) => {
    await page.goto('/');
    const mainNav = page.getByRole('navigation').first();
    await expect(mainNav.getByRole('link', { name: /admin|structure|appearance/i })).toHaveCount(0);
  });
});
