# Quickstart: Shop Setup & Configuration

**Date**: 2026-04-23  
**Feature**: 008-shop-products-donations  
**Goal**: Enable Commerce modules, configure product bundles, payment gateways, and test the end-to-end flow.

---

## Part 1: Enable Drupal Commerce Modules

### Step 1.1: Install via Composer

```bash
cd /home/vinicius/lunar_archive_initiative
ddev composer require drupal/commerce drupal/commerce_payment_example
```

**What this installs**:
- `drupal/commerce` — core Commerce modules (product, cart, checkout, order, payment)
- `drupal/commerce_payment_example` — demo payment gateway

**Expected output**:
```
Using version ^2.x for drupal/commerce
Using version ^2.x for drupal/commerce_payment_example
```

### Step 1.2: Enable Modules in Drupal Admin

Via DDEV:
```bash
ddev drush en commerce_product commerce_cart commerce_checkout commerce_order commerce_payment commerce_payment_example -y
```

Or via Drupal admin UI:
1. Navigate to `/admin/modules`
2. Search "commerce"
3. Enable:
   - Commerce (core)
   - Commerce Cart
   - Commerce Checkout
   - Commerce Order
   - Commerce Product
   - Commerce Payment
   - Commerce Payment Example
4. Click "Install"

### Step 1.3: Verify Installation

```bash
ddev drush en
```

Look for `commerce_*` modules in the enabled list.

---

## Part 2: Configure Product Bundle

### Step 2.1: Create Default Product Bundle (if not auto-created)

Via Drupal admin:
1. Navigate to `/admin/commerce/product-bundles`
2. Click "Add product bundle"
3. **Name**: "Default Product"
4. **Machine name**: `default`
5. Click "Create"

**Or** use drush (if needed):
```bash
ddev drush commerce-product-bundle-create "Default Product" default
```

### Step 2.2: Add Fields to Product Bundle

Navigate to `/admin/commerce/product-bundles/default/fields`:

**Required fields** (likely auto-created by Commerce):
- `title` — Text, machine name: `title`
- `body` — Text (formatted), machine name: `body`

**Add custom field**:
- **Field name**: Images
- **Machine name**: `field_images`
- **Type**: Image (unlimited cardinality)
- **Widget**: Image
- **Settings**: Max 5MB, PNG/JPG only

### Step 2.3: Configure Product Variation Type

Via Drupal admin → `/admin/commerce/product-variations`:

**Bundle**: `default`  
**Fields** (auto-created by Commerce):
- `sku` — Text (machine name: `sku`)
- `title` — Text (machine name: `title`)
- `price` — Price (machine name: `price`)

**Add Inventory field** (if `commerce_stock` not enabled):

If stock tracking not present:
```bash
ddev drush en commerce_stock -y
```

Then configure stock field on product variation form.

---

## Part 3: Configure Payment Gateway

### Step 3.1: Enable Payment Example Gateway

Via Drupal admin → `/admin/commerce/payment-gateways`:

1. Click "Add payment gateway"
2. **Name**: "Demo Payment"
3. **Plugin**: "Example (for testing and development)"
4. **Payment mode**: "Test"
5. **Conditions**: Leave blank (all orders use this gateway)
6. Click "Save"

**Or** via drush:
```bash
ddev drush cedit system.setting --key commerce.payment_gateway_example_settings
```

Verify:
```bash
ddev drush commerce-payment-gateway:list
```

Output should show: `demo_payment | Example` as available.

---

## Part 4: Configure Checkout Flow

### Step 4.1: Review Default Checkout Flow

Via Drupal admin → `/admin/commerce/config/checkout-flows`:

**Expected**: "Default" checkout flow is created automatically.

**Checkout steps** (in order):
1. Login (skip if guest allowed)
2. Billing information
3. Review order
4. Payment
5. Completion

### Step 4.2: Configure Checkout Settings

Via `/admin/commerce/config/checkout-flows/default`:

- **Name**: "Default"
- **Display**: Allow anonymous checkout? **Yes** (required by spec)
- **Billing information step**: Enabled (collect email, address)
- **Login step**: Optional (allow guest)
- Click "Save"

---

## Part 5: Configure Email Notifications

### Step 5.1: Enable Order Email Module

```bash
ddev drush en commerce_order_email -y
```

### Step 5.2: Configure Order Confirmation Email

Via Drupal admin → `/admin/commerce/config/order-email-settings`:

1. **Default**: Check "Enabled"
2. **Send to**: `@order.mail` (customer email)
3. **Subject**: "Your Order #[order:order_number]"
4. **Body**: Customize with order details
   ```
   Thank you for your purchase!
   
   Order #: [order:order_number]
   Date: [order:created]
   Total: [order:total_price]
   ```
5. Click "Save"

---

## Part 6: Create Test Products

### Step 6.1: Navigate to Product Admin

Via Drupal admin → `/admin/commerce/products` or `/admin/commerce/products/add/default`

### Step 6.2: Create First Product

1. **Title**: "Vault Access - Standard"
2. **Description**: "Access to the Lunar Archive Vault with standard features."
3. **Images**: Upload a test image
4. **Status**: Published
5. Click "Create product"

### Step 6.3: Configure Variation

On the product edit page, scroll to "Variations" section:

1. Click "Add variation"
2. **SKU**: `vault-std-001`
3. **Price**: `25.00` USD
4. **Stock**: `100`
5. Click "Save"

### Step 6.4: Create Second Product

Repeat steps 6.2–6.3 with:
- **Title**: "Vault Access - Premium"
- **SKU**: `vault-prem-001`
- **Price**: `49.00` USD

---

## Part 7: Create Donation Product & Variations

### Step 7.1: Create Donation Product Bundle (if not auto-created)

Via Drupal admin → `/admin/commerce/product-bundles`:

1. Click "Add product bundle"
2. **Name**: "Donation"
3. **Machine name**: `donation`
4. Click "Create"

### Step 7.2: Create Donation Product

Via Drupal admin → `/admin/commerce/products/add/donation`:

1. **Title**: "Donation to Lunar Archive Vault"
2. **Description**: "Support the mission to preserve and fund the Lunar Archive Vault. Every contribution helps."
3. **Status**: Published
4. Click "Create product"

### Step 7.3: Add Donation Variations (Tiers)

On the product edit page, scroll to "Variations" section and create these variations:

**Variation 1: Supporter Tier**
1. Click "Add variation"
2. **SKU**: `donation-10`
3. **Title**: "Supporter - $10"
4. **Price**: `10.00` USD
5. **Stock**: Leave blank (donations don't need inventory)
6. Click "Save"

**Variation 2: Advocate Tier**
1. Click "Add variation"
2. **SKU**: `donation-25`
3. **Title**: "Advocate - $25"
4. **Price**: `25.00` USD
5. Click "Save"

**Variation 3: Guardian Tier**
1. Click "Add variation"
2. **SKU**: `donation-50`
3. **Title**: "Guardian - $50"
4. **Price**: `50.00` USD
5. Click "Save"

**Variation 4: Steward Tier**
1. Click "Add variation"
2. **SKU**: `donation-100`
3. **Title**: "Steward - $100"
4. **Price**: `100.00` USD
5. Click "Save"

**Variation 5: Custom Amount**
1. Click "Add variation"
2. **SKU**: `donation-custom`
3. **Title**: "Custom Amount (Min $1, Max $10,000)"
4. **Price**: `1.00` USD (base price; customer will override at checkout)
5. Click "Save"

### Step 7.4: Donation Product Complete

Now you have a "Donation to Lunar Archive Vault" product with 5 variations:
- Suggested tiers: $10, $25, $50, $100
- Custom donation option (validated $1–$10,000 at checkout)

These variations appear just like product variations in the shop.

---

## Part 8: Test End-to-End Flow

### Step 8.1: Create a Test Cart

1. Open the shop page (or product page, if configured)
2. Find "Vault Access - Standard" product
3. Click "Add to Cart"
4. Verify cart shows 1 item

### Step 8.2: Proceed to Checkout

1. Go to Cart page (`/cart`)
2. Click "Proceed to Checkout"
3. **Billing Email**: Enter test email (e.g., `test@example.com`)
4. **Billing Address**: Fill in test address (use "Test City", "12345")
5. Click "Continue"

### Step 8.3: Review Order

1. Verify order summary shows correct items and total
2. Click "Continue"

### Step 8.4: Payment

1. **Payment method**: Select "Demo Payment"
2. **Card number**: Use any test card (e.g., `4111111111111111`)
3. **Expiration**: Any future date
4. Click "Pay"

### Step 8.5: Verify Order Completion

1. Should see "Order Complete" confirmation page
2. Verify email received at test email address
3. Navigate to `/admin/commerce/orders` and verify order appears

### Step 8.6: Test Donation Purchase

1. Open the shop page and find "Donation to Lunar Archive Vault" product
2. Click "Guardian - $50" variation
3. Click "Add to Cart"
4. Verify cart shows donation item
5. Proceed to checkout (same as Step 8.2)
6. Fill billing email and address
7. Review order (should show donation item)
8. Select "Demo Payment"
9. Complete payment
10. Verify order complete confirmation
11. Check email received with order confirmation (includes donation)
12. Navigate to `/admin/commerce/orders` and verify order appears with donation item

### Step 8.7: Test Custom Donation

1. Find "Donation to Lunar Archive Vault" product on shop
2. Click "Custom Amount (Min $1, Max $10,000)" variation
3. Click "Add to Cart"
4. Proceed to checkout
5. On checkout page, you should be able to modify the donation amount
6. Enter custom amount (e.g., `75.00`)
7. Complete checkout as usual
8. Verify order shows custom donation amount

---

## Part 9: Styling Setup (Phase 2 Preview)

### Step 9.1: Override Cart Template

Create:  
`web/themes/custom/lunar_archive_initiative/templates/commerce/cart-form.html.twig`

Template should:
- Use `html_cva()` for styling
- Reference CSS tokens (`var(--primary)`, etc.)
- Follow existing lunar_archive_initiative patterns
- Display both product and donation items uniformly

### Step 9.2: Override Checkout Templates

Create:  
`web/themes/custom/lunar_archive_initiative/templates/commerce/checkout/checkout-pane-*.html.twig`

One template per checkout pane (billing, review, payment).

### Step 9.3: Create Product & Donation Display SDC

Create:  
`web/themes/custom/lunar_archive_initiative/components/product-card/`

Uses existing `card` SDC as base; extends with:
- Product image (N/A for donations)
- Title
- Price
- "Add to Cart" button

### Step 9.4: Handle Custom Donation Amount at Checkout

For "Custom Amount" donation variation:
- Customer selects variation, adds to cart
- At checkout billing form, provide field to override donation amount
- Validate: $1.00–$10,000.00
- Update order item price before payment

---

## Troubleshooting

**Issue**: "Commerce module not found"
- **Fix**: `ddev composer require drupal/commerce`

**Issue**: "No payment gateways available"
- **Fix**: Enable `commerce_payment_example` module and configure gateway at `/admin/commerce/payment-gateways`

**Issue**: "Can't add products" or "SKU already exists"
- **Fix**: Verify Product Variation bundle is created and field SKU is unique

**Issue**: "Order email not sent"
- **Fix**: Verify DDEV is configured for mail (MailHog running); check `/admin/commerce/config/order-email-settings` handler is enabled

**Issue**: "Webform doesn't appear on shop page"
- **Fix**: Add webform to Canvas page via block, or link to `/donation-form` standalone page

---

## Next Steps

**Phase 2 (Implementation Tasks)**:
1. Create Canvas shop page with product Views block
2. Override commerce templates with TailwindCSS styling
3. Create product card SDC (if needed)
4. Add donation form to shop page or separate page
5. Write Playwright tests for P1, P2, P3 user stories
6. Test full checkout flow with Payment Example gateway

**Configuration Export**:
```bash
ddev drush config:export --yes
```

All Commerce configuration is now tracked in Git.

---

## Verification Checklist

- [ ] Drupal Commerce modules enabled
- [ ] Product bundle "default" configured
- [ ] Product bundle "donation" created
- [ ] Product variation type has price field (+ stock for products)
- [ ] Demo Payment gateway enabled and default
- [ ] Checkout flow allows anonymous checkout
- [ ] Order email handler enabled
- [ ] At least 2 test products created (regular products)
- [ ] Donation product created with 5 variations ($10, $25, $50, $100, Custom)
- [ ] Manual test: Add product to cart, checkout, payment success
- [ ] Manual test: Add donation tier to cart, checkout, payment success
- [ ] Manual test: Add custom donation amount, modify at checkout, payment success
- [ ] Manual test: Mixed cart (product + donation), checkout, payment success
- [ ] Verify order confirmation email includes both products and donations
- [ ] Verify `/admin/commerce/orders` shows all transactions
- [ ] Configuration exported to `config/sync/`

**All verified?** Ready for Phase 2 styling and testing!
