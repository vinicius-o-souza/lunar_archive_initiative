/**
 * Shop tests — anonymous visitor.
 * Covers US1 (browse + purchase products) and US2 (standalone donations).
 *
 * Fixture entities seeded by scripts/setup-commerce-008.php:
 *   /product/2 — Vault Access - Standard ($25, 100 stock)
 *   /product/3 — Vault Access - Premium  ($49, 50 stock)
 *   /donate — Standalone donation flow (5 tiers: $10/$25/$50/$100/custom)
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
import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

const PRODUCT_STD = "/product/2";
const PRODUCT_PREM = "/product/3";
const DONATE = "/donate";
const CART = "/cart";
const SHOP = "/shop";

const TEST_EMAIL = `shopper+${Date.now()}@example.com`;

function checkoutOrderId(page: Page): string {
  const match = new URL(page.url()).pathname.match(/\/checkout\/(\d+)/);
  if (!match) {
    throw new Error(`Current URL is not a checkout URL: ${page.url()}`);
  }
  return match[1];
}

function orderTotal(orderId: string): string {
  return execFileSync(
    "ddev",
    [
      "drush",
      "php:eval",
      `$order = \\Drupal::entityTypeManager()->getStorage('commerce_order')->load(${orderId}); echo $order->getTotalPrice()->__toString();`,
    ],
    { encoding: "utf8" },
  ).trim();
}

async function emptyCart(page: Page): Promise<void> {
  await page.goto(CART);
  for (let i = 0; i < 20; i += 1) {
    const remove = page.getByRole("button", { name: /remove/i });
    if ((await remove.count()) === 0) break;
    await remove.first().click();
    await page.waitForLoadState("networkidle");
  }
}

async function addToCart(page: Page, productUrl: string): Promise<void> {
  await page.goto(productUrl);
  await page.locator(".button--add-to-cart").first().click();
  // Commerce 3 shows a flash message and stays on the page.
  await page.waitForLoadState("networkidle");
}

// ─── US1: Browse & Purchase Products ─────────────────────────────────────────

test.describe("US1 — product detail page (anonymous)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("US1: product page returns 200 and renders title + description", async ({
    page,
  }) => {
    const res = await page.goto(PRODUCT_STD);
    expect(res?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: /Vault Access - Standard/i }).first(),
    ).toBeVisible();
    await expect(page.locator(".prose").first()).toBeVisible();
  });

  test("US1: product page shows the add-to-cart form", async ({ page }) => {
    await page.goto(PRODUCT_STD);
    await expect(
      page.locator("form.commerce-order-item-add-to-cart-form").first(),
    ).toBeVisible();
    await expect(page.locator(".button--add-to-cart").first()).toBeVisible();
  });

  test("US1: product page shows the fictional disclaimer", async ({ page }) => {
    await page.goto(PRODUCT_STD);
    await expect(
      page.getByText(/fictional portfolio project/i).first(),
    ).toBeVisible();
  });

  test("US1: premium product page renders separately with its own title", async ({
    page,
  }) => {
    await page.goto(PRODUCT_PREM);
    await expect(
      page.getByRole("heading", { name: /Vault Access - Premium/i }).first(),
    ).toBeVisible();
  });
});

test.describe("US1 — add to cart & checkout (anonymous)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await emptyCart(page);
  });

  test("US1: adding a product puts it on the cart page", async ({ page }) => {
    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);
    await expect(
      page.getByText(/Vault Access - Standard/).first(),
    ).toBeVisible();
  });

  test("US1: cart page has a Checkout action that leads into the checkout flow", async ({
    page,
  }) => {
    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);

    const checkoutBtn = page
      .getByRole("link", { name: /checkout/i })
      .or(page.getByRole("button", { name: /checkout/i }));
    await expect(checkoutBtn.first()).toBeVisible();
    await checkoutBtn.first().click();

    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });
    expect(page.url()).toMatch(/\/checkout\/\d+/);
  });

  test("US1: completes checkout through Payment Example gateway", async ({
    page,
  }) => {
    test.slow();

    await addToCart(page, PRODUCT_STD);
    await page.goto(CART);

    await page
      .getByRole("link", { name: /checkout/i })
      .or(page.getByRole("button", { name: /checkout/i }))
      .first()
      .click();
    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });

    // Login step: choose "Continue as Guest" if presented.
    const guestBtn = page.getByRole("button", { name: /continue as guest/i });
    if (await guestBtn.count()) {
      await guestBtn.click();
      await page.waitForLoadState("networkidle");
    }

    // Order information step: contact info + Example payment gateway (on-site card).
    const contactGroup = page.getByRole("group", {
      name: /contact information/i,
    });
    await contactGroup.getByLabel("Email", { exact: true }).fill(TEST_EMAIL);
    await contactGroup
      .getByLabel("Confirm email", { exact: true })
      .fill(TEST_EMAIL);
    await page
      .getByLabel("Card number", { exact: true })
      .fill("4111111111111111");
    await page.getByLabel("CVV", { exact: true }).fill("123");

    await page.getByRole("button", { name: /continue to review/i }).click();

    // Review step: the button label is "Pay and complete purchase".
    await expect(
      page.getByRole("heading", { name: /review/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
    await page
      .getByRole("button", {
        name: /pay and complete purchase|complete purchase|pay/i,
      })
      .first()
      .click();

    // Completion step.
    await expect(
      page.getByRole("heading", { name: /transmission complete|thank/i }),
    ).toBeVisible({
      timeout: 30_000,
    });
  });
});

// ─── US2: Donations (standalone /donate flow) ────────────────────────────────

test.describe("US2 — donation flow (anonymous)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("US2: /donate page returns 200 and shows all five tier cards", async ({
    page,
  }) => {
    const res = await page.goto(DONATE);
    expect(res?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: /fund the vault/i }).first(),
    ).toBeVisible();
    for (const label of [
      "Supporter",
      "Advocate",
      "Guardian",
      "Steward",
      "Custom",
    ]) {
      await expect(
        page.getByText(new RegExp(label, "i")).first(),
      ).toBeVisible();
    }
  });

  test("US2: /product/4 redirects to /donate", async ({ page }) => {
    const res = await page.goto("/product/4");
    expect(res?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe("/donate");
  });

  test("US2: clicking a fixed tier card lands on the donation checkout", async ({
    page,
  }) => {
    test.slow();
    await page.goto(DONATE);
    await page
      .getByRole("button", { name: /donate \$25/i })
      .first()
      .click();
    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });
    const contactGroup = page.getByRole("group", {
      name: /contact information/i,
    });
    await expect(
      contactGroup.getByLabel("Email", { exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Card number", { exact: true })).toBeVisible();
  });

  test("US2: custom amount card creates an order with the entered amount", async ({
    page,
  }) => {
    test.slow();
    await page.goto(DONATE);

    const amountInput = page.locator('input[name="amount"]');
    await expect(amountInput).toBeVisible();
    await amountInput.fill("42.00");
    await amountInput.evaluate((el: HTMLInputElement) =>
      el.form?.requestSubmit(),
    );

    await page.waitForURL(/\/checkout\/\d+/, { timeout: 15_000 });
    expect(orderTotal(checkoutOrderId(page))).toBe("42 USD");
  });
});

// ─── Shop catalog page (/shop) ───────────────────────────────────────────────

test.describe("/shop catalog page (anonymous)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("shop page returns 200 and renders the hero", async ({ page }) => {
    const res = await page.goto(SHOP);
    expect(res?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: /^shop$/i }).first(),
    ).toBeVisible();
    await expect(page.getByText(/fund the vault/i).first()).toBeVisible();
  });

  test("shop page lists vault access products only (donations excluded)", async ({
    page,
  }) => {
    await page.goto(SHOP);
    await expect(
      page.getByText(/Vault Access - Standard/i).first(),
    ).toBeVisible();
    await expect(
      page.getByText(/Vault Access - Premium/i).first(),
    ).toBeVisible();
    await expect(
      page.getByText(/Donation to Lunar Archive Vault/i),
    ).toHaveCount(0);
  });

  test("shop card title link navigates to the product detail page", async ({
    page,
  }) => {
    await page.goto(SHOP);
    await page
      .getByRole("link", { name: /Vault Access - Standard/i })
      .first()
      .click();
    await page.waitForURL(/\/product\/\d+/);
    await expect(
      page.getByRole("heading", { name: /Vault Access - Standard/i }).first(),
    ).toBeVisible();
  });
});

// ─── Cart empty state ─────────────────────────────────────────────────────────

test.describe("Cart — empty state", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("empty cart page shows the themed empty-state message", async ({
    page,
  }) => {
    await emptyCart(page);
    await page.goto(CART);
    await expect(
      page.getByRole("heading", { name: /your cart is empty/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /back to shop/i }),
    ).toBeVisible();
  });
});
