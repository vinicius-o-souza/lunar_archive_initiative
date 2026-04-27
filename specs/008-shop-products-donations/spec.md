# Feature Specification: Shop with Products and Donations

**Feature Branch**: `008-shop-products-donations`  
**Created**: 2026-04-23  
**Status**: Draft  
**Input**: User description: "Now we are going to setup the Shop with products and donations. It's going to be products to buy to fund the vault and it's going to be single donation to also help fund the vault."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Browse and Purchase Products (Priority: P1)

Visitors discover products available for purchase on the shop, view product details (name, description, price, images), add items to their cart, and complete a purchase with payment to fund the vault.

**Why this priority**: Product purchases are the primary revenue mechanism for funding the vault. This is the core user journey and must be robust.

**Independent Test**: Can be fully tested by creating a product, browsing it in the shop, adding to cart, and completing a purchase with a test payment method.

**Acceptance Scenarios**:

1. **Given** products are available in the shop, **When** a visitor navigates to the shop, **Then** they see a catalog of available products with thumbnails, names, and prices
2. **Given** a visitor is viewing the product catalog, **When** they click on a product, **Then** they see detailed product information (description, full images, price, availability)
3. **Given** a visitor is viewing a product detail page, **When** they click "Add to Cart", **Then** the product is added and they see confirmation
4. **Given** items are in the visitor's cart, **When** they proceed to checkout, **Then** they can enter shipping/billing information and select payment method
5. **Given** a visitor completes payment, **When** the payment is processed successfully, **Then** they receive an order confirmation and email receipt

---

### User Story 2 - Make a Single Donation (Priority: P2)

Visitors can make one-time monetary donations to support the vault. They can choose a suggested donation amount or enter a custom amount, and complete the donation via secure payment.

**Why this priority**: Donations provide an alternative funding stream and encourage supporters who may not want to purchase products to still contribute financially.

**Independent Test**: Can be fully tested by accessing the donation interface, selecting or entering an amount, and completing a test donation payment.

**Acceptance Scenarios**:

1. **Given** a visitor is on the shop page, **When** they view the donations section, **Then** they see suggested donation amounts and a custom amount input option
2. **Given** a visitor selects a donation amount, **When** they proceed to complete it, **Then** they can enter their information and payment details
3. **Given** a visitor completes a donation payment, **When** the payment succeeds, **Then** they receive a donation confirmation and thank-you email
4. **Given** a visitor does not want to provide full information, **When** they donate, **Then** they can donate as a guest without creating an account

---

### User Story 3 - Admin Management of Products and Donations (Priority: P3)

Site administrators can create, edit, and manage shop products (name, description, price, images, availability) and configure donation settings (suggested amounts, donation descriptions) through the Drupal admin interface.

**Why this priority**: Administrative functionality is essential for managing shop inventory and donation configuration, but can be implemented after the user-facing purchase and donation flows.

**Independent Test**: Can be fully tested by creating a product via admin interface and verifying it appears in the public shop, and configuring donation settings.

**Acceptance Scenarios**:

1. **Given** an administrator accesses the shop management interface, **When** they click "Create Product", **Then** they see a form with fields for product details (name, description, price, images)
2. **Given** a product has been created, **When** an administrator edits it, **Then** changes are saved and immediately reflected in the public shop
3. **Given** an administrator accesses donation settings, **When** they configure suggested amounts, **Then** those amounts appear in the public donation interface

### Edge Cases

- What happens when a product runs out of stock during checkout? (Inventory should be reserved during checkout)
- How does the system handle failed payment transactions? (Display clear error and allow retry)
- What happens if a visitor abandons their cart? (Cart persists for later resumption)
- How are donations handled if a custom amount is zero or negative? (Validation should prevent invalid amounts)
- What if a visitor tries to purchase after a product is removed? (Graceful error handling for missing products)

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

**Product Management**

- **FR-001**: System MUST allow administrators to create products with name, description, price, and images
- **FR-002**: System MUST display products in a browsable shop catalog with filtering/sorting capabilities
- **FR-003**: System MUST display detailed product information when a visitor clicks on a product
- **FR-004**: System MUST track product inventory and prevent selling out-of-stock items
- **FR-005**: System MUST allow administrators to publish or unpublish products

**Shopping Cart & Checkout**

- **FR-006**: System MUST allow visitors to add products to a shopping cart
- **FR-007**: System MUST persist the shopping cart (for both authenticated and guest users)
- **FR-008**: System MUST allow visitors to view, modify quantities, and remove items from their cart
- **FR-009**: System MUST calculate accurate order totals including product prices (tax and shipping are out of scope for v1)
- **FR-010**: System MUST allow guests to complete purchases without creating an account

**Payment Processing**

- **FR-011**: System MUST securely accept payment via the Drupal Payment Example module (for portfolio demonstration purposes)
- **FR-012**: System MUST validate payment information and handle payment failures gracefully, following Drupal Commerce's default payment failure and retry flow
- **FR-013**: System MUST create order records upon successful payment, following Drupal Commerce's Default Checkout flow order states and transitions
- **FR-014**: System MUST send order confirmation emails to customers

**Donations**

- **FR-015**: System MUST display donation options alongside or separate from products
- **FR-016**: System MUST support suggested donation amounts (configurable by admin)
- **FR-017**: System MUST allow custom donation amounts between $1 (minimum) and $10,000 (maximum)
- **FR-018**: System MUST process donations using the same payment gateway as product purchases
- **FR-019**: System MUST send donation confirmation emails with tax-deductible language if applicable
- **FR-020**: System MUST allow anonymous donations (no account required)

**Data & Reporting**

- **FR-021**: System MUST record all completed orders and donations with timestamps
- **FR-022**: System MUST provide administrators with order/donation reports for financial reconciliation

### Key Entities

- **Product**: Represents an item for sale in the shop. Attributes: name, description, price, images, SKU, inventory quantity, availability status, created/updated timestamps
- **Cart Item**: Represents a product instance in a visitor's cart. Attributes: product reference, quantity, price at time of add, cart reference
- **Order**: Represents a completed purchase transaction. Attributes: order number, customer email, items purchased, total amount, payment status, order date, delivery/fulfillment status
- **Donation**: Represents a completed donation. Attributes: donation amount, donor email (optional), donation date, payment status, thank-you status
- **Cart Session**: Represents a shopping cart for a visitor. Attributes: session ID, items, created date, last modified date, associated user (if logged in)

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: Visitors can browse the shop and complete a product purchase in under 5 minutes
- **SC-002**: 95% of valid payment transactions are processed successfully without errors
- **SC-003**: Shop pages load in under 2 seconds on typical internet connections (both desktop and mobile)
- **SC-004**: At least 90% of initiated purchases are completed (low cart abandonment rate)
- **SC-005**: Donation interface is accessible and can be completed in under 2 minutes
- **SC-006**: Order and donation confirmation emails are delivered within 5 minutes of successful payment
- **SC-007**: System accurately tracks inventory and prevents overselling
- **SC-008**: Mobile experience is fully functional and matches desktop usability

## Clarifications

### Session 2026-04-23

- Q: Security & Payment Demo Scope → A: Demo-only with payment_example commerce Drupal module; no production payment integration in v1
- Q: Cart Persistence Duration → A: Defer to Drupal Commerce module defaults; not a priority for v1
- Q: Donation Amount Bounds → A: $1 minimum, $10,000 maximum
- Q: Order Lifecycle States → A: Follow Drupal Commerce Default Checkout flow order states and transitions
- Q: Payment Failure Recovery → A: Defer to Drupal Commerce's default payment failure and retry flow

## Assumptions

- Products are conceptual/informational items (not physical goods requiring shipping in v1, though framework supports extension to physical products)
- Donations are one-time, not recurring subscriptions
- Guests can checkout without creating accounts; existing Drupal user system will be leveraged for authenticated customers
- Visitors have stable internet connectivity for payment processing
- All pricing is in a single currency (USD assumed, configurable later)
- Payment processing uses the Drupal Commerce Payment Example module for demonstration and portfolio purposes (demo-only, not production)
- Tax and shipping calculations are out of scope for v1
- Email delivery uses existing Drupal mail system
- The shop integrates into the existing Lunar Archive Initiative website theme and design system
- Product catalog will start with a limited number of items (under 100), with scalability as future concern
