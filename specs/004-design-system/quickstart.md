# Quickstart: Design System

**Branch**: `004-design-system` | **Date**: 2026-04-14

Quick-reference for browser testing each design system component after implementation.

---

## Test Scenario 1 — Colour Token Correctness

**Goal**: Verify `--primary` and `--accent` are accent blue, not dark green.

1. Open DevTools → Elements → select `<html>` or `<body>`.
2. In Computed styles, search `--primary`. Should read `#4DA6FF` (or its oklch equivalent).
3. Check any button on the site — background should be sky blue, not dark green.
4. Check active nav link — accent border should be `#4DA6FF`.

**Pass condition**: No green visible on interactive elements. `--primary` computes to blue.

---

## Test Scenario 2 — Typography Swap

**Goal**: Verify Cormorant Garamond renders on H1/H2, Inter on body.

1. Load the homepage.
2. DevTools → select any `<h1>` or `<h2>` → Computed → `font-family`.
3. Should read `Cormorant Garamond` (not Gelasio, Geist, or system fonts).
4. Select a `<p>` tag → Computed → `font-family`. Should read `Inter`.
5. Network tab → filter by "Font" — should see `CormorantGaramond` and `Inter` file requests. No Gelasio, no Geist.

**Pass condition**: Serif display headings, Inter body, no old fonts loading.

---

## Test Scenario 3 — Zero Bare Hex Values

**Goal**: SC-001 — no hardcoded hex outside theme.css.

```bash
# From repo root:
grep -rn "#[0-9A-Fa-f]\{3,6\}" \
  public_html/themes/custom/lunar_archive_initiative/components/ \
  public_html/themes/custom/lunar_archive_initiative/templates/ \
  public_html/themes/custom/lunar_archive_initiative/src/ \
  --include="*.css" --include="*.twig" \
  | grep -v "theme.css\|fonts.css\|node_modules\|build/"
```

**Pass condition**: Zero results.

---

## Test Scenario 4 — Card Hover Animation

**Goal**: SC-004 — card lifts 4px in 200ms with spring easing.

1. Load a page with a card component.
2. DevTools → Performance → start recording.
3. Hover over a card.
4. Stop recording → Animations panel (or Layers panel).
5. Check transition duration on the card element.

**Pass condition**: `transition-duration: 200ms`, card lifts visibly on hover.

---

## Test Scenario 5 — Section Entrance Animation

**Goal**: SC-005 — sections fade+slide in on scroll.

1. Load any content page.
2. Scroll past the first section.
3. Each new section should fade in from slightly below its final position.
4. DevTools → Elements — sections should gain `.lai-entrance-done` class as they enter viewport.
5. Sections with `.lai-no-entrance` should appear immediately without animation.

**Pass condition**: All `.layout-section` elements animate in. None stuck at `opacity: 0`.

---

## Test Scenario 6 — Prefers Reduced Motion

**Goal**: Accessibility — users who opt out of motion see no entrance animations.

1. DevTools → Rendering tab → Emulate CSS media feature: `prefers-reduced-motion: reduce`.
2. Reload page and scroll.
3. Sections should appear immediately without opacity/translate animation.

**Pass condition**: No visible animation when reduced motion is emulated.

---

## Test Scenario 7 — oklch() Fallback

**Goal**: Edge case — semantic tokens degrade gracefully on older browsers.

1. DevTools → Elements → `<html>` → Computed → find `--background`.
2. In a modern browser: value shows oklch colour.
3. To test fallback: temporarily add `color: oklch(invalid)` to a rule — browser skips to hex.
   Or use Firefox 113 (last version before oklch support) if available.

**Pass condition**: Page renders correctly with hex fallbacks when oklch is unsupported.

---

## Test Scenario 8 — WCAG AA Contrast

**Goal**: SC-006 — all text/background combinations pass AA (4.5:1 for normal, 3:1 for large).

Key combinations to check:
| Text | Background | Ratio target |
|---|---|---|
| `#334155` on `#F8FAFC` | Body on primary bg | ≥ 4.5:1 |
| `#0F172A` on `#F8FAFC` | Heading on primary bg | ≥ 4.5:1 |
| `#64748B` on `#EEF2F7` | Muted on secondary bg | ≥ 4.5:1 (verify — flagged in constitution) |
| `#FFFFFF` on `#4DA6FF` | Button text | ≥ 4.5:1 |
| `#FFFFFF` on `#0F172A` | Nav text on dark | ≥ 4.5:1 |
| `#4DA6FF` on `#0F172A` | Active link on dark | ≥ 3:1 (large text) |

Use [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) or
DevTools Accessibility panel.

**Pass condition**: All combinations pass AA minimum.

---

## Quick CSS Snippet Reference

After implementation, you can test token consumption in DevTools Console:
```js
// Check primary token value
getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
// → "#4DA6FF" or "oklch(0.676 0.15 229)"

// Check font-serif
getComputedStyle(document.documentElement).getPropertyValue('--font-serif').trim()
// → "'Cormorant Garamond', ui-serif, Georgia, serif"

// Check duration tokens
getComputedStyle(document.documentElement).getPropertyValue('--duration-base').trim()
// → "200ms"
```
