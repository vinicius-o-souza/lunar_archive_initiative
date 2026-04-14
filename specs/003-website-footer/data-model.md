# Data Model: Website Footer

**Branch**: `003-website-footer` | **Date**: 2026-04-14

## Overview

No new Drupal entities, content types, or database schema are introduced by this feature. All data is sourced from existing CMS objects configured in `001-website-navigations` or pre-existing Webform configuration.

---

## Existing Entities Used

### Menu: Social (`social`)

| Property | Value |
|----------|-------|
| Machine name | `social` |
| Placement | `footer_first` slot via Canvas |
| Template | `templates/navigation/menu--social.html.twig` |
| Display | Icon-only (ui_icons_menu) |
| Items | LinkedIn, GitHub (external links, `target="_blank" rel="noopener"`) |

**Footer-specific constraint**: Social menu items open in new tabs. Each item must have an accessible label derived from `item.original_link.title`.

---

### Menu: Secondary Navigation (`secondary`)

| Property | Value |
|----------|-------|
| Machine name | `secondary` |
| Placement | `footer_last` slot via Canvas |
| Template | `templates/navigation/menu--secondary.html.twig` |
| Layout | 3 columns on desktop, 1 column stack on mobile |
| Top-level items | Mission, Get Involved, Legal (non-linked `<span>` headings) |
| Child items | Linked `<a>` elements, min 44px touch target |

**Footer-specific constraint**: Mobile layout must be `grid-cols-1` (flat stacked list). Current template uses `grid-cols-2` — requires a one-line fix.

---

### Menu: Footer (`footer`)

| Property | Value |
|----------|-------|
| Machine name | `footer` |
| Placement | `footer_utility_first` slot via Canvas |
| Template | `templates/navigation/menu.html.twig` (default) |
| Display | Flat list — utility links (Cookie Preferences, etc.) |

---

### Webform: Newsletter Signup (`newsletter_signup`)

| Property | Value |
|----------|-------|
| Machine name | `newsletter_signup` |
| Placement | `footer_first` slot via Canvas |
| Fields | Single email field |
| Confirmation type | `inline` (must be set via admin — see R-005) |
| Confirmation message | Short acknowledgement text (editable in webform settings) |

**Accessibility constraint**: Inline confirmation must render with `role="status"` (Drupal Webform handles this automatically for inline mode).

---

### Block: System Branding

| Property | Value |
|----------|-------|
| Block type | `system_branding_block` |
| Placement | `footer_first` slot via Canvas |
| Renders | Site logo linked to homepage |
| CSS override | `main.css` utility `.site-footer .branding img` applies brightness inversion filter for dark background (already in place) |

---

### Canvas Text Blocks (static copy)

| Block | Slot | Content |
|-------|------|---------|
| Organisation tagline | `footer_first` | Short fictional mission statement (e.g. "Archiving the lunar surface, one gram at a time.") |
| Inline disclaimer | `footer_first` | e.g. "Get updates about a project that doesn't exist." |
| Disclaimer badge | `footer_utility_last` | "PORTFOLIO PROJECT · NOT REAL" — styled with `footer-badge` CSS class |

These are placed as static Canvas text blocks. The badge in `footer_utility_last` uses a CSS class (`footer-badge`) defined in `footer.tailwind.css` to render as a visually distinct pill/badge.

---

## State Transitions

The newsletter signup webform has two visible states:

```
Initial state:     Form visible (email input + submit button)
After submission:  Confirmation message visible (form hidden)
```

Both states are handled by Drupal Webform's native inline confirmation mode — no custom JS state management required.

---

## Configuration Exports Required

After admin UI changes, the following config files must be exported and committed:

- `config/sync/webform.webform.newsletter_signup.yml` — confirmation_type: inline
- `config/sync/block.block.*.yml` — any new block placements created via Canvas admin
- Potentially `config/sync/layout_builder.*.yml` — Canvas page assembly configuration
