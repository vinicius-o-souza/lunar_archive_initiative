# Data Model: Shop with Products and Donations

**Date**: 2026-04-23  
**Feature**: 008-shop-products-donations  
**Approach**: Configuration-driven using Drupal Commerce and Webform modules (zero custom code)

---

## Entities & Content Types

### 1. Product (Commerce Product Bundle: `default`)

**Entity Type**: `commerce_product`  
**Bundle**: `default` (rename or create if needed; Drupal Commerce provides default)

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `title` | Text | Max 255 chars; unique | Yes | Product name |
| `body` | Text (formatted) | No constraints | No | Product description, markdown/HTML |
| `field_images` | Image (multi) | MIME: PNG/JPG; <5MB each | No | Product showcase images; display first image in catalog |
| `status` | Boolean | N/A | Yes | Published/unpublished toggle |
| `created` | Timestamp | Auto | Yes | Product creation date |
| `changed` | Timestamp | Auto | Yes | Last modified date |

**Relationships**:
- 1:many → Variations (next entity)
- Variations hold price, SKU, stock

**Example**: Product "Archive Vault Access" → Variations: ["Standard", "Premium"] with different prices

---

### 2. Product Variation (Commerce Product Variation Type: `default`)

**Entity Type**: `commerce_product_variation`  
**Bundle**: `default`

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `sku` | Text | Unique per product | Yes | Stock Keeping Unit; e.g., "vault-std-2025" |
| `title` | Text | Max 255 chars | No | Variation name if not using parent product title |
| `price` | Price | >0.00; currency=USD | Yes | Stored at variation level (Commerce best practice) |
| `field_stock` | Inventory (Commerce) | >=0 | Yes | Stock quantity; managed by `commerce_stock` module |
| `status` | Boolean | N/A | Yes | Active/inactive variation |

**Relationships**:
- many:1 → Product
- 1:many → Order Items (when purchased)

**Example**: 
```
Product: "Archive Vault Access"
├─ Variation: "Standard" (SKU: vault-std, Price: $25.00, Stock: 100)
└─ Variation: "Premium" (SKU: vault-prem, Price: $49.00, Stock: 50)
```

---

### 3. Order (Commerce Order Type: `default`)

**Entity Type**: `commerce_order`  
**Bundle**: `default` (managed by Commerce; no configuration needed)

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `order_number` | Text | Auto-generated | Yes | Machine-readable order ID (e.g., "#001", "ORD-2025-0001") |
| `order_items` | Order Item refs | N/A | Yes | Line items (products purchased) |
| `billing_profile` | Profile ref | Address required | Conditional | Required if checkout collects billing address |
| `mail` | Email | Valid email | Yes | Customer email for order confirmation |
| `state` | State Machine | Draft, Pending, Completed, Canceled, Fulfillment | Yes | Order lifecycle state (managed by Default Checkout flow) |
| `total_price` | Price | Calculated | Yes | Total order amount (sum of items) |
| `payment_status` | Text | Unpaid, Authorized, Paid, Partially Refunded, Refunded | Conditional | Set by payment gateway |
| `created` | Timestamp | Auto | Yes | Order creation date |
| `completed` | Timestamp | Auto | No | Order completion date (set on state change to Completed) |

**Order States** (Drupal Commerce Default Checkout flow):
- `draft` → `pending` → `completed` or `canceled`
- Alternative: `fulfillment` state if physical order processing needed (out of scope v1)

**Relationships**:
- 1:many → Order Items
- many:1 → Customer (User, if authenticated)
- 1:1 → Billing Profile (optional)

**Email Notifications** (Commerce Order Email):
- Order confirmation email sent on state transition to `pending` or `completed`
- Template: customizable in Drupal admin

---

### 4. Order Item (Commerce Order Item Type: `default`)

**Entity Type**: `commerce_order_item`  
**Bundle**: `default`

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `purchased_entity` | Product Variation ref | N/A | Yes | Reference to variation purchased |
| `quantity` | Decimal | >0 | Yes | Number of units |
| `unit_price` | Price | >= 0 | Yes | Price per unit at time of order |
| `total_price` | Price | Calculated | Yes | unit_price × quantity |

**Relationships**:
- many:1 → Order
- many:1 → Product Variation (via purchased_entity)

**Example Order**:
```
Order #001 (email: user@example.com)
├─ Order Item 1: Vault Standard × 1 @ $25.00 = $25.00
├─ Order Item 2: Archive Pass × 2 @ $15.00 = $30.00
└─ Total: $55.00
```

---

### 5. Donation Product Bundle (`donation`)

**Entity Type**: `commerce_product`  
**Bundle**: `donation` (separate from `default` product bundle)

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `title` | Text | Max 255 chars | Yes | Product name; e.g., "Donation to Lunar Archive Vault" |
| `body` | Text (formatted) | No constraints | No | Description explaining donation purpose |
| `status` | Boolean | N/A | Yes | Published/unpublished toggle |
| `created` | Timestamp | Auto | Yes | Product creation date |
| `changed` | Timestamp | Auto | Yes | Last modified date |

**Relationships**:
- 1:many → Donation Variations (next entity)
- Variations represent donation tiers/amounts

---

### 6. Donation Variation (Commerce Product Variation Type: `default`)

**Entity Type**: `commerce_product_variation`  
**Bundle**: `default` (shared with regular products)

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `sku` | Text | Unique per donation variation | Yes | Machine-readable ID; e.g., "donation-10", "donation-custom" |
| `title` | Text | Max 255 chars | No | Variation name; e.g., "Supporter - $10", "Custom Amount" |
| `price` | Price | >0.00; currency=USD | Yes | Fixed price for tiers; custom amount set by checkout form |
| `status` | Boolean | N/A | Yes | Active/inactive variation |

**Donation Variations**:
```
Product: "Donation to Lunar Archive Vault"
├─ Variation: "Supporter" (SKU: donation-10, Price: $10.00)
├─ Variation: "Advocate" (SKU: donation-25, Price: $25.00)
├─ Variation: "Guardian" (SKU: donation-50, Price: $50.00)
├─ Variation: "Steward" (SKU: donation-100, Price: $100.00)
└─ Variation: "Custom Amount" (SKU: donation-custom, Price: TBD at checkout)
```

**Custom Donation Handling**:
- "Custom Amount" variation has a base price (e.g., $1.00)
- Checkout form allows customer to override price ($1–$10,000)
- Final price locked at order creation

---

## Cart Session (Transient)

**Type**: Drupal Commerce Cart  
**Storage**: Session + database (managed by `commerce_cart` module)

| Attribute | Managed By | Notes |
|-----------|-----------|-------|
| Cart ID | Commerce Cart module | Per-visitor unique identifier |
| Items | Commerce Order Items | Temporary; moved to real Order on checkout |
| Created | Auto | Cart creation timestamp |
| Modified | Auto | Last item added/modified timestamp |
| Persistence | Drupal Commerce | Duration per module defaults (7 days typical) |

**Lifecycle**:
1. Visitor adds product → Cart created (anonymous or user)
2. Visitor continues shopping → Items added/removed
3. Visitor checks out → Cart converted to Order
4. Visitor completes payment → Order finalized; cart cleared
5. Abandoned cart → Persists for X days; then cleared

---

## Billing & Shipping Profiles

**Entity Type**: `profile` (Commerce/Profile module)  
**Bundle**: `customer` (or separate `billing` if needed)

| Field | Type | Validation | Required | Notes |
|-------|------|-----------|----------|-------|
| `address` | Address (standardized) | Zipcode/state/country valid | Conditional | Required at checkout if collecting address |
| `email` | Email | Valid | Conditional | May be redundant with Order email |

**Notes**:
- Shipping profile: Out of scope v1 (no physical products)
- Can be extended later if product types change

---

## Relationships Diagram

```
Product (default bundle)                  Product (donation bundle)
  ├─ title                                  ├─ title
  ├─ body                                   ├─ body
  ├─ field_images                           └─ [1:many] Variations
  └─ [1:many] Variations                         │
       │                                         └─ ProductVariation
       │                                              ├─ sku (donation-10, etc.)
       │                                              ├─ title (Supporter, etc.)
       │                                              ├─ price ($10, $25, etc.)
       │                                              └─ [many:1 purchased via Order Items]
       │
       └─ ProductVariation (default bundle)
            ├─ sku
            ├─ title (optional)
            ├─ price
            ├─ field_stock (inventory)
            └─ [many:1 ref back to Product]
                 │
                 └─ [many:1 purchased via Order Items]
                      │
                      └─ OrderItem (default bundle)
                           ├─ purchased_entity → ProductVariation
                           ├─ quantity (products: qty, donations: 1)
                           ├─ unit_price
                           └─ [many:1] Order
                                │
                                └─ Order (default bundle)
                                     ├─ order_number
                                     ├─ mail (customer email)
                                     ├─ state (Draft, Pending, Completed)
                                     ├─ total_price (sum of all items)
                                     ├─ payment_status (Unpaid, Paid)
                                     └─ [0:1] BillingProfile

NOTE: Donations and Products both become Order Items.
      Unified order tracking; no separate donation entity.
```

---

## Validation Rules

### Products
- Product title: Required, max 255 chars
- Product images: Optional; max 5MB, PNG/JPG only
- Product status: Required (Published/Unpublished)

### Product Variations
- SKU: Required, unique within product (Drupal enforces)
- Price: Required, >$0.00, stored as Decimal(10,2)
- Stock: Required, >=0 (enforced by Commerce)

### Orders
- Email: Required, valid email format
- Order items: Required (can't submit empty order)
- Total price: Calculated; validated >$0.00

### Donation Variations
- SKU: Required, unique (e.g., donation-10, donation-custom)
- Title: Required (e.g., "Supporter $10", "Custom Donation")
- Price: Required for tiers ($10, $25, $50, $100); custom price validated at checkout ($1–$10,000)
- All variations must be published to appear in shop

---

## Implementation Notes

**No Custom Code**:
- All entities use Drupal Commerce defaults or configuration
- Donations are first-class Commerce products (same as regular products)
- No custom entity hooks, validation, or triggers
- Validation happens via form widgets + Commerce validation

**Configuration Storage**:
- All exported to `config/sync/` via `ddev drush config:export`
- Product bundles, variations, fields, form displays → YAML files
- Donation product and variations created via Drupal admin (auto-exported)

**Commerce Modules Handle**:
- Product & variation price calculations
- Cart management (both products and donations)
- Checkout flow (form steps, state transitions)
- Payment processing (Payment Example gateway)
- Payment status updates
- Order number generation
- Order email notifications (for both products and donations)

**Unified Order Tracking**:
- One Order entity contains products and donations
- Order Items can be products, donation tiers, or both
- Admin reports show all transactions together
- Email confirmations include both products and donations

**Custom Donation Amount**:
- "Custom Donation" variation uses a placeholder price
- Checkout form allows customer override
- Price validated at order creation ($1–$10,000)

**Ready for Phase 2**: Tasks will implement product/donation display, form styling, template overrides, and Canvas page assembly based on this schema.
