# Tasks: Website Footer

**Input**: Design documents from `specs/003-website-footer/`
**Prerequisites**: plan.md ✅ · spec.md ✅ · research.md ✅ · data-model.md ✅ · contracts/ ✅ · quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup — SDC Configuration

**Purpose**: Update the existing `footer` SDC schema and wire up the new component CSS file before any Twig or canvas work begins.

- [x] T001 Update slot titles in `public_html/themes/custom/lunar_archive_initiative/components/footer/footer.component.yml` — set `footer_first: "Branding, Form & Social"`, `footer_last: "Secondary Navigation"`, `footer_utility_first: "Utility Links"`, `footer_utility_last: "Disclaimer Badge"`
- [x] T002 [P] Create `public_html/themes/custom/lunar_archive_initiative/components/footer/footer.tailwind.css` — start with `@layer components;`, add `.site-footer .social-menu--icon` transition + hover drop-shadow glow (matching navbar pattern), add `.footer-badge` pill styles using `color-mix()` with `var(--primary)` — no bare hex
- [x] T003 Add `@import "../components/footer/footer.tailwind.css";` to `public_html/themes/custom/lunar_archive_initiative/src/main.css` after the existing anchor import

---

## Phase 2: Foundational — Twig Fixes & Build

**Purpose**: Core SDC component fixes that ALL user stories depend on — background token, column variant layout, and compiled CSS.

**⚠️ CRITICAL**: Canvas assembly (Phases 3–5) cannot produce correct output until this phase is complete.

- [x] T004 Fix footer background token in `public_html/themes/custom/lunar_archive_initiative/components/footer/footer.twig` line 50: replace `bg-primary` with `bg-surface-inverted` (R-001 — matches header dark navy via `--surface-inverted` token)
- [x] T005 Fix `footer_first_col_variants` in `public_html/themes/custom/lunar_archive_initiative/components/footer/footer.twig`: add webform pill input styles — `[&_form]:flex [&_form]:flex-row [&_form]:gap-[1px]`, `[&_input[type="email"]]:rounded-l-full`, `[&_input[type="email"]]:pl-4`, `[&_input[type="email"]]:border-none`, `[&_input[type="submit"]]:rounded-l-none [&_input[type="submit"]]:bg-accent [&_input[type="submit"]]:text-primary`, focus/hover states (R-002 — form styles belong on footer_first, not footer_last)
- [x] T006 Fix `footer_last_col_variants` in `public_html/themes/custom/lunar_archive_initiative/components/footer/footer.twig`: replace entire base array with `['flex flex-col gap-2']` — remove all form styles and max-width constraints (R-002 — footer_last holds secondary nav, not a CTA/form)
- [x] T007 Build CSS and clear cache: run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`, then `ddev drush cache:rebuild` — verify compiled `build/main.min.css` includes `.footer-badge` and `.site-footer .social-menu--icon` rules

**Checkpoint**: Visit any page in the browser — footer should now have the dark navy background. Form styles are not yet visible (Canvas slots not assembled), but no layout regressions should exist.

---

## Phase 3: User Story 1 — Branding, Form & Social (Priority: P1) 🎯 MVP

**Goal**: The `footer_first` slot is assembled with site branding, organisation tagline, the `newsletter_signup` email webform (with inline confirmation), and social icon links.

**Independent Test**: Scroll to footer on any page — logo links to `/`, email form accepts input and shows inline confirmation on submit (no page navigation), social icons have aria-labels and open in new tabs.

- [x] T008 [US1] Configure `newsletter_signup` webform confirmation type to `inline` via Drupal admin at `/admin/structure/webform/manage/newsletter_signup/settings/confirmation` — also set a short confirmation message (e.g. "You're on the list. We'll be in touch from the void.")
- [x] T009 [US1] Export webform config change: `ddev drush config:export --yes` — verify `config/sync/webform.webform.newsletter_signup.yml` reflects `confirmation_type: inline`
- [x] T010 [US1] Assemble `footer_first` Canvas slot with four blocks in order: (1) System Branding block, (2) Basic text block with tagline + inline disclaimer copy, (3) Webform block pointing to `newsletter_signup`, (4) Menu block for Social menu (`social` machine name) with icon-only display mode
- [x] T011 [US1] Export Canvas assembly config: `ddev drush config:export --yes`

**Checkpoint**: Footer `footer_first` column is fully functional. Logo, tagline, email form, and social icons are all visible on the dark background. Form submit shows inline confirmation.

---

## Phase 4: User Story 2 — Secondary Navigation (Priority: P2)

**Goal**: The `footer_last` slot displays the secondary navigation as a three-column grid on desktop and a flat single-column list on mobile.

**Independent Test**: Scroll to footer — three column headings ("Mission", "Get Involved", "Legal") visible as non-linked `<span>` elements; child links navigate correctly; viewport 375px shows a single stacked column.

- [x] T012 [US2] Fix `public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--secondary.html.twig` line 22: change `grid-cols-2` to `grid-cols-1` — mobile layout must be a flat single-column stack per spec clarification (R-004)
- [x] T013 [US2] Assemble `footer_last` Canvas slot: add Menu block for Secondary navigation (`secondary` machine name) — no display mode override needed, the `menu--secondary.html.twig` template handles rendering
- [x] T014 [US2] Export config: `ddev drush config:export --yes`

**Checkpoint**: Footer secondary nav shows 3 columns on desktop (≥768px) and a single flat list on mobile (375px). All column headings are `<span>` (non-linked). Child links navigate to correct pages.

---

## Phase 5: User Story 3 — Utility Bar & Disclaimer (Priority: P3)

**Goal**: The utility bar (`footer_utility_first` and `footer_utility_last` slots) shows the footer utility menu and the "PORTFOLIO PROJECT · NOT REAL" disclaimer badge.

**Independent Test**: Scroll to footer utility bar — "Cookie Preferences" link present; disclaimer badge with "PORTFOLIO PROJECT · NOT REAL" text visible as a visually distinct pill on the right side.

- [x] T015 [P] [US3] Assemble `footer_utility_first` Canvas slot: add Menu block for Footer menu (`footer` machine name) — renders as flat utility link list (default menu template)
- [x] T016 [P] [US3] Assemble `footer_utility_last` Canvas slot: badge component with text "PORTFOLIO PROJECT NOT REAL" (used in place of raw `.footer-badge` HTML — badge component renders `<span aria-label="...">` with pill styles)
- [x] T017 [US3] Export config: `ddev drush config:export --yes`

**Checkpoint**: Full footer is now assembled. Utility bar shows links on the left and the disclaimer badge on the right. Badge is visually distinct with accent-coloured text and border.

---

## Phase 6: Polish & Validation

**Purpose**: E2E test coverage for all three user stories and final viewport verification.

- [x] T018 Write `tests/footer.spec.ts` covering all acceptance scenarios from `specs/003-website-footer/contracts/footer-canvas-assembly.md` — three `describe` blocks (US1 branding/form/social, US2 secondary nav, US3 utility bar), plus edge case describe block (375px/1920px viewports, footer on content pages, invalid email validation)
- [x] T019 Run `npx playwright test tests/footer.spec.ts` across all configured projects (chromium, firefox, webkit, Mobile Chrome) and fix until all tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately. T001 and T002 can run in parallel.
- **Phase 2 (Foundational)**: Depends on Phase 1 complete (T003 must precede T007 build). T004–T006 can run in parallel (all edits to `footer.twig`). T007 runs last.
- **Phase 3 (US1)**: Depends on Phase 2 complete. T008–T009 (webform config) can run in parallel with T010–T011 (Canvas assembly) if desired.
- **Phase 4 (US2)**: Depends on Phase 2 complete. Independent of Phase 3.
- **Phase 5 (US3)**: Depends on Phase 2 complete. Independent of Phases 3 and 4. T015 and T016 can run in parallel.
- **Phase 6 (Polish)**: Depends on Phases 3, 4, and 5 complete.

### User Story Dependencies

- **US1 (P1)**: Foundational phase complete → start immediately (MVP)
- **US2 (P2)**: Foundational phase complete → independent of US1
- **US3 (P3)**: Foundational phase complete → independent of US1/US2

---

## Parallel Example: Phase 2 Twig Edits

```
# T004, T005, T006 all touch footer.twig — run sequentially (same file)
T004: bg-primary → bg-surface-inverted
T005: footer_first_col_variants — add form styles
T006: footer_last_col_variants — simplify to flex flex-col gap-2
# Then T007: build
```

## Parallel Example: Phase 5 Canvas Assembly

```
# T015 and T016 are independent Canvas UI operations — different slots
T015: Assemble footer_utility_first slot (Footer menu block)
T016: Assemble footer_utility_last slot (disclaimer badge text block)
# Then T017: config export
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: SDC configuration
2. Complete Phase 2: Twig fixes + build (CRITICAL)
3. Complete Phase 3: US1 — branding, form, and social icons
4. **STOP and VALIDATE**: Test US1 independently in browser
5. Demo if needed — footer is functional with the primary conversion touchpoint

### Incremental Delivery

1. Phases 1–2 → Dark footer shell renders on every page
2. Phase 3 → MVP: logo + email signup + social links functional
3. Phase 4 → Secondary navigation columns added
4. Phase 5 → Utility bar and disclaimer badge added
5. Phase 6 → Tests written and passing; branch ready to merge

---

## Notes

- T004–T006 edit the same file (`footer.twig`) — run sequentially, not in parallel
- All Canvas assembly steps (T010, T013, T015, T016) are Drupal admin UI operations — always follow with a config export
- Never run `composer` or `drush` outside DDEV
- `npm run format` must precede `npm run build` (Prettier formats Twig files; Tailwind scans them)
- SC-001 enforced throughout: no bare hex in any file except `src/theme.css`
