# Design: Standalone Donation Flow (008 redesign)

**Date**: 2026-04-27
**Branch**: `008-shop-products-donations`
**Status**: Draft — pending approval before implementation planning
**Supersedes**: User Story 2 ("Make a Single Donation") implementation in `spec.md`. The original FR-015 through FR-020 still apply; the realisation differs.

## Background

Feature 008 originally modelled donations as just another shop product: a `donation` Commerce product (ID 4) with five variations (Supporter $10, Advocate $25, Guardian $50, Steward $100, Custom Amount), wired into the same cart and checkout flow as physical/digital shop products. A `DonationPriceHooks` form alter overrode the unit price when the "Custom Amount" variation was selected.

The post-implementation walkthrough (see `followups.md`) flagged the donation tier UI as generic — but the bigger issue is conceptual: a donation is not a product. It does not need a cart. It does not need a shipping address. It does not need to be combined with shop items in one transaction. The shared pipeline forced the donation experience to inherit shop-cart conventions that confuse the intent.

## Goal

Fork donations into a parallel flow, separated from shop products at every layer of Commerce. Visitors hit a dedicated `/donate` page, pick a tier (or enter a custom amount), and go straight to a streamlined donation checkout — no cart UI, no shipping, no shop CTA mixed in. Shop and donation transactions are mutually exclusive: separate order types, separate order item types, separate variation types, separate checkout flows.

## User Experience

1. Visitor sees the navbar's "Fund the Vault" CTA. It now links to `/donate`.
2. Visitor lands on `/donate` — a Canvas-authored page with intro copy and a row of pricing cards.
3. Five cards: Supporter $10, Advocate $25, Guardian $50, Steward $100 (each a "Donate $N" button), plus a Custom card with a `$1–$10,000` number input and its own "Donate" button.
4. Clicking any card's CTA submits a small POST form to the `lunar_shop.donation.start` route. The dynamic donation block generates the CSRF token internally and starts an anonymous session so the token can validate on POST; content authors only configure tier content. The visitor never sees a cart.
5. The visitor lands on a streamlined checkout page: just email and payment fields. They submit, and see a custom thank-you page ("Thank you for your $25 contribution to the Lunar Archive Initiative…").
6. They receive a donation-specific email (different copy from shop order receipts).

A visitor who has shop items in their cart and donates is not affected — separate order types means separate carts. The navbar cart icon continues to show only the shop cart count.

## Non-Goals

- Recurring donations.
- Tax-deductible receipts (deferred until a real payment gateway is wired in; FR-019 in original spec).
- Donor accounts or donor history pages.
- Multi-currency support.
- Combining a donation with a shop purchase in one transaction (deliberately out of scope per UX requirement).

## Architecture

### Commerce data model split

Today:

```
donation product type → default variation type → default order item type → default order type → default checkout flow
```

After:

```
donation product type → donation variation type → donation order item type → donation order type → donation checkout flow
```

**New config** (all in `config/sync/`):

| File | Purpose |
|------|---------|
| `commerce_product.commerce_product_variation_type.donation.yml` | New variation type. Inherits price; no inventory tracking. |
| `commerce_order.commerce_order_item_type.donation.yml` | New order item type. Purchasable entity = donation variation type. |
| `commerce_order.commerce_order_type.donation.yml` | New order type. Order item type = `donation`. Checkout flow = `donation`. Workflow = standard order workflow (no shipping states). |
| `commerce_checkout.commerce_checkout_flow.donation.yml` | New checkout flow (see below). |

**Updated config**:

| File | Change |
|------|--------|
| `commerce_product.commerce_product_type.donation.yml` | `variationType`: `default` → `donation`. |
| `views.view.shop_catalog.yml` | Filter products by type: include only `default` (exclude `donation`). |

**Variation migration**: The 5 donation variations are presently `default`-type. Update `scripts/setup-commerce-008.php` to (1) idempotently delete any existing donation variations attached to the donation product, (2) recreate them under the `donation` variation type. This is a dev/portfolio environment with no production orders; deletion is safe and the script remains the source of truth on a fresh install.

### `/donate` page

A Canvas content node with path alias `/donate`, title "Donate". Authored once and assembled in Canvas XB the same way as feature 005's utility pages. The page contains an intro/hero region (Canvas-editable) and one new block: `donation_tier_cards`.

### `donation_tier_cards` block plugin

- Path: `web/modules/custom/lunar_shop/src/Plugin/Block/DonationTierCardsBlock.php`.
- Loads active donation variations from the donation product (sorted by base price ascending) via injected `entity_type.manager`.
- Renders its card grid via the module theme hook/template `lunar_shop_donation_tier_cards` / `templates/donation-tier-cards.html.twig`.
- This block is the **only** donation component exposed to Canvas. Editors place the block component on the `/donate` Canvas page; the individual tier cards are implementation details and are not separately placeable Canvas components.
- Cache: list cache tags from donation variations + the donation product entity, so admin tier-amount edits invalidate the rendered block.

### Internal block markup

The block template renders the same no-JS form behavior directly:

- **Fixed tier**: tier name, formatted price, optional blurb, CTA button. The whole card is a `<form method="post" action="{{ path('lunar_shop.donation.start') }}">` with hidden `variation_id` and server-generated `form_token`; submit button is the styled CTA.
- **Custom**: same wrapper, but body contains `<input type="number" min="1" max="10000" step="0.01" name="amount" required>` and the CTA submits the form.

No client-side JS required. Graceful no-JS submission.

### Donation start controller

- Route: `lunar_shop.donation.start` → `POST /donate/start` only. Defined in `web/modules/custom/lunar_shop/lunar_shop.routing.yml`.
- Class: `Drupal\lunar_shop\Controller\DonationController::start(Request $request)`.
- Steps:
  1. Validate the hidden `form_token` generated by `DonationTierCardsBlock`. Mismatch → 403.
  2. Load and validate variation: must exist, must be of `donation` variation type, must be active. Otherwise redirect to `/donate` with `Messenger::addError`.
  3. Resolve unit price:
     - If `variation.sku === 'donation-custom'`: validate `amount` is numeric, between `$1` and `$10,000`. Out of bounds → redirect to `/donate` with error. Build `Price($amount, 'USD')`.
     - Else: use `variation.getPrice()`.
  4. Create a fresh donation cart via `commerce_cart.cart_provider::createCart('donation', $store, $currentUser)`. Each click is a fresh intent — we do not reuse stale donation drafts. Commerce's draft-order cleanup handles abandoned carts.
  5. Create order item of type `donation`, purchased_entity = variation, quantity = 1, unit_price = resolved price. For custom amounts, set the `overridden` flag so `ChainPriceResolver` does not recalculate.
  6. Add to cart via `commerce_cart.cart_manager::addOrderItem`.
  7. Redirect to `Url::fromRoute('commerce_checkout.form', ['commerce_order' => $cart->id()])`.

### `DonationOrderFactory` service

Holds the validation logic and cart/order-item creation so the controller stays thin and the logic is testable.

- Path: `web/modules/custom/lunar_shop/src/Service/DonationOrderFactory.php`.
- Constants `MIN_AMOUNT = 1`, `MAX_AMOUNT = 10000`, `CUSTOM_SKU = 'donation-custom'` move here from the deprecated `DonationPriceHooks`.
- Registered in `lunar_shop.services.yml`. Injected: `commerce_cart.cart_provider`, `commerce_cart.cart_manager`, `entity_type.manager`, `commerce_store.current_store`, `current_user`.

### Donation checkout flow

`config/sync/commerce_checkout.commerce_checkout_flow.donation.yml`:

- Two steps: `order_information`, `complete`. No review step (donations are simple — review adds friction).
- Login pane disabled (allow guest, no login prompt).
- `order_information` step contains:
  - `contact_information` pane (email only, `double_entry: false`)
  - `payment_information` pane (payment_example gateway selection)
- `complete` step contains:
  - `completion_message` pane configured with custom donation copy, e.g.:
    > "Thank you for your contribution to the Lunar Archive Initiative. Your donation directly funds the preservation of the vault. A confirmation has been sent to your email."
  - Includes the order number and donation amount in the rendered output.
- `display_checkout_progress: false` (single-step flow does not benefit from a progress indicator).

### Email

- Custom Twig template `donation-receipt.html.twig` in `web/modules/custom/lunar_shop/templates/`.
- Implementation via `hook_mail_alter` in `lunar_shop.module`: when key is `commerce_order_receipt` and the order's bundle is `donation`, swap the subject to "Thank you for your donation" and the body to the donation template (with order number, amount, date). Default email behaviour for shop orders is unchanged.
- The site has `easy_email` installed; using core mail + `hook_mail_alter` is sufficient for v1 and avoids creating a new email entity. Migration to `easy_email` is a future polish item if other transactional emails follow.

### Existing donation product cleanup

- Unpublish the donation product (`status = FALSE`). Still editable in `/admin/commerce/products` so admins can manage tier prices.
- Add a redirect from `/product/4` → `/donate` via the `redirect` module (already installed per `core.extension.yml`). Config: `config/sync/redirect.redirect.<uuid>.yml`. 301 redirect.
- Update `views.view.shop_catalog.yml` to filter products by type: include only types that are not `donation` (use a "Bundle (Product)" filter set to `default`).

### Navbar CTA repoint

Single change in the navbar SDC's default link: `themes/custom/lunar_archive_initiative/components/navbar/navbar.twig`. Update the "Fund the Vault" link's `href` to `/donate`. The CTA already lives inside `{% block links %}`, so editorial overrides via Canvas continue to work.

### Existing `DonationPriceHooks` removal

- Delete `web/modules/custom/lunar_shop/src/Hook/DonationPriceHooks.php`.
- Remove its service definition from `lunar_shop.services.yml`.
- All custom-amount logic, SKU check, and price-override handling lives in `DonationOrderFactory`.

## Mixing Prevention

Commerce keys carts by order type. Adding a donation creates an order of type `donation`; adding a shop product creates an order of type `default`. They do not share a cart. The navbar's existing cart block reads only the `default` cart, so a donor with a shop cart sees their shop count unaffected. This separation is "free" from the data-model split — no custom blocking logic required.

## Tests

Update `tests/shop.spec.ts`:

- US2 (donation flow) tests rewrite. New path: visit `/donate`, click "Donate $25" tier card, expect redirect to `/checkout/{order_id}`, fill email + payment, submit, assert thank-you page contains donation copy and the donation amount.
- Add a second test for the custom-amount card: enter $42, submit, assert checkout shows $42 and complete page reflects it.
- Update US1 expectations: shop catalog must NOT include the donation product.

Update `tests/shop.admin.spec.ts`:

- Verify the donation product is still editable in `/admin/commerce/products` even though unpublished.

Add or extend a navbar/header test:

- Assert the "Fund the Vault" CTA link points to `/donate`.

## Migration / Rollout

Single branch; no feature flag needed. Order of operations on merge:

1. Run setup script (recreates donation variations under the new variation type and creates the `/donate` Canvas node if not present).
2. Run `ddev drush config:import --yes` (creates new order type, order item type, variation type, checkout flow; updates donation product type; updates shop_catalog view; redirect; etc.).
3. Run `ddev drush cache:rebuild`.
4. Run `npx playwright test` to verify the suite is green.

## Files Added / Changed / Removed

**New**:

- `config/sync/commerce_product.commerce_product_variation_type.donation.yml`
- `config/sync/commerce_order.commerce_order_item_type.donation.yml`
- `config/sync/commerce_order.commerce_order_type.donation.yml`
- `config/sync/commerce_checkout.commerce_checkout_flow.donation.yml`
- `config/sync/redirect.redirect.<uuid>.yml`
- `web/modules/custom/lunar_shop/src/Plugin/Block/DonationTierCardsBlock.php`
- `web/modules/custom/lunar_shop/src/Controller/DonationController.php`
- `web/modules/custom/lunar_shop/src/Service/DonationOrderFactory.php`
- `web/modules/custom/lunar_shop/lunar_shop.routing.yml`
- `web/modules/custom/lunar_shop/lunar_shop.module` (for `hook_mail_alter`)
- `web/modules/custom/lunar_shop/templates/donation-receipt.html.twig`
- `web/modules/custom/lunar_shop/templates/donation-tier-cards.html.twig`
- Canvas page node for `/donate` (created via the setup script)

**Changed**:

- `config/sync/commerce_product.commerce_product_type.donation.yml` (variationType)
- `config/sync/views.view.shop_catalog.yml` (filter)
- `web/themes/custom/lunar_archive_initiative/components/navbar/navbar.twig` (CTA href)
- `web/modules/custom/lunar_shop/lunar_shop.services.yml` (remove `DonationPriceHooks`; add `DonationOrderFactory`)
- `scripts/setup-commerce-008.php` (recreate variations under donation variation type, ensure `/donate` Canvas node)
- `tests/shop.spec.ts` (US2 rewrite; US1 catalog filter assertion)
- `tests/shop.admin.spec.ts` (donation product still editable when unpublished)

**Removed**:

- `web/modules/custom/lunar_shop/src/Hook/DonationPriceHooks.php`

## Open Questions

None at design time. Implementation may surface details around:

- Exact `payment_example` gateway behaviour when shipping is omitted from the checkout flow (verify during implementation that no pane silently expects a shipping profile).
- Canvas page export strategy for `/donate` — node content is not exportable as config, so the setup script must idempotently create/update the node.
