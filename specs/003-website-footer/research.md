# Research: Website Footer

**Branch**: `003-website-footer` | **Date**: 2026-04-14

## Decision Log

---

### R-001: Footer Background Token

**Decision**: Use `bg-surface-inverted` (maps to `--surface-inverted: #0f172a`) in `footer.twig` — replacing the current `bg-primary` (blue `#4da6ff`).

**Rationale**: The user instruction ("Make the footer the background as the header") and spec FR-010 ("footer background MUST be dark `#0F172A`") both require the footer to visually bookend the header. The navbar already uses `bg-[var(--surface-inverted)]`. The `--color-surface-inverted` token is already registered as a Tailwind utility in `src/main.css` (`@theme inline`) — making `bg-surface-inverted` a valid class without any `main.css` edits for this token specifically. The SC-001 rule prohibits bare hex outside `src/theme.css`, so the token path is also the compliant path.

**Alternatives considered**:
- `bg-[var(--surface-inverted)]` (arbitrary value) — valid but `bg-surface-inverted` is cleaner since the token is already registered.
- `bg-[#0f172a]` — SC-001 violation. Not permitted.
- Adding a new `--footer-bg` token — unnecessary indirection; `--surface-inverted` already semantically means "dark inverted surface" which is exactly what the footer is.

**Files affected**: `components/footer/footer.twig` line 50.

---

### R-002: Footer Column Variant Fix

**Decision**: The current `footer_last_col_variants` in `footer.twig` contains email form/input styles. Per the spec, `footer_last` holds the secondary navigation (~60% right column) and `footer_first` holds the branding + webform column (~40% left). The form/pill input styles must move to `footer_first_col_variants`, and `footer_last_col_variants` should be rewritten for the secondary nav layout (no max-width constraint, auto width to fill available space).

**Rationale**: The spec explicitly defines slot assignments: `footer_first` = branding/form/social (left ~40%), `footer_last` = secondary nav (right ~60%). The current `footer_last_col_variants` has `md:w-xs lg:w-md` max-width constraints appropriate for a CTA column, not a full-width nav grid. Keeping form styles on `footer_last_col_variants` would misapply them to the secondary nav block when Canvas assembles the footer.

**Files affected**: `components/footer/footer.twig` — `footer_first_col_variants` and `footer_last_col_variants` definitions.

---

### R-003: Social Icon Hover Glow

**Decision**: Implement social icon hover glow in `footer.tailwind.css` using the same `drop-shadow` + `color-mix()` pattern as `navbar.tailwind.css`.

**Rationale**: The spec's Design Direction states: "social icon links use the same luminous glow on hover as the navbar active links." The navbar achieves this via:
```css
nav a.navbar--active {
  filter: drop-shadow(0 0 8px color-mix(in srgb, var(--primary) 50%, transparent));
}
```
The footer should mirror this pattern scoped to `.site-footer .social-menu--icon` to avoid polluting the global `nav a` scope.

**Implementation**: Create `components/footer/footer.tailwind.css` with `@layer components;` header (required for Tailwind build integration), then add:
- Social icon hover: `filter: drop-shadow(0 0 8px color-mix(in srgb, var(--primary) 50%, transparent))`
- Transition for smooth appearance

**No JS required**: CSS-only hover effect, respects `prefers-reduced-motion` via `transition` (transitions are automatically disabled by the browser when motion preference is set).

**Files affected**: New `components/footer/footer.tailwind.css`; `src/main.css` (add `@import`).

---

### R-004: Secondary Navigation Template

**Decision**: Use the existing `templates/navigation/menu--secondary.html.twig` unchanged.

**Rationale**: The template was built in `001-website-navigations` with the exact structure needed for the footer: 3-column CSS Grid, non-linked `<span>` headings, linked child items with 44px min-height, `grid-cols-2 md:grid-cols-3` for mobile stacking. No modifications are required.

**Note on mobile stacking**: The template uses `grid-cols-2 md:grid-cols-3` — on mobile this shows 2 columns, not a flat stacked list. The spec says "all three columns stack vertically as a flat list" on mobile (clarification 2026-04-14). This requires updating the template from `grid-cols-2` to `grid-cols-1 md:grid-cols-3`. This is a targeted one-line fix.

**Files affected**: `templates/navigation/menu--secondary.html.twig` — change `grid-cols-2` → `grid-cols-1`.

---

### R-005: Webform Inline Confirmation

**Decision**: Configure the existing `newsletter_signup` webform's confirmation type to `inline` via Drupal admin (/admin/structure/webform/manage/newsletter_signup/settings/confirmation).

**Rationale**: The spec (FR-003) requires "inline confirmation message within the form area after a successful submission — replacing the form without navigating away." Drupal Webform natively supports `confirmation_type: inline` which renders the confirmation message in place without a page redirect. No custom PHP or JS required.

**Accessibility note**: Per Principle VI, webform confirmation messages must use `role="status"` for screen reader announcement. The Webform module applies this automatically for inline confirmations.

**Configuration export**: After setting `confirmation_type: inline` via admin UI, run `ddev drush config:export --yes` to capture the change in `config/sync/`.

---

### R-006: Canvas Assembly Strategy

**Decision**: Assemble the footer via Canvas Experience Builder using the 4 existing slots in the `footer` SDC. Place standard Drupal blocks in each slot — no custom blocks or PHP required.

**Slot assignments**:

| Slot | Content | Block type |
|------|---------|------------|
| `footer_first` | System branding + tagline text + `newsletter_signup` webform + social menu | Branding block, Basic text, Webform block, Menu block (social) |
| `footer_last` | Secondary navigation | Menu block (secondary navigation) |
| `footer_utility_first` | Footer utility menu | Menu block (footer) |
| `footer_utility_last` | Disclaimer badge | Basic text / Custom HTML block |

**Disclaimer badge implementation**: A Canvas text block containing the "PORTFOLIO PROJECT · NOT REAL" badge. The badge is styled via a CSS class in `footer.tailwind.css` — editor adds the class via Canvas, or the badge is a styled `<span>` in the text block's HTML. Since this is CMS-managed (per spec Assumptions), the badge text is editable by a CMS editor in Canvas without code changes.

**Tagline + disclaimer text**: Static copy in the Canvas assembly as a basic text block. These are not CMS-managed fields in v1 (per spec Assumptions).

---

### R-007: Footer Component Schema Update

**Decision**: Update `footer.component.yml` slot titles to reflect actual spec content assignments.

**Current (incorrect)**:
- `footer_last`: "Call to action"
- `footer_utility_last`: "Copyright text"

**Correct**:
- `footer_first`: "Branding, Form & Social"
- `footer_last`: "Secondary Navigation"
- `footer_utility_first`: "Utility Links"
- `footer_utility_last`: "Disclaimer Badge"

**Rationale**: Canvas editors see slot titles when assembling pages. Correct titles reduce mis-placement errors.
