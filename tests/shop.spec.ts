/**
 * Shop tests — anonymous visitor.
 * Covers US1 (browse + purchase products) and US2 (donations via the same checkout).
 *
 * Fixture entities seeded by scripts/setup-commerce-008.php:
 *   /product/2 — Vault Access - Standard ($25, 100 stock)
 *   /product/3 — Vault Access - Premium  ($49, 50 stock)
 *   /product/4 — Donation to Lunar Archive Vault (5 variations: $10/$25/$50/$100/custom $1)
 *
 * Payment gateway "example" (Commerce Payment Example) runs in test mode; any card number
 * formatted 16 digits is accepted.
 *
 * Commerce 3 behaviour notes:
 *   - "Add to Cart" does not redirect to /cart by default — the shopper stays on the
 *     product page and sees a status flash. Tests navigate to /cart explicitly to verify.
 *   - Drupal's page-title block renders the primary <h1>; the commerce-product template
 *     only adds supporting layout.
 *
 * Runs on chromium, firefox, webkit, Mobile Chrome.
 */
import { test, expect, type Page } from '@playwright/test';

const PRODUCT_STD = '/product/2';
const PRODUCT_PREM = '/product/3';
const DONATION = '/product/4';
const CART = '/cart';
const SHOP = '/shop';

const TEST_EMAIL = `shopper+${Date.now()}@example.com`;

async function emptyCart(page: Page): Promise<void> {
  await page.goto(CART);
  for (let i = 0; i < 20; i += 1) {
    const remove = page.getByRole('button', { name: /remove/i });
    if ((await remove.count()) === 0) break;
    await remove.first().click();
    await page.waitForLoadState('networkidle');
  }
}

async function addToCart(page: Page, productUrl: string): Promise<void> {
  await page.goto(productUrl);
  await page.locator('.button--add-to-cart').first().click();
  // Commerce 3 shows a flash message and stays on the page.
  await page.waitForLoadState('networkidle');
}

// ─── US1: Browse & Purchase Products ─────────────────────────────────────────

test.describe('US1 — product detail page (anonymous)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('US1: product page returns 200 and renders title + description', async ({ page }) => {
    const res = await page.goto(PRODUCT_STD);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /Vault Access - Standard/i }).first()).toBeVisible();
    await expect(page.locator('.prose').first()).toBeVisible();
  });

  test('US1: product page shows the add-to-cart form', async ({ page }) => {
    await page.goto(PRODUCT_STD);
    await expect(page.locator('form.commerce-order-item-add-to-cart-form').first()).toBeVisible();
    await expect(page.locator('.button--add-to-cart').first()).toBeVisible();
  });

  test('US1: product page shows the fictional disclaimer', async ({ page }) => {
    await page.goto(PRODUCT_STD);
    await expect(page.getByText(/fictional portfolio project/i).first()).toBeVisible();
  });

  test('US1: premium product page renders separately with its own title', async ({ page }) => {
    await page.goto(PRODUCT_PREM);
    await expect(page.getByRole('heading', { name: /Vault Access - Premium/i }).first()).toBeVisible();
  });
});

test.describe('US1 — add to cart & checkout (anonymous)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await emptyCart(page);
  });

  test('US1: adding a product puts it on the cart page', async ({ page }) => {
    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);
    await expect(page.getByText(/Vault Access - Standard/).first()).toBeVisible();
  });

  test('US1: cart page has a Checkout action that leads into the checkout flow', async ({ page }) => {
    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);

    const checkoutBtn = page
      .getByRole('link', { name: /checkout/i })
      .or(page.getByRole('button', { name: /checkout/i }));
    await expect(checkoutBtn.first()).toBeVisible();
    await checkoutBtn.first().click();

    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });
    expect(page.url()).toMatch(/\/checkout\/\d+/);
  });

  test('US1: completes checkout through Payment Example gateway', async ({ page }) => {
    test.slow();

    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);

    await page
      .getByRole('link', { name: /checkout/i })
      .or(page.getByRole('button', { name: /checkout/i }))
      .first()
      .click();
    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });

    // Login step: choose "Continue as Guest" if presented.
    const guestBtn = page.getByRole('button', { name: /continue as guest/i });
    if (await guestBtn.count()) {
      await guestBtn.click();
      await page.waitForLoadState('networkidle');
    }

    // Order information step: contact info + Example payment gateway (on-site card).
    const contactGroup = page.getByRole('group', { name: /contact information/i });
    await contactGroup.getByLabel('Email', { exact: true }).fill(TEST_EMAIL);
    await contactGroup.getByLabel('Confirm email', { exact: true }).fill(TEST_EMAIL);
    await page.getByLabel('Card number', { exact: true }).fill('4111111111111111');
    await page.getByLabel('CVV', { exact: true }).fill('123');

    await page.getByRole('button', { name: /continue to review/i }).click();

    // Review step: the button label is "Pay and complete purchase".
    await expect(page.getByRole('heading', { name: /review/i }).first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /pay and complete purchase|complete purchase|pay/i }).first().click();

    // Completion step.
    await expect(page.getByRole('heading', { name: /transmission complete|thank/i })).toBeVisible({
      timeout: 30_000,
    });
  });
});

// ─── US2: Donations ───────────────────────────────────────────────────────────

test.describe('US2 — donation product (anonymous)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('US2: donation page returns 200 and shows the tier selector', async ({ page }) => {
    const res = await page.goto(DONATION);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /Donation to Lunar Archive Vault/i }).first()).toBeVisible();
    const variationControl = page
      .locator('[name*="purchased_entity"], select[name*="variation"]')
      .first();
    await expect(variationControl).toBeVisible();
  });

  test('US2: donation page exposes all tier labels in the variation selector', async ({ page }) => {
    await page.goto(DONATION);
    const selector = page.locator('[name*="purchased_entity"], select[name*="variation"]').first();
    const selectorText = await selector.innerText().catch(() => '');
    const selectorHtml = await selector.innerHTML().catch(() => '');
    const bag = `${selectorText} ${selectorHtml}`;
    for (const label of ['Supporter', 'Advocate', 'Guardian', 'Steward', 'Custom']) {
      expect(bag).toMatch(new RegExp(label, 'i'));
    }
  });

  test('US2: donation page shows the fictional disclaimer', async ({ page }) => {
    await page.goto(DONATION);
    await expect(page.getByText(/fictional portfolio project/i).first()).toBeVisible();
  });

  test('US2: donation adds to cart and shows up on the cart page', async ({ page }) => {
    await emptyCart(page);
    await addToCart(page, DONATION);
    await page.goto(CART);
    await expect(page.getByText(/Donation to Lunar Archive Vault|Supporter|donation-10/i).first()).toBeVisible();
  });

  test('US2: Custom Amount variation accepts a user-entered price end-to-end', async ({ page }) => {
    await emptyCart(page);
    await page.goto(DONATION);

    // Switch the variation selector to "Custom Amount" — Commerce runs an AJAX
    // refresh that reveals the lunar_shop custom-amount input.
    const variationSelect = page.locator('select[name="purchased_entity[0][variation]"]');
    await variationSelect.selectOption({ label: 'Custom Amount' });

    const amountInput = page.locator('input[name="lunar_shop_custom_amount"]');
    await expect(amountInput).toBeVisible({ timeout: 10_000 });

    await amountInput.fill('75.00');
    await page.locator('.button--add-to-cart').first().click();
    await page.waitForLoadState('networkidle');

    await page.goto(CART);
    await expect(page.getByText(/\$75\.00/).first()).toBeVisible();
  });
});

// ─── Shop catalog page (/shop) ───────────────────────────────────────────────

test.describe('/shop catalog page (anonymous)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shop page returns 200 and renders the hero', async ({ page }) => {
    const res = await page.goto(SHOP);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /^shop$/i }).first()).toBeVisible();
    await expect(page.getByText(/fund the vault/i).first()).toBeVisible();
  });

  test('shop page lists all three products + donations as cards', async ({ page }) => {
    await page.goto(SHOP);
    await expect(page.getByText(/Vault Access - Standard/i).first()).toBeVisible();
    await expect(page.getByText(/Vault Access - Premium/i).first()).toBeVisible();
    await expect(page.getByText(/Donation to Lunar Archive Vault/i).first()).toBeVisible();
  });

  test('shop card title link navigates to the product detail page', async ({ page }) => {
    await page.goto(SHOP);
    await page.getByRole('link', { name: /Vault Access - Standard/i }).first().click();
    await page.waitForURL(/\/product\/\d+/);
    await expect(page.getByRole('heading', { name: /Vault Access - Standard/i }).first()).toBeVisible();
  });
});

// ─── Cart empty state ─────────────────────────────────────────────────────────

test.describe('Cart — empty state', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('empty cart page shows the themed empty-state message', async ({ page }) => {
    await emptyCart(page);
    await page.goto(CART);
    await expect(page.getByRole('heading', { name: /your cart is empty/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /back to shop/i })).toBeVisible();
  });
});
