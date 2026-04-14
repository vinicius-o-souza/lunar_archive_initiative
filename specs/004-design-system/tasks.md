# Tasks: Design System

**Input**: Design documents from `/specs/004-design-system/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅
**Status**: In progress

**Tests**: Playwright tests are mandated by Constitution Principle VII — included for all user stories.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Read mandatory reference documents before touching any theme file (Principle II — non-negotiable).

- [X] T00 Read `public_html/themes/custom/lunar_archive_initiative/AGENTS.md` in full before any theme change
- [X] T00 Read `public_html/themes/custom/lunar_archive_initiative/CUSTOMIZING.md` in full before any theme change

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Download fonts and replace the full token file — both US1 and US2 depend on theme.css being correct.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T00 [P] Download Cormorant Garamond variable font (`CormorantGaramond[wght].ttf`, weights 300–700) from Google Fonts and place in `public_html/themes/custom/lunar_archive_initiative/fonts/CormorantGaramond/`
- [X] T00 [P] Download Inter variable font (`Inter[opsz,wght].ttf`, weights 100–900) from Google Fonts and place in `public_html/themes/custom/lunar_archive_initiative/fonts/Inter/`
- [X] T00 Replace the entire `:root` block in `public_html/themes/custom/lunar_archive_initiative/src/theme.css` with the full token set from plan.md Phase 2 — brand primitives, semantic colours (hex fallback + oklch), surfaces (`--surface-inverted: #0F172A`, `--background-secondary: #EEF2F7`), text tokens, corrected `--primary: #4DA6FF`, corrected `--secondary: #7DD3FC`, corrected `--accent: #4DA6FF`, corrected `--secondary-foreground: #0F172A`, fixed `--border: #E2E8F0`, fixed `--input: #FFFFFF`, shadow scale (keep `--shadow-2xs` through `--shadow-2xl`), semantic shadows (`--shadow-card`, `--shadow-card-hover`, `--shadow-navbar-scrolled`, `--focus-ring`), motion tokens (`--duration-instant` through `--duration-hero`), easing tokens (`--ease-smooth`, `--ease-out`, `--ease-spring`), updated font tokens (`--font-sans: "Inter", "DM Sans", ...` and `--font-serif: "Cormorant Garamond", ...`), updated `--radius: 0.75rem`, keep `--navbar-height` responsive block unchanged
- [X] T00 Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- [X] T00 Run `ddev drush cache:rebuild`

**Checkpoint**: All design tokens are correctly defined. Site may look temporarily broken (fonts still reference Gelasio/Geist until T008) — this is expected.

---

## Phase 3: User Story 1 — Correct Visual Identity on Every Page (Priority: P1) 🎯 MVP

**Goal**: Cormorant Garamond on H1/H2, Inter on body, correct blue palette, correct backgrounds on every page.

**Independent Test**: Load the homepage at 1280px — H1/H2 render in a refined serif (Cormorant Garamond), body text in Inter, all buttons and active nav links are sky blue (`#4DA6FF`), no green visible anywhere, primary background is off-white `#F8FAFC`.

### Implementation for User Story 1

- [X] T00 [US1] Update `public_html/themes/custom/lunar_archive_initiative/src/fonts.css` — remove Geist and Gelasio `@font-face` blocks; add Cormorant Garamond `@font-face` (font-weight: 300 700, font-display: swap, src pointing to `../fonts/CormorantGaramond/CormorantGaramond-var.ttf`) and Inter `@font-face` (font-weight: 100 900, font-display: swap, src pointing to `../fonts/Inter/Inter-var.ttf`)
- [X] T00 [US1] Add new colour token mappings to the `@theme inline` block in `public_html/themes/custom/lunar_archive_initiative/src/main.css` — add: `--color-surface-inverted: var(--surface-inverted)`, `--color-surface-elevated: var(--surface-elevated)`, `--color-background-secondary: var(--background-secondary)`, `--color-text-heading: var(--text-heading)`, `--color-text-body: var(--text-body)`, `--color-text-muted: var(--text-muted)`, `--color-text-placeholder: var(--text-placeholder)`
- [X] T010 [US1] Update heading rules in `@layer base` of `public_html/themes/custom/lunar_archive_initiative/src/main.css` — change h1 and h2 from `@apply font-sans ... font-semibold` to `@apply font-serif ... font-normal` with updated tracking (`h1` gets `tracking-[-0.01em]`, `h2` no change); update h3 to `@apply font-sans text-2xl font-semibold uppercase tracking-[0.12em] xl:text-3xl`
- [X] T011 [US1] Add font feature settings rules to `@layer base` in `public_html/themes/custom/lunar_archive_initiative/src/main.css` — add a block for `h1, h2 { font-optical-sizing: auto; font-feature-settings: "kern" 1, "liga" 1, "calt" 1; }` and `h3, h4, h5, h6 { font-feature-settings: "kern" 1; }` and `body, p { font-optical-sizing: auto; font-feature-settings: "kern" 1, "cv05" 1; }`
- [X] T012 [US1] Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- [X] T013 [US1] Run `ddev drush cache:rebuild`

### Tests for User Story 1

- [X] T014 [P] [US1] Create `tests/design-system.spec.ts` with `test.describe('US1 — Visual Identity', ...)` block (viewport 1280×800) covering: H1 font-family is Cormorant Garamond (computed style check via `evaluate`), body font-family is Inter, primary blue `#4DA6FF` on at least one button (computed background-color), no element has computed background-color matching the old green `oklch(0.292 0.057 154.902)`, primary background `#F8FAFC` on `body` or `.layout-content`, dark surface `#0F172A` on `header[role="banner"]`

**Checkpoint**: Headings are serif, body is Inter, buttons are blue, site visually matches design system. ✅

---

## Phase 4: User Story 2 — Consistent Animations Within Motion Budget (Priority: P2)

**Goal**: Card hover lifts 4px in 200ms, section entrance animates on scroll, no animation exceeds 400ms, `@keyframes lai-fill` defined.

**Independent Test**: Load any content page — scroll past the fold, sections fade+slide in (opacity 0→1, translateY 16px→0 over 250ms). Hover a card — it lifts visibly. All `.layout-section` elements gain `.lai-entrance-done` class after entering viewport. `.lai-*` utility classes exist in compiled CSS.

### Implementation for User Story 2

- [X] T015 [US2] Add `.lai-*` utility classes to `@layer utilities` in `public_html/themes/custom/lunar_archive_initiative/src/main.css` — add `.lai-left-rule` (border-left 3px solid var(--primary), padding-left 1.5rem, margin-block 1.5rem), `.lai-overlap-below` (margin-top -4rem, position relative, z-index 10), `.lai-year-bg` (opacity 0.06, font-size 12rem, font-family var(--font-serif), font-weight 300, position absolute, pointer-events none, user-select none, color var(--text-heading)), `.lai-star-field` (20-point radial-gradient background-image pattern from plan.md, background-size 400px 300px, repeat), `.lai-moon-circle` (position absolute, right -8rem, top 50%, transform translateY(-50%), width/height 36rem, border-radius 50%, radial-gradient with rgba(77,166,255,0.18) centre, pointer-events none, z-index 0)
- [X] T016 [US2] Add entrance animation classes and reduced-motion guard to `@layer utilities` in `public_html/themes/custom/lunar_archive_initiative/src/main.css` — add `.lai-entrance` (opacity 0, transform translateY(16px)), `.lai-entrance-done` (transition: opacity var(--duration-slow) var(--ease-out), transform var(--duration-slow) var(--ease-out); opacity 1, transform translateY(0)), and `@media (prefers-reduced-motion: reduce) { .lai-entrance { opacity: 1; transform: none; } }`
- [X] T017 [US2] Add `@keyframes lai-fill { from { width: 0%; } to { width: var(--lai-fill-target, 0%); } }` after the `@layer utilities` block in `public_html/themes/custom/lunar_archive_initiative/src/main.css`
- [X] T018 [P] [US2] Create `public_html/themes/custom/lunar_archive_initiative/src/scroll-animations.js` — Drupal behavior `laiScrollAnimations` with `attach(context)` method: checks `prefers-reduced-motion` (if true, adds `lai-entrance-done` to all targets immediately), otherwise creates one `IntersectionObserver` (threshold 0.08) that watches all `.layout-section:not(.lai-no-entrance)` elements, adds `lai-entrance` class on observe, adds `lai-entrance-done` with 60ms stagger delay on intersection, calls `observer.unobserve` after trigger (one-shot per element)
- [X] T019 [US2] Update `public_html/themes/custom/lunar_archive_initiative/lunar_archive_initiative.libraries.yml` — add `scroll-animations` library entry (`js: src/scroll-animations.js: { attributes: { defer: true } }`, dependencies: `core/drupal`) and add `lunar_archive_initiative/scroll-animations` as a dependency to the `global` library so it loads on every page
- [X] T020 [US2] Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- [X] T021 [US2] Run `ddev drush cache:rebuild`

### Tests for User Story 2

- [X] T022 [P] [US2] Add `test.describe('US2 — Animations', ...)` block to `tests/design-system.spec.ts` covering: `.lai-entrance`, `.lai-entrance-done`, `.lai-left-rule`, `.lai-moon-circle`, `.lai-star-field` classes exist in the page CSS (check via `document.styleSheets`); scroll a long page and verify `.layout-section:not(.lai-no-entrance)` elements gain `.lai-entrance-done` class after scroll; emulate `prefers-reduced-motion: reduce` and verify sections are immediately visible (opacity 1, no transform); `@keyframes lai-fill` exists in the stylesheet

**Checkpoint**: All entrance animations trigger on scroll. Reduced-motion preference respected. Utility classes compiled. ✅

---

## Phase 5: User Story 3 — Zero Hardcoded Hex Values in Theme Files (Priority: P3)

**Goal**: Every hex value in non-theme.css theme files replaced with a named token reference. SC-001 grep returns zero results.

**Independent Test**: Run the grep command from quickstart.md Test Scenario 3 — zero bare hex results outside `theme.css` and `fonts.css`.

### Implementation for User Story 3

- [X] T023 [P] [US3] Replace both `bg-[#0F172A]` occurrences in `public_html/themes/custom/lunar_archive_initiative/components/navbar/navbar.twig` with `bg-[var(--surface-inverted)]` — one on the `.navbar` wrapper div, one on the `.navbar--menu` mobile overlay div
- [X] T024 [P] [US3] Replace all hardcoded values in `public_html/themes/custom/lunar_archive_initiative/components/navbar/navbar.tailwind.css` — replace `bg-[#0F172A]/92` with `bg-[var(--surface-inverted)]/92`; replace `shadow-[0_8px_32px_rgba(0,0,0,0.55)]` with `shadow-[var(--shadow-navbar-scrolled)]`; replace `drop-shadow-[0_0_8px_rgba(77,166,255,0.5)]` with `drop-shadow-[0_0_8px_color-mix(in_srgb,var(--primary)_50%,transparent)]`; replace `drop-shadow-[0_0_6px_rgba(77,166,255,0.25)]` with `drop-shadow-[0_0_6px_color-mix(in_srgb,var(--primary)_25%,transparent)]`; replace `shadow-[0_0_22px_rgba(77,166,255,0.3)]` with `shadow-[0_0_22px_color-mix(in_srgb,var(--primary)_30%,transparent)]`
- [X] T025 [P] [US3] Replace all three hardcoded `#4DA6FF` occurrences in `public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--main.html.twig` — replace `max-md:hover:border-l-[#4DA6FF]/60` with `max-md:hover:border-l-[var(--primary)]/60`; replace `md:hover:border-[#4DA6FF]/60` with `md:hover:border-[var(--primary)]/60`; replace `max-md:border-l-[#4DA6FF]` and `md:border-[#4DA6FF]` in the active-state ternary with `max-md:border-l-[var(--primary)]` and `md:border-[var(--primary)]`
- [X] T026 [P] [US3] Replace `hover:bg-[#4DA6FF]` in `public_html/themes/custom/lunar_archive_initiative/components/button/button.twig` with `hover:bg-[var(--primary)]`
- [X] T027 [US3] Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- [X] T028 [US3] Run `ddev drush cache:rebuild`

### Tests for User Story 3

- [X] T029 [P] [US3] Add `test.describe('US3 — Token Consumption', ...)` block to `tests/design-system.spec.ts` covering: run the grep command (via Node `execSync`) to assert zero bare hex values outside `theme.css`/`fonts.css`; verify `--surface-inverted`, `--duration-base`, `--ease-spring` custom properties are accessible via `getComputedStyle`; verify `--primary` computed value equals `#4da6ff` (case-insensitive) or its oklch equivalent; verify header background matches `--surface-inverted` value

**Checkpoint**: Zero hardcoded hex in all theme files except theme.css. All components referencing tokens. ✅

---

## Phase 6: Polish & Validation

- [X] T030 Update `LUNAR_ARCHIVE_INITIATIVE.md` Part III section 3.1 colour table — add "Token Name" column with `--primary`, `--secondary`, `--accent`, `--text-muted`, `--surface-inverted`; update section 3.5 motion table — add "Token Name" column for all motion entries (`--duration-base`, `--duration-slow`, etc.); update font references to remove Playfair Display (FR-021, SC-007)
- [X] T031 Run `npx playwright test tests/design-system.spec.ts` — all tests passing
- [X] T032 Run `npx playwright test` — full suite passing (no regressions in `header.spec.ts`, `navigation.spec.ts`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start here
- **Foundational (Phase 2)**: Depends on Phase 1 complete; T003+T004 parallel, then T005 depends on both
- **US1 (Phase 3)**: Depends on Phase 2 complete (theme.css tokens must be correct before fonts.css and heading rules)
- **US2 (Phase 4)**: Depends on Phase 2 complete (motion tokens live in theme.css); T018 parallel with T015–T017
- **US3 (Phase 5)**: Depends on Phase 2 complete (tokens must exist before referencing them); T023–T026 fully parallel
- **Polish (Phase 6)**: All three story phases complete

### Key Sequencing Rules

- T005 (theme.css) must complete before T008 (fonts.css), T009, T010, T011 — fonts.css and main.css rely on correct token names
- T018 (scroll-animations.js) has no dependency on T015–T017 — can run in parallel
- T023, T024, T025, T026 — all different files, all parallel
- Each story phase ends with build + cache rebuild + Playwright tests before moving on

### Parallel Opportunities

```bash
# Phase 2: fonts can be downloaded simultaneously
Task: "Download Cormorant Garamond variable font" (T003)
Task: "Download Inter variable font"               (T004)

# Phase 5: all hex refactors touch different files
Task: "Replace hex in navbar.twig"                (T023)
Task: "Replace hex in navbar.tailwind.css"        (T024)
Task: "Replace hex in menu--main.html.twig"       (T025)
Task: "Replace hex in button.twig"                (T026)

# Phase 4: scroll-animations.js is a new file
Task: "Add utility classes to main.css"           (T015)
Task: "Create scroll-animations.js"               (T018)  ← parallel with T015–T017
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (read reference docs)
2. Complete Phase 2: Foundational (fonts downloaded, theme.css replaced)
3. Complete Phase 3: User Story 1 (fonts.css, main.css headings, tests)
4. **STOP and VALIDATE**: Correct serif headings, Inter body, blue palette — visible on every page
5. Proceed to US2 and US3

### Incremental Delivery

1. Setup + Foundational → Tokens corrected (site may look slightly different)
2. US1 → Typography + colour correct → **Visual identity matches design system**
3. US2 → Animations live → **Section entrances, utility classes available**
4. US3 → No hardcoded hex → **Token system enforced across all existing files**
5. Polish → LUNAR_ARCHIVE_INITIATIVE.md updated, full test suite green

---

## Notes

- **Font download is manual**: T003/T004 require navigating to Google Fonts, selecting the variable font download, and placing the `.ttf` in the correct directory. The variable font file for Cormorant Garamond is named `CormorantGaramond[wght].ttf`; for Inter it is `Inter[opsz,wght].ttf`.
- **theme.css does not require a Tailwind rebuild** — it is served at runtime. However `main.css` changes DO require `npm run build`.
- **T024 `color-mix` in Tailwind arbitrary values**: Tailwind v4 converts underscores to spaces in arbitrary value brackets. If `color-mix(in_srgb,...)` does not compile correctly, fall back to defining `--glow-primary-50: rgba(77,166,255,0.5)` in `theme.css` and using `drop-shadow-[0_0_8px_var(--glow-primary-50)]`.
- **SC-001 grep test** (T029): The test asserts that `grep -rn "#[0-9A-Fa-f]{3,6}" components/ templates/ src/ --include="*.css" --include="*.twig"` returns zero results excluding `theme.css` and `fonts.css`.
