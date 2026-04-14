# Tasks: Website Header

**Input**: Design documents from `/specs/002-website-header/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅
**Status**: ✅ COMPLETE — all tasks done, 178/178 tests passing

**Tests**: Playwright tests are mandated by Constitution Principle VII — included for all user stories.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Read mandatory reference documents before touching any theme file (Principle II — non-negotiable).

- [X] T001 Read `public_html/themes/custom/lunar_archive_initiative/AGENTS.md` in full before any theme change
- [X] T002 Read `public_html/themes/custom/lunar_archive_initiative/CUSTOMIZING.md` in full before any theme change

---

## Phase 2: User Story 1 — Desktop Header (Priority: P1) 🎯 MVP

**Goal**: Every page renders a dark full-width header with the site logo, primary navigation links (white text, accent-underline active state), and a "Fund the Vault" light-variant CTA button.

**Independent Test**: Visit any page at ≥1280px — dark (`#0F172A`) header spans full width with no gap, logo and 4 nav links visible in white, active link has blue underline, "Fund the Vault" button has white bg and blue text, href points to `/shop#plans`, CTA is keyboard-focusable.

### Implementation for User Story 1

- [X] T003 [US1] Place `lunar_archive_initiative:button` include inside `{% block links %}` in `navbar.twig` — `variant: 'light'`, `label: 'Fund the Vault'|t`, `href: '/shop#plans'`, `size: 'medium'`, `icon: 'arrow-right'`, `with_context: false`
- [X] T004 [US1] Update structural classes in `navbar.twig` — dark `bg-[#0F172A]` full-width flush bar; no rounded corners, no top-padding gap; dark mobile menu; hamburger icon white
- [X] T005 [P] [US1] Update `menu--main.html.twig` — `border-b-2 border-l-2 border-transparent` base (no layout shift); `text-white/80 hover:text-white`; desktop active: `border-[#4DA6FF]`; mobile active: `border-l-[#4DA6FF]`; `md:border-l-0` removes left on desktop; `text-sm md:text-base font-medium tracking-[0.08em] uppercase`
- [X] T006 [US1] Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- [X] T007 [US1] Run `ddev drush cache:rebuild`

### Tests for User Story 1

- [X] T008 [P] [US1] Create `tests/header.spec.ts` with `test.describe('US1 — Desktop Header', ...)` block (viewport 1280×800) covering: header visible, logo present, dark bg class, "Fund the Vault" CTA visible with href `/shop#plans`, active nav `<a>` has `navbar--active` class, CTA keyboard-focusable

**Checkpoint**: Dark full-width header with logo, 4 nav links, and "Fund the Vault" CTA on every page at desktop width. ✅

---

## Phase 3: User Story 2 — Mobile Navigation with CTA Inside Menu (Priority: P2)

**Goal**: On mobile the CTA is hidden in the collapsed header; tapping the hamburger reveals the dark overlay with nav links and CTA.

**Independent Test**: Test at 375×667px — no CTA visible before toggle; dark menu opens with nav links and CTA after hamburger tap; CTA navigates to `/shop#plans`; close button collapses the menu.

### Tests for User Story 2

- [X] T009 [P] [US2] Add `test.describe('US2 — Mobile Header', ...)` block (viewport 375×667) to `tests/header.spec.ts` covering: CTA NOT visible collapsed, CTA visible after hamburger tap, CTA href `/shop#plans`, close button collapses without navigating

**Checkpoint**: At 375px — no CTA in collapsed header; hamburger opens dark menu with CTA. ✅

---

## Phase 4: User Story 3 — Sticky Header + Scroll State (Priority: P3)

**Goal**: Header sticks to viewport top on scroll; gains box-shadow depth treatment when scrolled; anchor targets compensate for header height.

**Independent Test**: Scroll a long page — header stays visible, `.navbar--scrolled` class is present on `.navbar`, deep shadow appears. Visit `/shop#plans` — plans section lands below the header without overlap.

### Implementation for User Story 3

- [X] T010 [US3] Move sticky rule from `.region-header` to `header[role="banner"]` in `src/main.css` — `sticky top-[var(--drupal-displace-offset-top,0px)] z-[500] bg-background`
- [X] T011 [P] [US3] Add anchor-offset rule to `src/main.css` — `:target, [id] { scroll-margin-top: calc(var(--drupal-displace-offset-top, 0px) + var(--header-height, 4rem)); }`
- [X] T012 [P] [US3] Add scroll class toggle to `init()` in `navbar.js` — passive scroll listener toggles `.navbar--scrolled` on `.navbar`
- [X] T013 [P] [US3] Add scrolled-state rule to `navbar.tailwind.css` — `.navbar--scrolled { @apply bg-[#0F172A]/92 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md; }`
- [X] T014 [US3] Run `npm run format && npm run build`
- [X] T015 [US3] Run `ddev drush cache:rebuild`

### Tests for User Story 3

- [X] T016 [P] [US3] Add `test.describe('US3 — Sticky Header & Scroll State', ...)` block — header in viewport after scroll via `getBoundingClientRect()`, `.navbar--scrolled` class toggles correctly, CTA visible after scroll

**Checkpoint**: Header visible and styled throughout scroll; `.navbar--scrolled` class toggles correctly. ✅

---

## Phase 5: Polish & Validation

- [X] T017 Run `npx playwright test` — 178/178 passing
- [X] T018 [P] Visual polish pass: subtle bottom border on navbar, logo separator with right border, logo `md:h-14`, frosted backdrop-blur on scroll, active link luminous glow (`drop-shadow`), CTA ambient hover glow, wider letter-spacing on nav labels

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start here
- **US1 (Phase 2)**: Depends on Phase 1
- **US2 (Phase 3)**: T004 (dark mobile menu bg) must be complete; T008 created before T009 appends
- **US3 (Phase 4)**: Depends on Phase 1; T010–T013 otherwise independent of US1/US2
- **Polish (Phase 5)**: All story phases complete

### Key Deviations from Original Plan

| Original Plan | Actual Implementation | Reason |
|---|---|---|
| Sticky on `.region-header` | Sticky on `header[role="banner"]` | `.region-header` is same height as `.navbar` — sticky on a child of equal height doesn't work |
| `.navbar--scrolled` with `border-b border-[#4DA6FF]/40` | `.navbar--scrolled` with `shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md` | User preferred box-shadow depth over accent border |
| Active `<li>` with `bg-white/10` | Active `<a>` with `border-b-2 border-[#4DA6FF]` (desktop) / `border-l-2` (mobile) | No layout shift pattern; cleaner visual |
| CTA outside `{% block links %}` | CTA inside `{% block links %}` as default content | Canvas XB uses blocks as slots — default content must live inside the block |
