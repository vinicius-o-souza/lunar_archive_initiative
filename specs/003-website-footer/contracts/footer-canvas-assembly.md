# Contract: Footer Canvas Assembly

**Feature**: 003-website-footer | **Date**: 2026-04-14

## Purpose

Defines the expected slot composition for the footer Canvas assembly, the rendered output contract for each slot, and the Playwright test scenarios derived from user story acceptance criteria.

---

## Slot Composition Contract

### `footer_first` — Branding, Form & Social

**Expected blocks (in render order)**:
1. System Branding block → renders `<a href="/">` containing the site logo SVG
2. Basic text block → tagline + "Get updates about a project that doesn't exist." (inline disclaimer)
3. Webform block: `newsletter_signup` → single email input + submit button (pill-shaped)
4. Menu block: Social → icon-only links to LinkedIn and GitHub

**Rendered output assertions**:
- Site logo is wrapped in an `<a>` linking to `/`
- Logo image has `alt` text (or SVG title) and is visible
- Email input is present with `type="email"` and `name` attribute
- Submit button is present
- Social icon links have `target="_blank"` and `rel="noopener noreferrer"` attributes
- Each social link has a non-empty `aria-label`

### `footer_last` — Secondary Navigation

**Expected blocks**:
1. Menu block: Secondary navigation (`secondary`)

**Rendered output assertions**:
- `<nav aria-label="Secondary navigation">` (or equivalent label) is present inside the slot
- Three column group headings are rendered as `<span>` (not `<a>`) elements
- Each heading has text: "Mission", "Get Involved", "Legal"
- Child links are `<a>` elements with non-empty `href`
- On desktop (≥768px): 3-column grid layout (CSS `grid-template-columns` has 3 tracks)
- On mobile (<768px): single-column stack (no 2- or 3-column grid)

### `footer_utility_first` — Utility Links

**Expected blocks**:
1. Menu block: Footer (`footer`)

**Rendered output assertions**:
- At least one link is present (Cookie Preferences)
- All links are keyboard-accessible
- Text is legible (min contrast 4.5:1 against dark background)

### `footer_utility_last` — Disclaimer Badge

**Expected blocks**:
1. Basic text/HTML block containing a `.footer-badge` element

**Rendered output assertions**:
- Element with class `footer-badge` is present and visible
- Text content includes "PORTFOLIO PROJECT" and "NOT REAL"
- Element is in the DOM reading order (not `aria-hidden`)

---

## Visual Contract

| Region | Background | Text color |
|--------|-----------|------------|
| Entire footer section | `var(--surface-inverted)` = `#0f172a` | `var(--primary-foreground)` = `#ffffff` |
| Utility bar | Same + top border `color-mix(in srgb, var(--border) 20%, transparent)` | Muted white |
| Social icons | `var(--accent)` = `#4da6ff` | N/A (icon color) |
| Disclaimer badge | `color-mix(var(--primary) 12%, transparent)` bg, `var(--primary)` text | Blue |

---

## Playwright Test Scenarios

### `tests/footer.spec.ts` (anonymous)

**describe: Footer — User Story 1 — Branding, Form & Social**

- `test('logo is visible and links to homepage')`: Scroll to footer, assert `<a href="/">` containing logo image is visible
- `test('disclaimer text is present')`: Assert "a project that doesn't exist" text is visible in footer
- `test('email form accepts input and can be submitted')`: Fill email field, click submit, assert confirmation text appears within footer (no navigation)
- `test('social icon links open in new tab with accessible label')`: Assert each social `<a>` has `target="_blank"` and non-empty `aria-label`
- `test('social icon links have rel=noopener')`: Assert each social `<a>` has `rel` containing `noopener`

**describe: Footer — User Story 2 — Secondary Navigation**

- `test('three column headings are visible')`: Assert "Mission", "Get Involved", "Legal" text is in footer
- `test('column headings are not links')`: Assert headings are `<span>` not `<a>`
- `test('child links navigate correctly')`: Click a known child link, assert navigation occurs
- `test('keyboard navigation reaches footer links')`: Tab through footer, assert child links receive focus
- `test('mobile: columns stack vertically')`: Set viewport to 375px, assert secondary nav is single column

**describe: Footer — User Story 3 — Utility Bar & Disclaimer**

- `test('copyright line is visible')`: Assert copyright text is present in utility bar
- `test('disclaimer badge is visible on every page')`: Check footer utility bar on home, about, and a content page
- `test('cookie preferences link is present')`: Assert utility link for cookie preferences is present and reachable via keyboard
- `test('disclaimer badge is in reading order')`: Assert badge element is not `aria-hidden`

**describe: Footer — Edge Cases**

- `test('invalid email shows validation')`: Submit empty email, assert HTML5 validation or error message
- `test('footer renders correctly at 375px viewport')`: No horizontal overflow, all sections visible
- `test('footer renders correctly at 1920px viewport')`: No layout breaks
- `test('footer appears on content page (not just homepage)')`: Navigate to a secondary page, assert footer is present

## Acceptance Criteria Mapping

| Spec Scenario | Playwright test |
|--------------|-----------------|
| FR-001: Footer on every page | Edge case: footer on content page test |
| FR-003: Inline confirmation | US1: email form confirmation test |
| FR-004: Social links new tab + aria-label | US1: social icon tests |
| FR-005: Secondary nav 3 columns + mobile flat | US2: column + mobile tests |
| FR-006: Column headings not links | US2: headings-not-links test |
| FR-009: Disclaimer badge | US3: badge tests |
| FR-011: Keyboard navigable | US2: keyboard navigation test |
| FR-012: 44px touch targets | Covered by `min-h-[44px]` in template classes |
| SC-004: WCAG 2.1 AA | Accessible label tests; contrast tested visually |
| SC-006: Disclaimer on 100% of pages | US3: multi-page badge test |
