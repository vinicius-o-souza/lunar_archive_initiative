# Implementation Plan: Website Header

**Branch**: `002-website-header` | **Date**: 2026-04-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-website-header/spec.md`

## Summary

Wire the existing `navbar` SDC into a distinctive dark header: replace the placeholder CTA buttons with a single "Fund the Vault" light-variant button, flip the navbar and mobile menu to the `#0F172A` inverted background, remove the floating-card shape in favour of a full-width flush bar, update nav link active states to an accent underline, add a frosted-glass + `#4DA6FF` bottom-border scroll state, and make the region sticky with `scroll-margin-top` anchor compensation. No new SDC or module is introduced. All acceptance scenarios are covered by a new `tests/header.spec.ts` Playwright file.

## Technical Context

**Language/Version**: PHP 8.x (Drupal 11), Twig 3, JavaScript (ES modules)
**Primary Dependencies**: Drupal CMS 2.0, Haven base theme, Canvas Experience Builder, TailwindCSS (compiled in child theme), CVA (class-variance-authority via `cva` module)
**Storage**: Theme files and compiled CSS only — no Drupal config export required for this feature
**Testing**: Playwright (new `tests/header.spec.ts`)
**Target Platform**: Drupal 11 running under DDEV (local), Linux server (production)
**Project Type**: Drupal CMS website (coupled build)
**Performance Goals**: Header renders with no layout shift; sticky positioning is instant via CSS
**Constraints**: No JavaScript frameworks; no icon sets other than Phosphor Icons; no changes to core or contrib; all customization stays in `public_html/themes/custom/lunar_archive_initiative/`
**Scale/Scope**: Global — applies to every page of the site

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| I. Content-First Architecture | CTA button links to `/shop#plans` managed in the CMS; no content hardcoded in PHP | ✅ PASS |
| II. Theme Discipline | All changes inside child theme; `button` SDC used with `with_context = false`; colors from locked Part III tokens only; `backdrop-blur` is a CSS utility, not a new token | ✅ PASS |
| III. Drupal Coding Standards | No custom PHP in this feature; no config export needed (CSS/Twig/JS changes only) | ✅ PASS |
| IV. Tone Integrity | Button label "Fund the Vault" matches existing design doc; dark header is visual, not copy | ✅ PASS |
| V. Simplicity | No new SDC required; one small JS addition (scroll class toggle) in existing `navbar.js`; no new modules | ✅ PASS |
| VI. Accessibility | CTA button is keyboard-accessible via existing `button` SDC; touch target ≥ 44px (medium size); focus ring from button SDC base styles | ✅ PASS |
| VII. Test Coverage | `tests/header.spec.ts` covers all US1–US3 acceptance scenarios | ✅ PASS |

**All gates pass.**

**Alignment note**: `LUNAR_ARCHIVE_INITIATIVE.md` specifies the navbar CTA as `label: "Fund the Vault", href: /shop#plans`. The implementation will use these exact values — no document update required.

## Project Structure

### Documentation (this feature)

```text
specs/002-website-header/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks — not created here)
```

### Source Code

```text
public_html/themes/custom/lunar_archive_initiative/
├── components/navbar/
│   ├── navbar.twig           # UPDATE — CTA block, dark bg, remove rounded/padding, dark mobile menu
│   ├── navbar.js             # UPDATE — add scroll listener to toggle .navbar--scrolled class
│   └── navbar.tailwind.css   # UPDATE — .navbar--scrolled frosted glass + accent border
├── templates/navigation/
│   └── menu--main.html.twig  # UPDATE — light text, accent-underline active state
└── src/
    └── main.css              # UPDATE — .region-header sticky + scroll-margin-top anchor offset

tests/
└── header.spec.ts            # NEW — Playwright tests for US1, US2, US3
```

## Complexity Tracking

No constitution violations. No complexity justification required.

---

## Phase 0: Research

*See [research.md](research.md) for full findings.*

### Key Questions Resolved

| Question | Finding |
|----------|---------|
| Is a new header SDC needed? | No — `navbar` SDC already covers all requirements |
| Where does the CTA render on mobile? | Inside `navbar--menu` (open mobile menu) — already correct by component structure |
| How is sticky positioning implemented? | CSS `position: sticky` on `.region-header` with `--drupal-displace-offset-top` offset for admin toolbar |
| Does `LUNAR_ARCHIVE_INITIATIVE.md` need updating? | No — existing spec already says "Fund the Vault" → `/shop#plans`; implementation uses these values directly |
| Are admin-authenticated Playwright tests needed? | No — header behavior is identical for all visitors; no admin-only states exist in scope |

---

## Phase 1: Design & Contracts

*See [data-model.md](data-model.md) for full details.*

### Component Contract: `navbar.twig`

**`links` block** — replace both placeholder buttons with one light-variant CTA:

```twig
{% block links %}
  {{
    include(
      'lunar_archive_initiative:button',
      {
        variant: 'light',
        label: 'Fund the Vault'|t,
        href: '/shop#plans',
        size: 'medium',
        icon: 'arrow-right'
      },
      with_context = false
    )
  }}
{% endblock %}
```

**Structural changes to `navbar.twig`**:

1. **Outer wrapper div** — remove `pt-6 md:pt-12` (eliminates the top-padding gap that creates the floating card effect):
   ```html
   <!-- BEFORE -->
   <div class="container mx-auto px-6 pt-6 md:px-12 md:pt-12">
   <!-- AFTER -->
   <div class="container mx-auto px-6 md:px-12">
   ```

2. **Navbar container div** — swap `bg-white` for `bg-[#0F172A]`; remove `rounded-md md:rounded-2xl`:
   ```html
   <!-- BEFORE: ...rounded-md bg-white... md:rounded-2xl... -->
   <!-- AFTER:  ...bg-[#0F172A]... (no rounded classes) -->
   ```

3. **Mobile menu div** (`.navbar--menu`) — swap `bg-background` for `bg-[#0F172A]`:
   ```html
   <!-- The fixed inset-0 div that contains mobile nav; change bg-background → bg-[#0F172A] -->
   ```

### Component Contract: `menu--main.html.twig` — Active State & Link Colours

Nav links must be legible and interactive on the dark header:

- Base link `<a>` class: add `text-white/80 hover:text-white`
- Active `<li>` class: replace `bg-muted/50` → `bg-white/10`
- Active link `<a>` class: add `text-white border-b-2 border-[#4DA6FF]/70`

### Component Contract: `navbar.js` — Scroll Class Toggle

Add a passive scroll listener in `init()` that sets `.navbar--scrolled` on the `.navbar` element:

```js
const navbar = this.el.querySelector('.navbar') ?? this.el;
const onScroll = () => navbar.classList.toggle('navbar--scrolled', window.scrollY > 0);
onScroll(); // initialise immediately
window.addEventListener('scroll', onScroll, { passive: true });
```

### Component Contract: `navbar.tailwind.css` — Scroll State

```css
/* Frosted glass + accent border when user has scrolled */
.navbar--scrolled {
  @apply bg-[#0F172A]/90 backdrop-blur-sm border-b border-[#4DA6FF]/40;
}
```

### CSS Contract: `.region-header` sticky + anchor offset

Add to `src/main.css`:

```css
.region-header {
  @apply bg-background sticky top-[var(--drupal-displace-offset-top,0px)] z-[500];
}

/* Prevent sticky header from obscuring anchor targets */
:target,
[id] {
  scroll-margin-top: calc(var(--drupal-displace-offset-top, 0px) + var(--header-height, 4rem));
}
```

The `--header-height` custom property is set to a reasonable default (`4rem`). If the rendered navbar height is measured at build time, this value can be refined. The `--drupal-displace-offset-top` offset stacks correctly for authenticated users with the Gin toolbar active.

### Playwright Test Contract: `tests/header.spec.ts`

Three `test.describe` blocks, each covering one user story:

**US1 — Desktop header (P1)**
- Header visible on page load with dark (`#0F172A`) background, full-width
- Logo present and links to homepage
- CTA button (`variant: light`) visible on desktop
- CTA button links to `/shop#plans`
- Active nav link has accent-blue bottom border
- CTA button is keyboard-focusable

**US2 — Mobile menu with CTA (P2)**
- CTA button NOT visible in collapsed header on mobile
- After hamburger tap, CTA button IS visible inside open menu
- Clicking CTA navigates to `/shop#plans` and closes menu

**US3 — Sticky header (P3)**
- After scrolling past header height, header is still visible in viewport
- `.navbar--scrolled` class present on navbar element after scroll
- Frosted-glass + accent bottom border visible in scrolled state
- CTA button still clickable after scroll

---

## Implementation Sequence

```
Step 1 — Update navbar.twig (three changes in one file)
  File: components/navbar/navbar.twig
  a) Replace {% block links %} placeholders → single button (variant: light, Fund the Vault, /shop#plans, arrow-right)
  b) Outer wrapper: remove pt-6 md:pt-12
  c) Navbar container: bg-white → bg-[#0F172A], remove rounded-md md:rounded-2xl
  d) Mobile menu div: bg-background → bg-[#0F172A]

Step 2 — Update menu--main.html.twig (active state + light text)
  File: templates/navigation/menu--main.html.twig
  a) Nav link <a>: add text-white/80 hover:text-white
  b) Active <li>: bg-muted/50 → bg-white/10
  c) Active <a>: add text-white border-b-2 border-[#4DA6FF]/70

Step 3 — Update navbar.js (scroll class toggle)
  File: components/navbar/navbar.js
  Add passive scroll listener in init() that toggles .navbar--scrolled on .navbar element

Step 4 — Update navbar.tailwind.css (frosted glass + accent border)
  File: components/navbar/navbar.tailwind.css
  Add .navbar--scrolled rule: bg-[#0F172A]/90 backdrop-blur-sm border-b border-[#4DA6FF]/40

Step 5 — Update src/main.css (sticky + anchor offset)
  File: src/main.css
  a) .region-header: add sticky top-[var(--drupal-displace-offset-top,0px)] z-[500]
  b) Add :target, [id] scroll-margin-top rule

Step 6 — Build theme
  Command: npm run format && npm run build
  Working dir: public_html/themes/custom/lunar_archive_initiative/

Step 7 — Cache rebuild
  Command: ddev drush cache:rebuild

Step 8 — Write Playwright tests
  File: tests/header.spec.ts
  Covers: US1 (desktop dark header + CTA), US2 (mobile menu), US3 (sticky + scrolled class)

Step 9 — Run tests
  Command: npx playwright test tests/header.spec.ts
  All configured projects (chromium, firefox, webkit, Mobile Chrome) must pass
```
