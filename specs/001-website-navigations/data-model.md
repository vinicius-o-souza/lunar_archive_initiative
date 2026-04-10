# Data Model: Website Navigations

**Feature**: 001-website-navigations
**Date**: 2026-04-10

---

## Entities

### Menu (`system.menu.<name>`)

Drupal's built-in menu entity. One config object per menu.

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | Machine name (e.g., `main`, `secondary`, `social`, `footer`) |
| `label` | string | Human-readable title shown in the CMS |
| `description` | string | Editor-facing description — must be updated per FR-013 |
| `locked` | boolean | If `true`, menu cannot be deleted via UI |

**In-scope menus (Default Theme):**

| `id` | `label` | Updated `description` |
|------|---------|----------------------|
| `main` | Main navigation | Primary links to the main sections of the website |
| `secondary` | Secondary navigation | Grouped footer links organized by category (Explore, Organization, Legal) |
| `social` | Social | Links to the organization's social media profiles and channels |
| `footer` | Footer | Low-priority utility links displayed at the bottom of every page |

---

### Menu Link (`menu_link_content`)

Individual items within a menu. Stored as Drupal config entities or as `menu_link_content` content entities (for CMS-editable links).

| Field | Type | Notes |
|-------|------|-------|
| `title` | string | Display label. For Social items, contains the Phosphor icon embed. |
| `link.uri` | string | Destination URL or internal route |
| `menu_name` | string | References parent menu `id` |
| `parent` | string | Plugin ID of parent link (empty = top-level) |
| `weight` | integer | Display order within the same parent |
| `enabled` | boolean | Whether the item is visible |
| `expanded` | boolean | Whether children are always shown (used in secondary nav) |

---

### Secondary Navigation Hierarchy

The `secondary` menu uses a two-level hierarchy. Parent items are column headings; child items are the actual links.

```
secondary (menu)
├── Explore  [parent, <nolink> route, weight: 0]
│   ├── Home          [child, /]
│   ├── Shop          [child, /shop]
│   ├── Blog          [child, /blog]
│   ├── About         [child, /about]
│   └── FAQ           [child, /faq]
├── Organization  [parent, <nolink> route, weight: 1]
│   ├── The Vault     [child, /vault]
│   ├── Leadership    [child, /leadership]
│   ├── Careers       [child, /careers]
│   └── Contact       [child, /contact]
└── Legal  [parent, <nolink> route, weight: 2]
    ├── Terms of Service        [child, /legal/terms]
    ├── Privacy Policy          [child, /legal/privacy]
    ├── Cookie Policy           [child, /legal/cookies]
    ├── Refund Policy           [child, /legal/refunds]
    └── Lunar Jurisdiction      [child, /legal/lunar-jurisdiction]
```

**Note**: Parent items use the `<nolink>` route — they are non-clickable headings, not links. This must be respected in `menu--secondary.html.twig`.

---

### Main Navigation Items

```
main (menu)
├── Home   [/]
├── Shop   [/shop]
├── Blog   [/blog]
└── About  [/about]
```

**Note**: Leadership and Careers are intentionally excluded from Main Navigation (per LUNAR_ARCHIVE_INITIATIVE.md Section 7.2).

---

### Social Menu Items

```
social (menu)
└── [one item per platform]
    title: <icon embed via Drupal Icon API>
    link.uri: external URL to social profile
    target: _blank (set via link options)
```

---

### Footer Menu Items (utility bar)

```
footer (menu)
└── [low-priority utility links]
    e.g., Cookie Preferences → /cookie-preferences
```

---

## State Transitions

Menu items support `enabled: true/false`. Disabling an item hides it from navigation without deleting it. No other state transitions apply to navigation.

---

## Validation Rules

- Secondary navigation parent items MUST use `<nolink>` route to render as non-linked headings.
- Social menu item `link.uri` values MUST be external URLs (prefixed with `https://`).
- Social menu item titles MUST contain icon markup — plain text titles will render without icons.
- Main navigation MUST contain exactly the four approved items (Home, Shop, Blog, About) — Leadership and Careers are excluded per spec.
