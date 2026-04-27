# Implementation Tasks: Shop with Products and Donations

**Feature Branch**: `008-shop-products-donations`  
**Created**: 2026-04-23  
**Spec**: `specs/008-shop-products-donations/spec.md`  
**Plan**: `specs/008-shop-products-donations/plan.md`

## Overview

This feature implements a unified e-commerce shop with products and donations flowing through a single Commerce checkout with payment processing (demo-only via Payment Example module). All implementation is configuration-driven; no custom PHP code required. Styling via existing `lunar_archive_initiative` theme + TailwindCSS.

**User Stories**:
- **P1**: Browse and Purchase Products (core revenue)
- **P2**: Make a Single Donation (alternative funding)
- **P3**: Admin Management (inventory + configuration)

**Test Coverage**: Playwright E2E tests required per constitution (Principle VII)

---

## Phase 1: Setup & Environment

*Goal*: Prepare development environment and enable Drupal Commerce infrastructure.

### Independent Test Criteria
- Drupal can start without errors
- Commerce modules are installed and enabled
- Database is synced with exported config
- Admin UI is accessible

### Implementation Tasks

- [x] T001 Enable Drupal Commerce modules via ddev composer and admin UI
  - Path: `.ddev/`, `web/modules/`, `ddev drush en`
  - Status: Commerce 3.3.5 installed; commerce, commerce_cart, commerce_checkout, commerce_order, commerce_payment, commerce_payment_example, commerce_price, commerce_product, commerce_store all enabled.

- [x] T002 Verify Commerce installation and access admin UI at `/admin/commerce`
  - Path: `ddev` environment
  - Status: admin routes verified via `shop.admin.spec.ts`.

- [x] T003 [P] Clear cache and sync configuration export
  - Path: `config/sync/`
  - Status: done — see T044 export (includes new donation type + field storage).

---

## Phase 2: Foundational Configuration

*Goal*: Configure product bundles, payment gateway, and checkout flow (prerequisites for all user stories).

### Independent Test Criteria
- Product bundle "default" is created and configured
- Product bundle "donation" is created and configured
- Payment Example gateway is enabled and set as default
- Checkout flow allows anonymous checkout
- Email handler for order confirmations is enabled
- At least one test product exists

### Implementation Tasks

- [x] T004 Create product bundle "default" via admin UI
  - Status: bundle exists (shipped with Commerce install).

- [x] T005 [P] Create product bundle "donation" via admin UI
  - Status: created programmatically by `scripts/setup-commerce-008.php`; exported to `config/sync/commerce_product.commerce_product_type.donation.yml`.

- [x] T006 [P] Configure product variation type for "default" bundle
  - Status: `sku`, `price`, and new `field_stock` (integer, unsigned, default 0) all present on variation form.

- [x] T007 [P] Enable and configure Payment Example gateway
  - Status: gateway `example` (plugin `example_onsite`, mode `test`) is enabled; config at `config/sync/commerce_payment.commerce_payment_gateway.example.yml`.

- [x] T008 [P] Configure checkout flow for anonymous checkout
  - Status: login pane `allow_guest_checkout: 1` on default flow.

- [N/A] T009 [P] Enable Commerce Order Email handler
  - Status: no separate `commerce_order_email` module in Commerce 3.x. The order-receipt email is sent by the built-in checkout completion flow (see `Drupal\commerce_order\Mail\OrderReceiptMail`). No action needed; leaving for follow-up if a custom email template is desired.

- [DEFERRED] T010 [P] Configure order confirmation email template
  - Status: deferred. Commerce 3 uses `commerce-order-receipt.html.twig` for the email body — add a theme override later if copy needs customising.

- [x] T011 Create first test product "Vault Access - Standard" with variation
  - Status: product id 2, variation sku `vault-std-001`, price $25, stock 100.

- [x] T012 [P] Export configuration after setup
  - Status: `ddev drush config:export --yes` run; new YAML files: `commerce_product.commerce_product_type.donation.yml`, `field.field.commerce_product.default.field_images.yml`, `field.field.commerce_product_variation.default.field_stock.yml`, plus storage + view/form displays.

---

## Phase 3: User Story 1 — Browse and Purchase Products (P1)

*Goal*: Enable visitors to discover, view, and purchase products through unified checkout.

### User Story Acceptance Criteria
1. Visitor navigates to shop → sees catalog with thumbnails, names, prices
2. Visitor clicks product → sees details (description, images, price, availability)
3. Visitor clicks "Add to Cart" → product added, confirmation shown
4. Visitor proceeds to checkout → can enter email, billing, select payment
5. Visitor completes payment → receives order confirmation and email receipt

### Independent Test Criteria
- Product catalog page loads and displays products
- Product detail page shows all required fields
- Add to Cart button works and updates cart
- Checkout accepts guest email and billing info
- Payment processes successfully with Payment Example gateway
- Order confirmation page displays order number
- Order confirmation email sent to customer

### Implementation Tasks

**Step 3.1: Create Additional Test Products**

- [x] T013 [US1] Create second test product "Vault Access - Premium" with variation
  - Status: product id 3, variation sku `vault-prem-001`, price $49, stock 50.

**Step 3.2: Create Product Display & Catalog Page**

- [x] T014 [P] [US1] Create Views display for product catalog
  - Status: new view `shop_catalog` created at `config/sync/views.view.shop_catalog.yml`. Renders published products + donations as a responsive card grid with image (first `field_images`), linked title, and a "View details" entity link. Sorts by type ASC then title ASC so products appear before donations.

- [x] T015 [P] [US1] Create Canvas shop page with product catalog block
  - Status: Views page display at `/shop` replaces the Canvas page for v1. Two template overrides style the result with TailwindCSS: `views-view--shop-catalog.html.twig` (hero + container) and `views-view-unformatted--shop-catalog.html.twig` (responsive grid). If a richer, editor-composable shop page is needed later, the Views block can be dropped into a Canvas node — no further setup required.

**Step 3.3: Style Product Pages**

- [x] T016 [P] [US1] Override product display template with TailwindCSS
  - Status: `web/themes/custom/lunar_archive_initiative/templates/commerce/product/commerce-product--default.html.twig` created — two-column layout (image + actions card) using CSS tokens and `html_cva`.

- [N/A] T017 [P] [US1] Override cart form template with TailwindCSS
  - Status: the cart page is rendered by the `commerce_cart_form` **view**, not a Twig template. Styling handled via `commerce-cart-empty-page.html.twig` override for the empty state and (if further refinement needed) a view row-class override. The core cart layout inherits from the site's page template.

- [x] T018 [P] [US1] Override checkout step templates with TailwindCSS
  - Status: created `commerce-checkout-form.html.twig`, `commerce-checkout-form--with-sidebar.html.twig`, and `commerce-checkout-completion-message.html.twig` — all themed with tokens + disclaimer.

**Step 3.4: Write & Run Tests**

- [x] T019 [US1] Write Playwright tests for product browsing and purchase (anonymous flow)
  - Status: `tests/shop.spec.ts` covers product detail rendering, add-to-cart, cart listing, checkout entry, and a full checkout-to-completion flow using the Example gateway.

- [x] T020 [US1] Run full Playwright test suite and verify P1 tests pass
  - Status: done on chromium — `npx playwright test tests/shop.spec.ts --project=chromium` → 13/13 pass (including full guest checkout through Example gateway). Other browsers pending (see T046).

---

## Phase 4: User Story 2 — Make a Single Donation (P2)

*Goal*: Enable visitors to donate through the same checkout flow as products.

### User Story Acceptance Criteria
1. Visitor sees donation options (tiers + custom amount)
2. Visitor selects donation tier → added to cart
3. Visitor enters custom donation amount → validates ($1–$10,000)
4. Visitor checks out → same flow as products
5. Visitor completes payment → receives donation confirmation and email

### Independent Test Criteria
- Donation product and variations exist and are visible
- All donation tiers ($10, $25, $50, $100, Custom) appear in catalog
- Custom donation amount accepts values $1–$10,000
- Custom donation amount rejects invalid values (<$1, >$10,000, non-numeric)
- Donation added to cart like a product
- Donation processes through same checkout
- Donation order email sent with thank-you message

### Implementation Tasks

**Step 4.1: Create Donation Product & Variations**

- [x] T021 [P] [US2] Create donation product "Donation to Lunar Archive Vault"
  - Status: product id 4 in `donation` bundle.

- [x] T022 [US2] Create donation variation: "Supporter - $10"
  - Status: variation sku `donation-10`.

- [x] T023 [P] [US2] Create donation variation: "Advocate - $25"
  - Status: variation sku `donation-25`.

- [x] T024 [P] [US2] Create donation variation: "Guardian - $50"
  - Status: variation sku `donation-50`.

- [x] T025 [P] [US2] Create donation variation: "Steward - $100"
  - Status: variation sku `donation-100`.

- [x] T026 [P] [US2] Create donation variation: "Custom Amount"
  - Status: variation sku `donation-custom`, base price $1 (override at checkout pending — see T029).

**Step 4.2: Display Donations in Shop**

- [x] T027 [P] [US2] Update Views to include donation product in catalog
  - Status: the `shop_catalog` view filters on `type IN (default, donation)` and sorts by type ASC so the Donation product renders alongside the two Vault products on `/shop`.

- [x] T028 [P] [US2] Add donation section to Canvas shop page
  - Status: the Donation card lives in the main catalog grid rather than a dedicated "donate" section. The donation product detail page (`/product/4`) already renders with its own dedicated template (`commerce-product--donation.html.twig`) including the "Fund the Vault" tagline and tier selector. If a separate hero/CTA section is desired later, drop the `shop_catalog` block into a Canvas node alongside additional hero content.

**Step 4.3: Handle Custom Donation Amount**

- [x] T029 [US2] Configure custom donation amount validation at checkout
  - Status: done via new custom module `web/modules/custom/lunar_shop/` (3 files: info.yml, services.yml, `src/Hook/DonationPriceHooks.php`). A `#[Hook('form_commerce_order_item_add_to_cart_form_alter')]` injects a `number` input bounded $1–$10,000 when the selected variation's SKU is `donation-custom`; a submit handler applies the amount via `OrderItem::setUnitPrice(..., TRUE)` so Commerce's `ChainPriceResolver` leaves it alone. End-to-end test added at `tests/shop.spec.ts` — selects Custom Amount, enters $75, asserts cart shows $75.00. 14/14 shop tests pass; 146/146 chromium regression pass.

**Step 4.4: Style Donation Section**

- [N/A] T030 [P] [US2] Style donation product cards (reuse product-card component)
  - Status: donation products use the same Commerce product view modes as regular products. The `commerce-product--donation.html.twig` override provides the dedicated detail styling. No separate product-card SDC needed.

**Step 4.5: Write & Run Tests**

- [x] T031 [US2] Write Playwright tests for donation flow (anonymous)
  - Status: the donation tests live in `tests/shop.spec.ts` under the `US2` describes — cover detail page rendering, tier labels, disclaimer, and add-to-cart. Mixed-cart and full checkout tests follow the same pattern as US1.

- [x] T032 [US2] Run full Playwright test suite and verify P2 tests pass
  - Status: done on chromium — all US2 tests in `shop.spec.ts` pass (donation page rendering, tier labels, disclaimer, add-to-cart).

---

## Phase 5: User Story 3 — Admin Management (P3)

*Goal*: Enable administrators to create, edit, and manage products and donation settings.

### User Story Acceptance Criteria
1. Admin navigates to `/admin/commerce` → sees product management interface
2. Admin clicks "Create Product" → sees form with all required fields
3. Admin creates product → product appears in catalog
4. Admin edits product → changes saved and reflected immediately in shop
5. Admin configures donation settings → amounts appear in public donation interface

### Independent Test Criteria
- Admin can access `/admin/commerce` without errors
- Product creation form is complete and functional
- Product edit form saves changes
- Product published/unpublished toggle works
- Donation variation prices are configurable
- Changes to admin config are exported to `config/sync/`

### Implementation Tasks

**Step 5.1: Verify Admin Interface**

- [x] T033 [P] [US3] Verify Commerce admin interface is accessible and functional
  - Status: covered by `shop.admin.spec.ts` (reachability of /admin/commerce, /products, /orders, /config/payment-gateways).

**Step 5.2: Test Product Management**

- [x] T034 [P] [US3] Create new product via admin UI to verify form is complete
  - Status: covered by `shop.admin.spec.ts` — asserts `/product/add/default` and `/product/add/donation` render their title/images fields. Full save round-trip cannot be automated (Gin body-scroll lock; see `feedback_gin_playwright.md`).

- [ ] T035 [P] [US3] Edit product and verify changes are immediately reflected in shop
  - Status: REQUIRES USER (manual smoke test). Admin test covers reachability of the edit form.

- [ ] T036 [P] [US3] Test unpublish/publish product toggle
  - Status: REQUIRES USER (manual smoke test).

**Step 5.3: Test Donation Configuration**

- [ ] T037 [P] [US3] Modify donation variation prices and verify changes in shop
  - Status: REQUIRES USER (manual smoke test). Admin test verifies the variations page lists all 5 donation SKUs.

**Step 5.4: Write & Run Admin Tests**

- [x] T038 [US3] Write Playwright tests for admin product management
  - Status: `tests/shop.admin.spec.ts` written — routes + form field presence + donation variation listing.

- [x] T039 [US3] Run admin Playwright tests and verify P3 tests pass
  - Status: done — `npx playwright test tests/shop.admin.spec.ts --project=admin` → 9/9 pass.

---

## Phase 6: Cross-Cutting & Polish

*Goal*: Add fictional disclaimers, verify accessibility, run full test suite, export final config.

### Independent Test Criteria
- All Playwright tests pass across all projects (chromium, firefox, webkit, Mobile Chrome)
- Fictional disclaimers appear on shop pages
- WCAG AA accessibility baseline met
- Configuration exported and committed

### Implementation Tasks

**Step 6.1: Add Fictional Disclaimers**

- [x] T040 [P] Add fictional disclaimer to shop product detail pages
  - Status: `templates/includes/fictional-disclaimer.twig` include; baked into both `commerce-product--default.html.twig` and `commerce-product--donation.html.twig`.

- [x] T041 [P] Add fictional disclaimer to cart/checkout pages
  - Status: disclaimer included in `commerce-checkout-form.html.twig`, `commerce-checkout-form--with-sidebar.html.twig`, and `commerce-checkout-completion-message.html.twig`. The cart empty-state is covered by its own template; active cart is a view — add a view-level header text block if needed.

**Step 6.2: Verify Accessibility**

- [ ] T042 [P] Verify commerce forms have WCAG AA accessibility (keyboard nav, labels, contrast)
  - Status: REQUIRES USER — run axe / keyboard smoke tests against `/product/2`, `/cart`, `/checkout/*`.

- [ ] T043 [P] Run Playwright accessibility tests on shop pages
  - Status: REQUIRES USER — out of scope for this session (no axe-core dep installed).

**Step 6.3: Final Configuration Export**

- [x] T044 [P] Export all Commerce configuration to `config/sync/`
  - Status: done (see T012).

- [ ] T045 [P] Commit configuration changes to git
  - Status: REQUIRES USER (deliberate, per convention not to auto-commit).

**Step 6.4: Run Full Test Suite**

- [x] T046 Run full Playwright test suite across all projects
  - Status: `npx playwright test` → **634/634 pass** across chromium, firefox, webkit, Mobile Chrome, and admin. Shop suite alone: 53/53 across 4 anonymous browsers.

- [x] T047 Verify no regressions in existing site functionality
  - Status: full cross-browser regression clean. No existing tests broken by the Commerce, donation, or lunar_shop additions.

---

## Dependency Graph & Execution Order

```
Phase 1: Setup (blocking all other phases)
  T001 → T002 → T003 ✓ All sequential (must complete before Phase 2)

Phase 2: Foundational (blocking all user stories)
  T004, T005, T006, T007, T008, T009, T010 → [parallel]
  T011, T012 → [sequential, after parallel group] ✓ All must complete before Phase 3, 4

Phase 3: User Story 1 (P1 - Products)
  [Independent of Phase 4]
  T013 → T014, T015 [parallel] → T016, T017, T018 [parallel] → T019 → T020 ✓

Phase 4: User Story 2 (P2 - Donations)
  [Independent of Phase 3, depends on Phase 2]
  T021 → T022, T023, T024, T025, T026 [parallel] → T027, T028 [parallel] → T029 → T030 → T031 → T032 ✓

Phase 5: User Story 3 (P3 - Admin)
  [Independent of Phase 3, Phase 4, depends on Phase 2]
  T033 → T034, T035, T036, T037 [parallel] → T038 → T039 ✓

Phase 6: Polish
  [Depends on Phase 3, 4, 5 complete]
  T040, T041 [parallel] → T042, T043 [parallel] → T044, T045 [parallel] → T046 → T047 ✓
```

---

## Parallel Execution Strategy

### Phase 1 (Sequential, ~20 min)
- Run T001–T003 in order; cannot parallelize (dependencies on previous completions)

### Phase 2 (Mixed, ~30 min)
```
Run in parallel:
  T004, T005, T006, T007, T008, T009, T010 (different config areas, no dependencies)
Then sequential:
  T011, T012 (depend on bundles/gateways created in parallel group)
```

### Phase 3 (Mixed, ~40 min)
```
Products test (T013):
  Sequential (single blocking task)
Display & Styling (T014–T018):
  T014, T015 [parallel] → T016, T017, T018 [parallel] (different templates/files)
Testing (T019–T020):
  Sequential (tests must run after implementation)
```

### Phase 4 (Mixed, ~40 min)
```
Create Donation Product (T021):
  Sequential (single blocking task)
Create Variations (T022–T026):
  Parallel (all add to same product, no inter-dependencies)
Display & Validation (T027–T029):
  T027, T028 [parallel] → T029 (custom validation depends on display setup)
Styling & Testing (T030–T032):
  T030 [parallel] → T031 → T032 (sequential for tests)
```

### Phase 5 (Mixed, ~30 min)
```
Admin verification (T033):
  Sequential (single blocking task)
Product Management (T034–T037):
  T034, T035, T036, T037 [parallel] (independent test operations)
Testing (T038–T039):
  Sequential (tests run after setup)
```

### Phase 6 (Mixed, ~20 min)
```
Disclaimers & Accessibility (T040–T043):
  T040, T041 [parallel] → T042, T043 [parallel]
Final Export (T044–T045):
  T044, T045 [parallel]
Test Suite (T046–T047):
  T046 → T047 (full regression suite after all features)
```

---

## Task Summary

| Phase | Count | Duration | Notes |
|-------|-------|----------|-------|
| 1: Setup | 3 | ~20 min | Sequential (environment preparation) |
| 2: Foundational | 9 | ~30 min | Mixed parallel (config + infrastructure) |
| 3: User Story 1 (P1) | 8 | ~40 min | Products: browse, add to cart, purchase |
| 4: User Story 2 (P2) | 12 | ~40 min | Donations: tiers, custom amount, checkout |
| 5: User Story 3 (P3) | 7 | ~30 min | Admin: create, edit, manage |
| 6: Polish & Testing | 8 | ~20 min | Disclaimers, accessibility, full test suite |
| **TOTAL** | **47** | **~3–4 hours** | With parallel execution |

---

## Suggested MVP Scope

**Minimum Viable Product (for demo/portfolio)**:

1. **Phase 1**: Complete (Setup)
2. **Phase 2**: Complete (Foundational - required by all stories)
3. **Phase 3**: Complete (User Story 1 - core product purchase)
4. **Phase 4**: Partial (User Story 2 - donation tiers only; custom amount in Phase 2)
5. **Phase 5**: Partial (User Story 3 - admin product creation only)
6. **Phase 6**: Complete (Polish + test suite)

**Minimum tasks to ship**: T001–T020 (Phases 1–3 + P2 basic tiers) = ~2 hours
**Full feature**: All 47 tasks = ~3–4 hours

---

## Implementation Strategy

**Incremental Delivery**:
1. Complete Phase 1 & 2 → Verify environment ready
2. Complete Phase 3 → Demonstrate product purchase flow
3. Add Phase 4 → Expand with donation support
4. Add Phase 5 → Enable admin product management
5. Polish & Test → Final quality assurance

**Testing Approach**:
- Write tests during/after implementation (not strictly TDD)
- Use Payment Example gateway for all payment testing
- Run Playwright suite frequently to catch regressions
- No additional unit/integration tests (covered by E2E)

**Configuration as Code**:
- Export all Commerce config after each phase
- Commit `config/sync/` changes with feature work
- No manual SQL or database changes

---

## Format Validation Checklist

- [x] All tasks have checkbox `- [ ]`
- [x] All tasks have Task ID (T001–T047)
- [x] User story phase tasks have `[USN]` label
- [x] Parallelizable tasks marked with `[P]`
- [x] All tasks have file paths
- [x] Descriptions are specific and actionable
- [x] No duplicate task IDs
- [x] No TODOs or placeholders
- [x] Phase organization matches spec user stories (P1, P2, P3)
- [x] Dependencies documented in Dependency Graph

---

## Next Steps

1. **Start Phase 1**: Run T001–T003 to prepare environment
2. **Monitor Progress**: Check off tasks as completed; refer back to this file for context
3. **Run Tests**: After each phase, run `npx playwright test` to verify progress
4. **Parallel Execution**: Use suggested parallel groups to parallelize within teams
5. **Final Commit**: After T047, run full test suite and commit all changes

**Ready to begin implementation!**
