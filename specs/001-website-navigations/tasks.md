# Tasks: Create Website Navigations

**Input**: Design documents from `/specs/001-website-navigations/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Required by **Principle VII** (Constitution v1.4.0) — Playwright test tasks are included at the end of each user story phase. Tests run after each story's implementation to verify acceptance scenarios before proceeding to the next story.

**Test files**:
- `tests/auth.setup.ts` — authenticates once as admin, saves session to `tests/.auth/admin.json`
- `tests/navigation.spec.ts` — anonymous visitor tests (US1, US3, US4, US5, FR-011)
- `tests/navigation.admin.spec.ts` — admin session tests (US2, menu descriptions)

**Organization**: Tasks grouped by user story. Each phase ends with a Playwright test run that MUST pass before advancing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user story in spec.md

## Path Conventions

```
public_html/themes/custom/lunar_archive_initiative/   → theme root
public_html/themes/custom/lunar_archive_initiative/templates/navigation/  → menu templates
public_html/config/sync/       → exported Drupal config YAML
tests/                         → Playwright test files
tests/.auth/admin.json         → saved admin session (gitignored)
```

---

## Phase 1: Setup

**Purpose**: Verify environment is ready and Playwright auth is configured before any implementation begins.

- [X] T001 Confirm DDEV is running and branch `001-website-navigations` is active: run `ddev status` and `git branch --show-current`
- [X] T002 Confirm theme build is working: run `npm run build` from `public_html/themes/custom/lunar_archive_initiative/` and verify no errors
- [X] T003 [P] Configure Playwright admin credentials: set env vars `DRUPAL_ADMIN_USER` and `DRUPAL_ADMIN_PASS` to match local DDEV admin credentials, then run `npx playwright test --project=setup` — verify `tests/.auth/admin.json` is created

**Checkpoint**: Environment confirmed and Playwright auth ready — implementation can begin.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tasks that MUST complete before any user story can be verified end-to-end.

**⚠️ CRITICAL**: No user story acceptance testing can be completed until this phase is done.

- [X] T004 [P] Verify Gin is the active admin theme: run `ddev drush config:get system.theme` and confirm `admin: gin`. If not set, run `ddev drush config:set system.theme admin gin -y`
- [X] T005 [P] Update all 10 Drupal CMS 2.0 menu descriptions via drush (run each command):
  ```
  ddev drush config:set system.menu.main description "Primary links to the main sections of the website" -y
  ddev drush config:set system.menu.secondary description "Grouped footer links organized by category (Explore, Organization, Legal)" -y
  ddev drush config:set system.menu.social description "Links to the organization's social media profiles and channels" -y
  ddev drush config:set system.menu.footer description "Low-priority utility links displayed at the bottom of every page" -y
  ddev drush config:set system.menu.admin description "Links to site administration and management tasks" -y
  ddev drush config:set system.menu.content description "Links to create, edit, and manage site content" -y
  ddev drush "config:set" "system.menu.navigation-user-links" description "User-facing links displayed within the navigation area" -y
  ddev drush config:set system.menu.tools description "Utility links providing quick access to site tools and features" -y
  ddev drush "config:set" "system.menu.top-tasks" description "Quick-access links to the most common tasks for new site users and content editors" -y
  ddev drush config:set system.menu.account description "Account management links including profile, settings, and logout for authenticated users" -y
  ```

**Checkpoint**: Environment verified, menu descriptions updated — user story work can now begin.

---

## Phase 3: User Story 1 — Main Navigation in the Header (Priority: P1) 🎯 MVP

**Goal**: Visitors see a flat horizontal navigation bar in the page header with links to Home, Shop, Blog, About. The current page is highlighted. On mobile it collapses to a hamburger toggle.

**Independent Test**: `npx playwright test tests/navigation.spec.ts --grep "US1"` must pass on all projects including Mobile Chrome.

### Implementation

- [X] T006 [US1] Place the `system_menu_block:main` block in the navbar SDC `navigation` slot via Canvas Experience Builder: navigate to the global header layout → add menu block for Main navigation (`main`) → assign to the `navigation` slot
- [X] T007 [US1] Review `public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--main.html.twig` — confirm flat `<nav>` with `in_active_trail` active state class (`bg-muted/50`) and no sub-menu logic. No edits expected.

### Playwright Tests for US1

- [X] T008 [US1] Run desktop navigation tests: `npx playwright test tests/navigation.spec.ts --grep "US1.*Header"` — verify 4 links present, no dropdowns, active state, keyboard focus across chromium/firefox/webkit
- [X] T009 [US1] Run mobile hamburger tests: `npx playwright test tests/navigation.spec.ts --grep "US1.*Mobile" --project="Mobile Chrome"` — verify hamburger visible, toggle open/close, aria-label correct

**Checkpoint**: US1 Playwright tests pass ✅ — flat header navigation is live. MVP deliverable.

---

## Phase 4: User Story 2 — Administrator Navigation in the Admin Theme (Priority: P2)

**Goal**: Logged-in administrators see the full Gin admin toolbar with access to all CMS sections. Non-admin users do not see admin navigation.

**Independent Test**: `npx playwright test --project=admin tests/navigation.admin.spec.ts` must pass.

### Implementation

- [X] T010 [US2] Verify Gin admin theme is active and rendering: log into the site as administrator → confirm the Gin toolbar appears with navigation to Content, Structure, Appearance, Extend, Configuration, People, Reports, Help
- [X] T011 [US2] Verify permission-based admin menu visibility: log in as a non-admin user → confirm admin toolbar sections requiring elevated permissions are not visible

### Playwright Tests for US2

- [X] T012 [US2] Run admin toolbar tests: `npx playwright test --project=admin tests/navigation.admin.spec.ts --grep "Gin theme"` — verify Gin toolbar visible, all admin sections accessible
- [X] T013 [US2] Run permission boundary tests: `npx playwright test --project=admin tests/navigation.admin.spec.ts --grep "permission boundaries"` — verify anonymous redirect to login, toolbar absent for anonymous
- [X] T014 [US2] Run menu description tests: `npx playwright test --project=admin tests/navigation.admin.spec.ts --grep "descriptions"` — verify all four Default Theme menu descriptions are updated in the Drupal admin UI

**Checkpoint**: US2 Playwright tests pass ✅ — Gin admin navigation works and respects role-based access.

---

## Phase 5: User Story 3 — Secondary Navigation in the Footer (Priority: P3)

**Goal**: Visitors see a multi-column navigation block in the footer. Each column has an uppercase category heading (Explore, Organization, Legal) with child links listed beneath it. Empty columns are not rendered.

**Independent Test**: `npx playwright test tests/navigation.spec.ts --grep "US3"` must pass.

### Implementation

- [X] T015 [P] [US3] Create `public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--secondary.html.twig` — two-level grid layout: top-level items render as `<span>` column headings (`<nolink>` route); child items render as `<a>` links with `focus-visible:outline-2` and `min-h-[44px]`; skip rendering any parent item whose `item.below` is empty. See `specs/001-website-navigations/contracts/menu--secondary.md` for full output contract.
- [X] T016 [P] [US3] Create Secondary Navigation menu items in Drupal admin (`/admin/structure/menu/manage/secondary`): add three top-level `<nolink>` parent items — Explore (weight 0), Organization (weight 1), Legal (weight 2). Under each, add child links per `specs/001-website-navigations/data-model.md` Secondary Navigation Hierarchy section.
- [X] T017 [US3] Run `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/` after creating the template (depends on T015)
- [X] T018 [US3] Place the `system_menu_block:secondary` block in the footer SDC `footer_last` slot via Canvas Experience Builder (depends on T016, T017)

### Playwright Tests for US3

- [X] T019 [US3] Run secondary navigation tests: `npx playwright test tests/navigation.spec.ts --grep "US3"` — verify three columns, headings non-linked, child links correct, focus ring visible, `<nav aria-label>` present

**Checkpoint**: US3 Playwright tests pass ✅ — multi-column secondary navigation live in footer.

---

## Phase 6: User Story 4 — Social Links in the Footer First Column (Priority: P4)

**Goal**: Visitors see LinkedIn and GitHub icons at the bottom of the footer's first column (below the newsletter button). Each icon opens the correct profile in a new tab. No text labels visible.

**Independent Test**: `npx playwright test tests/navigation.spec.ts --grep "US4"` must pass.

### Implementation

- [X] T020 [US4] Create the two Social menu items in Drupal admin (`/admin/structure/menu/manage/social`): add LinkedIn item (title: Phosphor icon embed for `linkedin-logo`, external URL, `target="_blank"`) and GitHub item (title: Phosphor icon embed for `github-logo`, external URL). Consult `public_html/themes/custom/lunar_archive_initiative/lunar_archive_initiative.icons.yml` for icon embed syntax.
- [X] T021 [US4] Place the `system_menu_block:social` block in the footer SDC `footer_first` slot via Canvas Experience Builder, positioned after the newsletter subscription button (depends on T020)

### Playwright Tests for US4

- [X] T022 [US4] Run social icon tests: `npx playwright test tests/navigation.spec.ts --grep "US4"` — verify exactly two icons, correct aria-labels, `target="_blank"`, `rel="noopener"`, no visible text labels, correct column placement

**Checkpoint**: US4 Playwright tests pass ✅ — LinkedIn and GitHub icons live in footer first column.

---

## Phase 7: User Story 5 — Footer Menu at the Bottom of the Page (Priority: P5)

**Goal**: Visitors see a flat slim utility bar at the very bottom of the page (below the secondary navigation). At minimum it contains a cookie preferences link.

**Independent Test**: `npx playwright test tests/navigation.spec.ts --grep "US5"` must pass.

### Implementation

- [X] T023 [US5] Create Footer menu items in Drupal admin (`/admin/structure/menu/manage/footer`): add at minimum a "Cookie Preferences" link pointing to `/cookie-preferences` (or the cookie consent route provided by the installed privacy module)
- [X] T024 [US5] Place the `system_menu_block:footer` block in the footer SDC `footer_utility_first` slot via Canvas Experience Builder (depends on T023)

### Playwright Tests for US5

- [X] T025 [US5] Run footer utility bar tests: `npx playwright test tests/navigation.spec.ts --grep "US5"` — verify utility bar visible, cookie preferences link present, fictitious disclaimer badge still in place

**Checkpoint**: US5 Playwright tests pass ✅ — footer utility bar live at bottom of every page.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Finalize configuration, export, and full test suite pass (Principle VII gate).

- [X] T026 Export all Drupal configuration: run `ddev drush config:export --yes` — commit all changed YAML files in `public_html/config/sync/`
- [X] T027 Run full cache rebuild: `ddev drush cache:rebuild`
- [X] T028 [P] Verify FR-011 edge case: confirm a disabled menu item in Drupal admin does not appear in the rendered navigation
- [X] T029 [P] Run full anonymous test suite across all browser projects: `npx playwright test tests/navigation.spec.ts` — chromium, firefox, webkit, Mobile Chrome must all pass
- [X] T030 Run full admin test suite: `npx playwright test --project=admin tests/navigation.admin.spec.ts`
- [X] T031 Fix any remaining test failures in `tests/navigation.spec.ts` or `tests/navigation.admin.spec.ts` (selector corrections, class name mismatches, etc.) — re-run until all pass
- [X] T032 Confirm `tests/.auth/admin.json` is listed in `.gitignore` and NOT staged for commit

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately. T003 (Playwright auth) runs in parallel with T001/T002.
- **Foundational (Phase 2)**: Depends on Phase 1 — T004 and T005 are parallel
- **US1 (Phase 3)**: Depends on Phase 2 — Playwright tests run after implementation
- **US2 (Phase 4)**: Depends on T004 (Gin verification) and T003 (Playwright auth)
- **US3 (Phase 5)**: Depends on Phase 2 — T015 and T016 are parallel
- **US4 (Phase 6)**: Depends on Phase 2 — independent of US1–US3
- **US5 (Phase 7)**: Depends on Phase 2 — independent of US1–US4
- **Polish (Phase 8)**: Depends on all desired user stories complete and their tests passing

### User Story Dependencies

- **US1 (P1)**: Independent — pure navbar work + Playwright desktop/mobile tests
- **US2 (P2)**: Depends only on T004 (Gin) and T003 (Playwright auth) — independent of US1
- **US3 (P3)**: Independent — footer template + Canvas + Playwright footer tests
- **US4 (P4)**: Independent — social menu items + Canvas + Playwright icon tests
- **US5 (P5)**: Independent — utility menu items + Canvas + Playwright utility tests

### Within Each User Story

1. Implementation tasks (template/CMS/Canvas)
2. `ddev drush cache:rebuild` if needed
3. Playwright test run for that story — MUST pass before next phase

### Parallel Opportunities

- T004 and T005 (Foundational) run in parallel
- T015 (create Twig template) and T016 (create CMS menu items) run in parallel within US3
- T028, T029 (Polish) run in parallel
- US3, US4, US5 phases can run in parallel after Foundational completes (different developers)

---

## Parallel Example: User Story 3

```
# These two tasks can run simultaneously:
T015: Create menu--secondary.html.twig  (Twig template work)
T016: Create secondary menu items in Drupal admin  (CMS work)

# After both complete:
T017: npm run build  (depends on T015)
T018: Canvas block placement  (depends on T016 + T017)
T019: npx playwright test --grep "US3"  (depends on T018)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup + Playwright auth)
2. Complete Phase 2 (Foundational — T004 + T005 in parallel)
3. Complete Phase 3 (US1 implementation + Playwright tests T008/T009)
4. **STOP and VALIDATE**: `npx playwright test tests/navigation.spec.ts --grep "US1"` passes
5. Deploy/demo — site is navigable by end users

### Incremental Delivery

| Step | Completes | Playwright gate |
|------|-----------|----------------|
| Phase 1 + 2 | Foundation | — |
| Phase 3 | US1 ✅ MVP | `--grep "US1"` passes |
| Phase 4 | US2 ✅ | admin spec passes |
| Phase 5 | US3 ✅ | `--grep "US3"` passes |
| Phase 6 | US4 ✅ | `--grep "US4"` passes |
| Phase 7 | US5 ✅ | `--grep "US5"` passes |
| Phase 8 | Full suite ✅ | all projects pass |

---

## Notes

- `[P]` tasks operate on different files or systems with no shared dependencies
- No custom PHP required — all work is Twig, CMS config, and Canvas
- Always run `npm run format && npm run build` after any Twig template change
- Always run `ddev drush config:export --yes` after CMS or Canvas configuration changes
- `tests/.auth/admin.json` is gitignored — regenerate with `npx playwright test --project=setup`
- `menu--main.html.twig` and `menu--social.html.twig` already exist — do not recreate them
- The only new Twig file is `menu--secondary.html.twig`
- Principle VII compliance: every user story phase ends with a Playwright gate that MUST pass
