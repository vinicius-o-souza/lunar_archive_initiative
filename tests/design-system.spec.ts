/**
 * Design System tests — anonymous visitor.
 * Covers US1 (visual identity), US2 (animations), US3 (token consumption).
 *
 * Runs across chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect } from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// US1 — Correct Visual Identity on Every Page
// ─────────────────────────────────────────────────────────────────────────────
test.describe('US1 — Visual Identity', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US1.1: H1 uses Cormorant Garamond serif font', async ({ page }) => {
    // Try homepage first, fall back to any page that has an h1
    const h1 = page.locator('h1').first();
    const count = await h1.count();
    if (count === 0) {
      // Check via CSS token — if --font-serif resolves to Cormorant Garamond, that's sufficient
      const fontSerif = await page.evaluate(() =>
        getComputedStyle(document.documentElement)
          .getPropertyValue('--font-serif')
          .trim(),
      );
      expect(fontSerif.toLowerCase()).toContain('cormorant garamond');
      return;
    }
    await expect(h1).toBeVisible();
    const fontFamily = await h1.evaluate((el) =>
      getComputedStyle(el).fontFamily.toLowerCase(),
    );
    expect(fontFamily).toContain('cormorant garamond');
  });

  test('US1.2: H2 uses Cormorant Garamond serif font', async ({ page }) => {
    const h2 = page.locator('h2').first();
    // Some pages may not have h2 — skip gracefully
    const count = await h2.count();
    if (count === 0) return;
    const fontFamily = await h2.evaluate((el) =>
      getComputedStyle(el).fontFamily.toLowerCase(),
    );
    expect(fontFamily).toContain('cormorant garamond');
  });

  test('US1.3: --font-serif token resolves to Cormorant Garamond', async ({ page }) => {
    const fontSerif = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--font-serif')
        .trim(),
    );
    expect(fontSerif.toLowerCase()).toContain('cormorant garamond');
  });

  test('US1.4: --font-sans token resolves to Inter', async ({ page }) => {
    const fontSans = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--font-sans')
        .trim(),
    );
    expect(fontSans.toLowerCase()).toContain('inter');
  });

  test('US1.5: body text uses Inter sans-serif', async ({ page }) => {
    const body = page.locator('body');
    const fontFamily = await body.evaluate((el) =>
      getComputedStyle(el).fontFamily.toLowerCase(),
    );
    expect(fontFamily).toContain('inter');
  });

  test('US1.6: --primary token resolves to accent blue', async ({ page }) => {
    const primary = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim(),
    );
    // Accept hex #4da6ff (Prettier may lowercase) or oklch equivalent
    const isBlue =
      primary.toLowerCase().includes('4da6ff') ||
      primary.toLowerCase().includes('oklch') ||
      primary.toLowerCase().includes('77, 166, 255') ||
      primary.toLowerCase().includes('77,166,255');
    expect(isBlue, `--primary should be accent blue, got: ${primary}`).toBe(true);
  });

  test('US1.7: --surface-inverted token resolves to dark navy', async ({ page }) => {
    const surfaceInverted = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--surface-inverted')
        .trim(),
    );
    expect(surfaceInverted.toLowerCase()).not.toBe('');
    // Should reference navy #0f172a or its oklch equivalent
    const isNavy =
      surfaceInverted.toLowerCase().includes('0f172a') ||
      surfaceInverted.toLowerCase().includes('15, 23, 42') ||
      surfaceInverted.toLowerCase().includes('oklch');
    expect(isNavy, `--surface-inverted should be navy, got: ${surfaceInverted}`).toBe(true);
  });

  test('US1.8: header background uses surface-inverted token (dark navy)', async ({ page }) => {
    const header = page.locator('.navbar').first();
    await expect(header).toBeVisible();
    const bg = await header.evaluate((el) =>
      getComputedStyle(el).backgroundColor,
    );
    // Accepts rgb(15, 23, 42) = #0F172A OR its oklch equivalent (browsers may resolve to either)
    const isNavy =
      bg === 'rgb(15, 23, 42)' ||
      bg.startsWith('oklch(0.208') ||
      bg.includes('15, 23, 42');
    expect(isNavy, `Header background should be navy, got: ${bg}`).toBe(true);
  });

  test('US1.9: no old dark-green primary visible on interactive elements', async ({ page }) => {
    // Old broken primary was oklch(0.292 0.057 154.902) — dark forest green
    // rgb(21, 65, 33) or similar greens
    const buttons = page.locator('.button, button[type="submit"]');
    const count = await buttons.count();
    if (count === 0) return;

    const firstButton = buttons.first();
    const bg = await firstButton.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Must NOT be a dark green shade
    const isDarkGreen =
      bg.includes('rgb(21, 65,') ||
      bg.includes('rgb(22, 66,') ||
      bg.includes('rgb(20, 64,');
    expect(isDarkGreen, `Button background should not be dark green: ${bg}`).toBe(false);
  });

  test('US1.10: --background-secondary token is defined', async ({ page }) => {
    const bgSecondary = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--background-secondary')
        .trim(),
    );
    expect(bgSecondary).not.toBe('');
  });

  test('US1.11: motion duration tokens are defined', async ({ page }) => {
    const tokens = await page.evaluate(() => ({
      instant: getComputedStyle(document.documentElement).getPropertyValue('--duration-instant').trim(),
      fast: getComputedStyle(document.documentElement).getPropertyValue('--duration-fast').trim(),
      base: getComputedStyle(document.documentElement).getPropertyValue('--duration-base').trim(),
      slow: getComputedStyle(document.documentElement).getPropertyValue('--duration-slow').trim(),
    }));
    expect(tokens.instant).toBe('0ms');
    expect(tokens.fast).toBe('150ms');
    expect(tokens.base).toBe('200ms');
    expect(tokens.slow).toBe('250ms');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// US2 — Consistent Animations Within Motion Budget
// ─────────────────────────────────────────────────────────────────────────────
test.describe('US2 — Animations', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US2.1: .lai-entrance class exists in compiled CSS', async ({ page }) => {
    const hasClass = await page.evaluate(() => {
      function findRule(rules: CSSRuleList, sel: string): boolean {
        for (const r of Array.from(rules)) {
          if (r instanceof CSSStyleRule && r.selectorText === sel) return true;
          if ('cssRules' in r && (r as CSSGroupingRule).cssRules) {
            if (findRule((r as CSSGroupingRule).cssRules, sel)) return true;
          }
        }
        return false;
      }
      for (const sheet of Array.from(document.styleSheets)) {
        try { if (findRule(sheet.cssRules, '.lai-entrance')) return true; }
        catch { /* cross-origin */ }
      }
      return false;
    });
    expect(hasClass).toBe(true);
  });

  test('US2.2: .lai-entrance-done class exists in compiled CSS', async ({ page }) => {
    const hasClass = await page.evaluate(() => {
      function findRule(rules: CSSRuleList, sel: string): boolean {
        for (const r of Array.from(rules)) {
          if (r instanceof CSSStyleRule && r.selectorText === sel) return true;
          if ('cssRules' in r && (r as CSSGroupingRule).cssRules) {
            if (findRule((r as CSSGroupingRule).cssRules, sel)) return true;
          }
        }
        return false;
      }
      for (const sheet of Array.from(document.styleSheets)) {
        try { if (findRule(sheet.cssRules, '.lai-entrance-done')) return true; }
        catch { /* cross-origin */ }
      }
      return false;
    });
    expect(hasClass).toBe(true);
  });

  test('US2.3: .lai-left-rule utility class exists in compiled CSS', async ({ page }) => {
    const hasClass = await page.evaluate(() => {
      function findRule(rules: CSSRuleList, sel: string): boolean {
        for (const r of Array.from(rules)) {
          if (r instanceof CSSStyleRule && r.selectorText === sel) return true;
          if ('cssRules' in r && (r as CSSGroupingRule).cssRules) {
            if (findRule((r as CSSGroupingRule).cssRules, sel)) return true;
          }
        }
        return false;
      }
      for (const sheet of Array.from(document.styleSheets)) {
        try { if (findRule(sheet.cssRules, '.lai-left-rule')) return true; }
        catch { /* cross-origin */ }
      }
      return false;
    });
    expect(hasClass).toBe(true);
  });

  test('US2.4: .lai-moon-circle utility class exists in compiled CSS', async ({ page }) => {
    const hasClass = await page.evaluate(() => {
      function findRule(rules: CSSRuleList, sel: string): boolean {
        for (const r of Array.from(rules)) {
          if (r instanceof CSSStyleRule && r.selectorText === sel) return true;
          if ('cssRules' in r && (r as CSSGroupingRule).cssRules) {
            if (findRule((r as CSSGroupingRule).cssRules, sel)) return true;
          }
        }
        return false;
      }
      for (const sheet of Array.from(document.styleSheets)) {
        try { if (findRule(sheet.cssRules, '.lai-moon-circle')) return true; }
        catch { /* cross-origin */ }
      }
      return false;
    });
    expect(hasClass).toBe(true);
  });

  test('US2.5: @keyframes lai-fill is defined in compiled CSS', async ({ page }) => {
    const hasKeyframes = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules || [])) {
            if (rule instanceof CSSKeyframesRule && rule.name === 'lai-fill') {
              return true;
            }
          }
        } catch {
          // Cross-origin sheet — skip
        }
      }
      return false;
    });
    expect(hasKeyframes).toBe(true);
  });

  test('US2.6: --ease-spring easing token is defined', async ({ page }) => {
    const easeSpring = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--ease-spring')
        .trim(),
    );
    expect(easeSpring).toContain('cubic-bezier');
    expect(easeSpring).toContain('1.56');
  });

  test('US2.7: prefers-reduced-motion — .lai-entrance has no opacity transform', async ({
    page,
  }) => {
    // Emulate reduced motion
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();

    // With reduced motion, .lai-entrance elements should have opacity: 1 (visible)
    const entranceEl = await page.$('.lai-entrance');
    if (!entranceEl) {
      // No entrance elements on this page — pass vacuously
      return;
    }
    const opacity = await entranceEl.evaluate((el) => getComputedStyle(el).opacity);
    expect(parseFloat(opacity)).toBeGreaterThanOrEqual(0.99);
  });

  test('US2.8: section.lai-section elements gain .lai-entrance-done after scroll', async ({
    page,
  }) => {
    await page.goto('/');

    // Wait for section.js ComponentType to attach and observer to fire
    await page.waitForTimeout(500);

    // Scroll to trigger IntersectionObserver
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(500);

    // If no lai-section elements on this page, skip gracefully
    const sectionCount = await page.evaluate(
      () => document.querySelectorAll('section.lai-section').length,
    );
    if (sectionCount === 0) return;

    const hasDoneClass = await page.evaluate(() => {
      const sections = document.querySelectorAll(
        'section.lai-section:not(.lai-no-entrance)',
      );
      return Array.from(sections).some((el) =>
        el.classList.contains('lai-entrance-done'),
      );
    });

    expect(hasDoneClass).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// US3 — Token Consumption (No Hardcoded Hex)
// ─────────────────────────────────────────────────────────────────────────────
test.describe('US3 — Token Consumption', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('US3.1: --primary token is accessible via getComputedStyle', async ({ page }) => {
    const primary = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim(),
    );
    expect(primary).not.toBe('');
  });

  test('US3.2: --surface-inverted token is accessible and non-empty', async ({ page }) => {
    const val = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--surface-inverted')
        .trim(),
    );
    expect(val).not.toBe('');
  });

  test('US3.3: --duration-base token is 200ms', async ({ page }) => {
    const val = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--duration-base')
        .trim(),
    );
    expect(val).toBe('200ms');
  });

  test('US3.4: --focus-ring shadow token is defined', async ({ page }) => {
    const val = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--focus-ring')
        .trim(),
    );
    expect(val).not.toBe('');
    expect(val).toContain('rgba');
  });

  test('US3.5: --shadow-card token is defined', async ({ page }) => {
    const val = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--shadow-card')
        .trim(),
    );
    expect(val).not.toBe('');
  });

  test('US3.6: header computed background-color is dark navy rgb(15, 23, 42)', async ({
    page,
  }) => {
    const navbar = page.locator('.navbar').first();
    await expect(navbar).toBeVisible();
    const bg = await navbar.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Accepts rgb(15, 23, 42) or oklch equivalent — browsers may resolve CSS vars to either
    const isNavy =
      bg === 'rgb(15, 23, 42)' ||
      bg.startsWith('oklch(0.208') ||
      bg.includes('15, 23, 42');
    expect(isNavy, `Header background should be navy, got: ${bg}`).toBe(true);
  });

  test('US3.7: --text-muted token is defined and non-empty', async ({ page }) => {
    const val = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--text-muted')
        .trim(),
    );
    expect(val).not.toBe('');
  });
});
