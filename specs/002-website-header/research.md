# Research: Website Header

**Feature**: 002-website-header
**Date**: 2026-04-13

---

## Finding 1: Navbar SDC Already Exists — Minimal New Work Required

**Decision**: Reuse the existing `navbar` SDC with no structural changes. Update only the `links` block within `navbar.twig` to replace the two placeholder buttons with a single primary CTA button pointing to `/contact`.

**Rationale**: The `navbar` SDC (`components/navbar/`) was built as part of feature 001. It already provides:
- Desktop layout: logo left, navigation center, CTA links right.
- Mobile layout: collapsed by default (`navbar--menu:not(.navbar--menu--open) { @apply hidden md:flex; }`). The `navbar--links` div is **inside** `navbar--menu`, meaning it is hidden until the hamburger is tapped — this exactly matches FR-005 (CTA visible only after menu toggle on mobile).
- Hamburger open/close handled by `navbar.js` via `.navbar--hamburger` and `.navbar--hide-menu` buttons.
- Scroll tracking via `--navbar-scroll-top` CSS custom property.

The `links` slot currently contains two placeholder buttons. This feature replaces them with one.

**Alternatives considered**:
- Adding a new `header` SDC: rejected — the `navbar` SDC already models this component and adding a wrapper SDC would be over-engineering (Principle V).

---

## Finding 2: CTA Button — Existing SDC, No New Component

**Decision**: Use the existing `button` SDC with `variant: primary`, `size: medium`, `label: "Contact Us"`, `href: /contact`.

**Rationale**: The `button` SDC (`components/button/`) supports `variant: primary | secondary | accent | light`, `size: small | medium | large`, `href`, `label`, and `icon`. No icon is required for this CTA (spec does not specify one). The `with only` include pattern required by Principle II applies.

**Label**: `LUNAR_ARCHIVE_INITIATIVE.md` Part VI specifies `label: "Fund the Vault", href: /shop#plans`. These values are used directly — no assumption needed.

**Alternatives considered**:
- Using a plain `<a>` tag instead of the button SDC: rejected — the button SDC is the canonical interactive element in this theme; bypassing it would violate Principle II.

---

## Finding 3: Sticky Header — CSS Change to `.region-header`

**Decision**: Add `position: sticky; top: var(--drupal-displace-offset-top, 0px); z-index: 500;` to `.region-header` in `src/main.css`.

**Rationale**: The `region-header` is the Drupal layout region that wraps the navbar. Making it sticky via CSS is the correct layer — no JS, no changes to the SDC or the navbar template. The `--drupal-displace-offset-top` CSS custom property is set by Drupal's displace system when the Gin admin toolbar is active, ensuring the sticky header sits below the toolbar for authenticated users. A `z-index: 500` value (matching the `z-[500]` already used inside the navbar container) prevents content from scrolling over the header.

**Alternatives considered**:
- Making the navbar wrapper `sticky` inside the twig template: rejected — sticky positioning belongs at the region level (layout concern, not component concern). Putting it in the SDC twig would couple the component to the Drupal layout system.
- Using JavaScript scroll listeners: rejected — CSS `position: sticky` is simpler, more performant, and does not require JS (Principle V).

---

## Finding 4: Playwright Tests — Extend Existing Test File or Create New

**Decision**: Create `tests/header.spec.ts` as a new file dedicated to the header feature. Do not modify `navigation.spec.ts`.

**Rationale**: `navigation.spec.ts` already covers US1 (main nav desktop + mobile) from the 001-website-navigations feature. This creates a test separation concern: the new file covers header-specific behavior (CTA button presence, desktop/mobile visibility, sticky behavior, accessibility). Keeping them separate follows the established naming convention (`<feature>.spec.ts`) and avoids coupling two unrelated specs.

**Tests required (by user story)**:
- US1 — Header renders with logo, nav links, and CTA button (desktop)
- US2 — Mobile: CTA hidden initially; visible inside open mobile menu; CTA navigates to `/shop#plans`
- US3 — Sticky: header remains in viewport when page is scrolled

**Admin tests**: No authenticated behavior in scope for this feature. No `header.admin.spec.ts` file required.
