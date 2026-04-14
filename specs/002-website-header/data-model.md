# Data Model: Website Header

**Feature**: 002-website-header
**Date**: 2026-04-13

---

This feature introduces no new data entities. All data is either sourced from existing Drupal systems or is static configuration within the theme.

## Component Inputs

### `navbar` SDC — Props & Slots

| Input | Type | Source | Value |
|-------|------|--------|-------|
| `menu_align` | prop (string) | Canvas block config | `center` |
| `logo` slot | block | Drupal branding block (`system_branding_block`) | Site name + logo SVG |
| `navigation` slot | block | `system_menu_block:main` | Main navigation menu (managed in CMS) |
| `links` slot | block | Inline in `navbar.twig` | Single `button` SDC — Fund the Vault CTA |

### `button` SDC — Props (CTA)

| Prop | Value | Notes |
|------|-------|-------|
| `variant` | `light` | White bg, blue text — high contrast on dark (`#0F172A`) header |
| `size` | `medium` | Standard touch target size |
| `label` | `"Fund the Vault"` (translatable) | As specified in LUNAR_ARCHIVE_INITIATIVE.md Part VI |
| `href` | `/shop#plans` | As specified in LUNAR_ARCHIVE_INITIATIVE.md Part VI |
| `icon` | `arrow-right` | Signals forward action; resolved in clarification session 2026-04-13 |
| `mobile_width` | _(default false)_ | Full-width on mobile handled by existing `.navbar--links .button` CSS rule |

## CSS State Model

### `.region-header`

| State | CSS | Trigger |
|-------|-----|---------|
| Default | `position: sticky; top: var(--drupal-displace-offset-top, 0px); z-index: 500` | Always |
| Anonymous visitor | `top: 0px` | `--drupal-displace-offset-top` resolves to `0` |
| Authenticated (Gin toolbar) | `top: [toolbar height]px` | Drupal displace system sets CSS var |

### `.navbar` (the inner visual card)

| State | Classes / CSS | Trigger |
|-------|---------------|---------|
| Default | `bg-[#0F172A]` — no border, no rounded corners, no top-gap | Always |
| Scrolled | `.navbar--scrolled` added by `navbar.js` | `window.scrollY > 0` |
| Scrolled styles | `bg-[#0F172A]/90 backdrop-blur-sm border-b border-[#4DA6FF]/40` | `.navbar--scrolled` present |

### `.navbar--menu` (mobile overlay)

| State | CSS class | Trigger |
|-------|-----------|---------|
| Collapsed (mobile) | `hidden md:flex` (via `navbar--menu:not(.navbar--menu--open)`) | Page load on mobile |
| Open (mobile) | `navbar--menu--open` added by `navbar.js` | Hamburger button click |
| Background | `bg-[#0F172A]` (dark — matches header) | Always |

The `navbar--links` div (containing the CTA) lives **inside** `.navbar--menu`. It is hidden on mobile until the menu opens — matching FR-005.

### Nav link active state (`menu--main.html.twig`)

| Element | Default state | Active state |
|---------|--------------|--------------|
| `<li>` | — | `bg-white/10` (subtle dark tint) |
| `<a>` | `text-white/80 hover:text-white` | `text-white border-b-2 border-[#4DA6FF]/70` |

## Colour Reference (all tokens locked in LUNAR_ARCHIVE_INITIATIVE.md Part III)

| Token | Hex | Usage in this feature |
|-------|-----|-----------------------|
| Inverted | `#0F172A` | Navbar background, mobile menu background |
| Primary | `#4DA6FF` | Active nav underline, scroll-state border, CTA text |
| White | `#FFFFFF` | Nav link text, CTA button background |
| White/80 | `rgba(255,255,255,0.80)` | Default nav link text (softer) |
| White/10 | `rgba(255,255,255,0.10)` | Active nav item background tint |
| `#0F172A/90` | `rgba(15,23,42,0.90)` | Frosted navbar in scrolled state |
| `#4DA6FF/40` | `rgba(77,166,255,0.40)` | Scroll-state accent bottom border |
