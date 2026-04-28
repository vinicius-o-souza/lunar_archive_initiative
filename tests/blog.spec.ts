/**
 * Blog tests — anonymous visitor.
 * Covers US1 (full blog post) and US2 (card display mode).
 *
 * nid 17: has featured image, tags, description, body content — used for "all fields" test
 * nid 16: no featured image — used for "no image" edge case
 * /blog: listing page that renders blog posts in card display mode
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from '@playwright/test';

const FULL_POST_URL = '/blog/2026-04/defense-analog-why-we-also-sell-notebooks';
const NO_IMAGE_POST_URL = '/blog/2026-04/what-we-preserve-field-guide-vaults-contents';
const BLOG_LISTING_URL = '/blog';

// ─── US1: Full Blog Post ──────────────────────────────────────────────────────

test.describe('US1 — full blog post (all fields)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(FULL_POST_URL);
  });

  test('US1: hero-billboard is present with featured image', async ({ page }) => {
    // Hero-billboard is the first section on the page; it renders a background img with loading="eager"
    const heroImg = page.locator('img[loading="eager"]').first();
    await expect(heroImg).toBeAttached();
    const src = await heroImg.getAttribute('src');
    expect(src).toBeTruthy();
  });

  test('US1: h1 heading renders the post title', async ({ page }) => {
    const h1 = page.locator('h1');
    await expect(h1).toBeVisible();
    await expect(h1).not.toBeEmpty();
  });

  test('US1: tag badges are visible in the hero slot', async ({ page }) => {
    const tagList = page.locator('[aria-label="Tags"]').first();
    await expect(tagList).toBeVisible();
    const badges = tagList.locator('li');
    await expect(badges).not.toHaveCount(0);
  });

  test('US1: breadcrumb navigation is present', async ({ page }) => {
    await expect(page.locator('nav[aria-label="breadcrumb"]')).toBeVisible();
  });

  test('US1: description text is visible', async ({ page }) => {
    // The description text renders in the section's main_slot — not inside the hero
    const section = page.locator('section.lai-section').first();
    await expect(section).toBeVisible();
    // Description is rendered as a text component — has prose-style classes
    const descText = section.locator('div[class*="text-lg"]').first();
    await expect(descText).toBeVisible();
    await expect(descText).not.toBeEmpty();
  });

  test('US1: body content is visible', async ({ page }) => {
    const section = page.locator('section.lai-section').first();
    const bodyText = section.locator('div[class*="text-base"]').first();
    await expect(bodyText).toBeVisible();
    await expect(bodyText).not.toBeEmpty();
  });

  test('US1: static CTA section is present', async ({ page }) => {
    const cta = page.locator('section.cq-full').filter({ hasText: /preserving your own data/i });
    await expect(cta).toBeVisible();
    await expect(cta.getByRole('heading', { name: /preserving your own data/i })).toBeVisible();
  });

  test('US1: CTA button links to /shop#plans', async ({ page }) => {
    const ctaLink = page.getByRole('link', { name: /View Archive Plans/i });
    await expect(ctaLink).toBeVisible();
    const href = await ctaLink.getAttribute('href');
    expect(href).toContain('/shop');
  });
});

// ─── US1 edge case: no featured image ─────────────────────────────────────────

test.describe('US1 — full blog post (no featured image)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(NO_IMAGE_POST_URL);
  });

  test('US1 no image: page renders successfully (200, no crash)', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
  });

  test('US1 no image: no broken img element in hero', async ({ page }) => {
    // Verify there are no img elements with an empty or null src
    const imgs = page.locator('img[src=""], img:not([src])');
    await expect(imgs).toHaveCount(0);
  });

  test('US1 no image: layout does not overflow horizontally', async ({ page }) => {
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1);
  });
});

// ─── US1 edge case: tags render (or absence is graceful) ──────────────────────

test.describe('US1 — full blog post (tags behaviour)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('US1 tags: tag-list uses aria-label="Tags"', async ({ page }) => {
    await page.goto(FULL_POST_URL);
    const tagList = page.locator('[aria-label="Tags"]').first();
    await expect(tagList).toBeVisible();
  });

  test('US1 tags: no empty tag list renders when post has tags', async ({ page }) => {
    await page.goto(FULL_POST_URL);
    const tagList = page.locator('[aria-label="Tags"]').first();
    const items = tagList.locator('li');
    await expect(items).not.toHaveCount(0);
  });
});

// ─── US1 SEO ──────────────────────────────────────────────────────────────────

test.describe('US1 — full blog post (SEO)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('US1 SEO: page title tag is present and non-empty', async ({ page }) => {
    await page.goto(FULL_POST_URL);
    const title = await page.title();
    expect(title).toBeTruthy();
    expect(title.length).toBeGreaterThan(0);
  });

  test('US1 SEO: meta description tag is present', async ({ page }) => {
    await page.goto(FULL_POST_URL);
    const metaDesc = page.locator('meta[name="description"]');
    await expect(metaDesc).toBeAttached();
  });
});

// ─── US1 mobile ───────────────────────────────────────────────────────────────

test.describe('US1 — full blog post (mobile 375px)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(FULL_POST_URL);
  });

  test('US1 mobile: h1 is visible at 375px', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
  });

  test('US1 mobile: no horizontal overflow at 375px', async ({ page }) => {
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1);
  });
});

// ─── US2: Card Display Mode ───────────────────────────────────────────────────

test.describe('US2 — card display mode on blog listing', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(BLOG_LISTING_URL);
  });

  test('US2: at least one card is rendered', async ({ page }) => {
    // Cards are rendered inside .views-row elements
    const cards = page.locator('.views-row');
    await expect(cards.first()).toBeVisible();
  });

  test('US2: card renders heading with link to full post', async ({ page }) => {
    const firstCard = page.locator('.views-row').first();
    const link = firstCard.locator('a[href*="/blog/"]');
    await expect(link).toBeVisible();
    const href = await link.getAttribute('href');
    expect(href).toMatch(/\/blog\//);
  });

  test('US2: card link navigates to the full blog post', async ({ page }) => {
    const firstCard = page.locator('.views-row').first();
    const link = firstCard.locator('a[href*="/blog/"]').first();
    const href = await link.getAttribute('href');
    await link.click();
    await page.waitForURL(`**${href}`);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('US2: card description is visible and non-empty', async ({ page }) => {
    const firstCard = page.locator('.views-row').first();
    const description = firstCard.locator('p.line-clamp-3');
    await expect(description).toBeVisible();
    await expect(description).not.toBeEmpty();
  });

  test('US2: card description truncates with line-clamp-3', async ({ page }) => {
    const firstCard = page.locator('.views-row').first();
    const description = firstCard.locator('p.line-clamp-3');
    await expect(description).toBeVisible();
    // Verify the line-clamp class is applied
    const classes = await description.getAttribute('class');
    expect(classes).toContain('line-clamp-3');
  });

  test('US2: card tag list uses aria-label="Tags"', async ({ page }) => {
    const firstCard = page.locator('.views-row').first();
    const tagList = firstCard.locator('[aria-label="Tags"]');
    await expect(tagList).toBeVisible();
  });

  test('US2: card image is present when post has a featured image', async ({ page }) => {
    // Find a card that has an image (not all posts may have images)
    const cardsWithImages = page.locator('.views-row img');
    const count = await cardsWithImages.count();
    // At least one card should have an image (posts 17, 18 have images)
    expect(count).toBeGreaterThan(0);
  });
});
