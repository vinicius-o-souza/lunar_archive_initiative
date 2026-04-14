# Research: Design System

**Branch**: `004-design-system` | **Date**: 2026-04-14

## Decision Log

---

### Decision 1 — Font Loading: Local Hosting via @font-face

**Decision**: Host Cormorant Garamond and Inter as variable font files (`.ttf`) in the
theme's `/fonts/` directory, loaded via `@font-face` declarations in `src/fonts.css`.
Remove Gelasio and Geist declarations from `fonts.css`.

**Rationale**: The existing Haven child theme already uses this pattern for Geist and
Gelasio (see `src/fonts.css`). Maintaining the same approach ensures consistent delivery,
no external CDN dependency (Principle V), GDPR compliance, and correct offline behaviour
in DDEV. Google Fonts delivers the same variable font files — we download them once and
bundle them in the theme.

**Alternatives considered**:
- Google Fonts external link via `libraries.yml` — rejected: external CDN dependency
  (Principle V), adds render-blocking external request, privacy concern.
- Subset-only waxing static fonts — rejected: variable fonts are already available from
  Google and provide better rendering at all weights without multiple file requests.

**Implementation notes**:
- Download `CormorantGaramond[wght].ttf` (variable, covers 300–700) and
  `Inter[opsz,wght].ttf` (variable, covers 100–900 with optical sizing axis).
- Declare `font-weight: 300 700` range for Cormorant Garamond.
- Declare `font-weight: 100 900` and `font-style: obliq 0 20deg` (or separate italic
  file `Inter-Italic[opsz,wght].ttf`) for Inter.
- Keep `font-display: swap` on both.
- DM Sans fallback for Inter is declared in the CSS font-family stack, not as a separate
  `@font-face` — DM Sans does not need to be hosted locally since it is only a fallback.

---

### Decision 2 — Token File Strategy: Runtime CSS Variables in theme.css

**Decision**: All design tokens live in `src/theme.css` as CSS custom properties on
`:root`. This file is served at runtime (not compiled by Tailwind) — edits take effect
after `ddev drush cache:rebuild` without requiring a Tailwind rebuild.

**Rationale**: The current architecture already serves `theme.css` as a preprocess-false
stylesheet. This separation lets editors tweak tokens without re-running `npm run build`.
Tailwind `@theme inline` in `main.css` maps the custom properties to Tailwind utility
classes at compile time.

**Token naming conventions**:
- **Brand hex tokens** (raw values): `--brand-navy`, `--brand-blue`, `--brand-sky`
  — used exclusively inside `theme.css` as the source-of-truth values.
- **Semantic tokens** (mapped to roles): `--primary`, `--surface-inverted`,
  `--background`, `--foreground`, etc. — used everywhere outside `theme.css`.
- This two-layer approach means: colour changes require editing one hex value; role
  reassignment requires editing one semantic mapping.

**oklch() fallback pattern** (clarified in spec):
```css
--background: #F8FAFC;  /* hex fallback first */
--background: oklch(0.981 0.004 247.86);  /* oklch override for modern browsers */
```

---

### Decision 3 — New Semantic Tokens to Add

Tokens not currently in `theme.css` that are required by the spec and by FR-007 refactor:

| Token | Value | Notes |
|---|---|---|
| `--surface-inverted` | `#0F172A` | Dark navy — header, footer backgrounds |
| `--surface-elevated` | `#FFFFFF` | Card background on secondary sections |
| `--surface-overlay` | `rgba(15,23,42,0.04)` | Hover wash on light backgrounds |
| `--background-secondary` | `#EEF2F7` | Secondary page section bg |
| `--background-accent` | `linear-gradient(135deg, #4DA6FF 0%, #7DD3FC 100%)` | Accent sections |
| `--text-heading` | `#0F172A` | All heading elements |
| `--text-body` | `#334155` | Body paragraph text |
| `--text-muted` | `#64748B` | Labels, secondary text |
| `--text-placeholder` | `#94A3B8` | Input placeholder text |
| `--shadow-card` | `0 4px 12px rgba(15,23,42,0.05)` | Default card depth |
| `--shadow-card-hover` | `0 8px 24px rgba(15,23,42,0.08)` | Card hover depth |
| `--shadow-navbar-scrolled` | `0 8px 32px rgba(0,0,0,0.55)` | Frosted nav depth |
| `--focus-ring` | `0 0 0 3px rgba(77,166,255,0.15)` | Keyboard focus indicator |
| `--duration-instant` | `0ms` | Snap transitions (plan card select, thumbnail swap) |
| `--duration-fast` | `150ms` | Button state transitions |
| `--duration-base` | `200ms` | Card hover, general interactions |
| `--duration-slow` | `250ms` | Section entrance, accordion expand |
| `--duration-hero` | `80ms` | Per-line stagger in hero type reveal |
| `--ease-smooth` | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard Material-style ease |
| `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Decelerating entrance |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Subtle overshoot for card lifts |

> **Frontend-design note**: Adding named easing curves as tokens (not just durations)
> is a key improvement over the baseline spec. Using `--ease-spring` on card hover
> (instead of plain `ease`) gives the `translateY(-4px)` lift a physically grounded feel
> without exceeding the 200ms budget. `--ease-out` for section entrance avoids the
> "linear slide" look that makes low-budget sites feel cheap.

---

### Decision 4 — Typography: Variable Font Features and Scale

**Decision**: Enable CSS font feature settings on Cormorant Garamond headings and
optical sizing on Inter body text.

**Cormorant Garamond heading treatment**:
```css
font-family: 'Cormorant Garamond', ui-serif, Georgia, serif;
font-optical-sizing: auto;
font-feature-settings: "kern" 1, "liga" 1, "calt" 1;
```
- `kern`: Corrects awkward letter pairs (critical for large display text).
- `liga`: Activates standard ligatures (fi, fl, etc.) — appropriate for refined headings.
- `calt`: Contextual alternates — activates Cormorant Garamond's subtle swash variants
  that make display headings feel hand-lettered.

**Inter body treatment**:
```css
font-family: 'Inter', 'DM Sans', system-ui, sans-serif;
font-optical-sizing: auto;
font-feature-settings: "kern" 1, "cv05" 1;
```
- `cv05`: Inter's alternate `a` character (single-storey) — cleaner at body sizes.

**Heading scale refinement** (frontend-design improvement over spec baseline):
The spec defines H1/H2 as Cormorant Garamond at 400 weight. However, for display-scale
text (5–8rem), the 300 Light weight creates a more dramatic, editorial contrast against
the Inter UI elements. The plan upgrades H1 to weight 300 at display sizes:

| Element | Font | Weight | Letter-spacing | Transform |
|---|---|---|---|---|
| Display (hero) | Cormorant Garamond | 300 | -0.02em | None |
| H1 | Cormorant Garamond | 400 | -0.01em | None |
| H2 | Cormorant Garamond | 400 | 0em | None |
| H3 | Inter | 600 | 0.12em | uppercase |
| H4 | Inter | 600 | 0.04em | None |
| H5–H6 | Inter | 600 | 0.04em | None |
| Eyebrow/micro | Inter | 500 | 0.15em | uppercase |

---

### Decision 5 — Section Entrance Animation: Dedicated JS Module

**Decision**: Create `src/scroll-animations.js` as a new ES module loaded via
`lunar_archive_initiative.libraries.yml`. The module initialises one
`IntersectionObserver` instance that watches all Canvas section wrappers
(`.layout-section`, `.block-layout-builder`, `[data-block-plugin-id]`) and
adds the `.lai-entrance-done` class when they enter the viewport.

**Suppression class**: Sections with `.lai-no-entrance` are not observed.

**Reduced motion**: The module checks `window.matchMedia('(prefers-reduced-motion: reduce)')`.
If true, the observer applies `.lai-entrance-done` immediately to all targets (no
animation), satisfying Principle VI accessibility requirements.

**CSS pairing** (in `main.css` `@layer utilities`):
```css
.lai-entrance {
  opacity: 0;
  transform: translateY(16px);
}
.lai-entrance-done {
  transition: opacity var(--duration-slow) var(--ease-out),
              transform var(--duration-slow) var(--ease-out);
  opacity: 1;
  transform: translateY(0);
}
```

**Canvas section targeting**: Canvas renders sections as `<div class="layout-section">`.
The observer targets `.layout-section` elements. Theme applies `.lai-entrance` to
`.layout-section` in CSS — no Twig changes required.

**Alternatives considered**:
- Adding `.lai-entrance` class in Twig — rejected: requires Twig changes to every Canvas
  layout template; a CSS rule targeting `.layout-section` is cleaner.
- Using CSS `@starting-style` (CSS view transitions) — rejected: limited browser support
  (Chrome 117+, not Firefox); IntersectionObserver is fully supported and tested.
- AOS or GSAP library — rejected: Principle V prohibits external animation libraries.

---

### Decision 6 — Hardcoded Hex Refactor Strategy

**Scope** (from FR-007 plus button.twig discovery):

| File | Hardcoded values found | Replacement token |
|---|---|---|
| `navbar.twig` | `bg-[#0F172A]` (×2) | `bg-[var(--surface-inverted)]` |
| `navbar.tailwind.css` | `bg-[#0F172A]/92`, `rgba(0,0,0,0.55)`, `rgba(77,166,255,0.5)`, `rgba(77,166,255,0.25)`, `rgba(77,166,255,0.3)` | Tokens + CSS vars |
| `menu--main.html.twig` | `border-l-[#4DA6FF]` (×2), `md:border-[#4DA6FF]` | `border-l-[var(--primary)]`, `border-[var(--primary)]` |
| `button.twig` | `hover:bg-[#4DA6FF]` | `hover:bg-[var(--primary)]` |

**Tailwind v4 arbitrary value with CSS var syntax**: `bg-[var(--surface-inverted)]` and
`border-[var(--primary)]` work natively in Tailwind v4 arbitrary value brackets. No
`@apply` workaround needed.

**Note on rgba glow values in navbar.tailwind.css**: These use `rgba(77,166,255,*)` which
is the decomposed form of `#4DA6FF`. After the token is defined, we can reference it as
CSS color with alpha: `color-mix(in srgb, var(--primary) 50%, transparent)` or keep the
`rgba()` but derive from the token.
For simplicity and readability, the `rgba()` values in `drop-shadow` and `box-shadow`
will be kept as literals in the shadow token definitions themselves (`--shadow-navbar-scrolled`,
`--focus-ring`, etc.) — but referenced via the tokens rather than repeated inline.

---

### Decision 7 — Utility Classes: Precise CSS Values

From the spec and Part III 3.6/3.7, with frontend-design refinements:

**`.lai-left-rule`**:
```css
border-left: 3px solid var(--primary);
padding-left: 1.5rem;
margin-block: 1.5rem;
```

**`.lai-overlap-below`**:
```css
margin-top: -4rem;
position: relative;
z-index: 10;
```

**`.lai-year-bg`**:
```css
opacity: 0.06;  /* reduced from 0.08 for more refinement */
pointer-events: none;
font-size: 12rem;
font-family: var(--font-serif);
font-weight: 300;
line-height: 1;
position: absolute;
user-select: none;
color: var(--text-heading);
```

**`.lai-star-field`** (frontend-design improvement — pure CSS, no pseudo-element dep):
Uses `background-image` with multiple `radial-gradient()` calls for a static star field.
More performant than a JS-generated canvas. 20-dot pattern tiled across the hero:
```css
background-image:
  radial-gradient(1px 1px at 15% 25%, rgba(15,23,42,0.12) 0%, transparent 100%),
  radial-gradient(1px 1px at 37% 18%, rgba(15,23,42,0.08) 0%, transparent 100%),
  /* ... 18 more gradient points ... */;
background-size: 400px 300px;
background-repeat: repeat;
```

**`.lai-moon-circle`** (frontend-design improvement — named gradient, composited correctly):
```css
position: absolute;
right: -8rem;
top: 50%;
transform: translateY(-50%);
width: 36rem;
height: 36rem;
border-radius: 50%;
background: radial-gradient(circle at 40% 40%,
  rgba(77, 166, 255, 0.18) 0%,
  rgba(125, 211, 252, 0.08) 50%,
  transparent 70%
);
pointer-events: none;
z-index: 0;
```
This creates a soft "planet glow" rather than a hard disc — matches the archival
observatory aesthetic without being heavy.

---

### Decision 8 — `@keyframes lai-fill` (vault-tracker)

```css
@keyframes lai-fill {
  from { width: 0%; }
  to   { width: var(--lai-fill-target, 0%); }
}
```
The `var(--lai-fill-target, 0%)` fallback prevents invisible crash if the inline style
is missing. Duration and timing are set on the element via `animation: lai-fill 600ms
var(--ease-out) both;` — the `both` fill-mode ensures the bar stays at the final
position after animation completes.

---

### Decision 9 — Main.css Heading Rule Updates

The current `main.css` heading rules use `font-sans` for H1–H6. The design system
requires H1/H2 to use `font-serif` (Cormorant Garamond):

```css
h1 { @apply font-serif text-5xl leading-none font-normal tracking-[-0.01em] md:text-6xl lg:text-7xl 2xl:text-8xl; }
h2 { @apply font-serif text-3xl font-normal md:text-4xl lg:text-5xl 2xl:text-6xl; }
h3 { @apply font-sans text-2xl font-semibold uppercase tracking-[0.12em] xl:text-3xl; }
```
H4–H6 keep `font-sans` with `font-semibold` per spec.

> Note: `font-normal` (weight 400) is used on H1/H2. The variable font file includes
> weight 300 for display contexts — use `font-light` explicitly in display hero headings
> via a Canvas CSS class field or a `.display-heading` utility class.
