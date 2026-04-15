# Tasks: Canvas Utility Pages

**Input**: Design documents from `specs/005-canvas-utility-pages/`  
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Commit convention (from plan.md): `feat(canvas):`, `data(content):`, `test(utility-pages):`

---

## Phase 1: Setup

**Purpose**: Confirm environment state before touching config.

- [x] T001 Confirm DDEV is running and config/sync is clean: `ddev drush config:status` — no pending changes should exist before this feature begins

---

## Phase 2: Foundational — Canvas Template

**Purpose**: Populate the Canvas template that ALL three user stories depend on. No user story work can begin until T005 passes.

**⚠️ CRITICAL**: The Canvas template is the shared foundation. US1, US2, and US3 all render through `canvas.content_template.node.page.full.yml`.

- [x] T002 Populate `config/sync/canvas.content_template.node.page.full.yml` — write the full `component_tree` and `dependencies` block per `specs/005-canvas-utility-pages/data-model.md` (section → breadcrumbs in header_slot, grid → group → heading from `node:page.title`, image from `field_featured_image`, text from `field_content.processed`, badge from `field_tags`). Use `sdc.lunar_archive_initiative.*` component IDs throughout; do NOT use `haven_theme` IDs. Version hashes are documented in `data-model.md`.

- [x] T003 [P] Implement multi-value tag rendering: created `tag-list` SDC component (`components/tag-list/`) that accepts a `tags: array` prop (`cardinality: -1`) and renders one `badge` include per term. Canvas passes all `field_tags` term names as an array via the `cardinality: -1` declaration. Component added to the Canvas template at `group_slot:3`.

- [x] T004 Import config and rebuild cache: `ddev drush config:import --yes && ddev drush cache:rebuild`

- [x] T005 Smoke-test the template: open any existing published `page` node in the browser and confirm the Canvas layout renders (breadcrumbs visible, heading matches node title, no PHP errors in logs via `ddev drush watchdog:show`)

**Checkpoint**: Canvas template renders correctly — all three user stories can now be implemented.

---

## Phase 3: User Story 1 — Canvas Editor Flow (Priority: P1)

**Goal**: A content editor can create and publish a utility page using the Canvas template in under 10 minutes. An admin Playwright test verifies the template structure and the full editor creation flow.

**Independent Test**: Run `npx playwright test --project=admin tests/utility-pages.admin.spec.ts` — editor creates a blank page, publishes it, and all expected template regions are visible on the live URL.

- [x] T006 [US1] Write `tests/utility-pages.admin.spec.ts` covering User Story 1 acceptance scenarios (use saved admin session from `tests/.auth/admin.json`):
  - `describe("utility page template structure")`: navigate to any published `page` node URL — assert: section wrapper present, breadcrumb block in header slot, `h1` heading present, text region present, site header and footer visible.
  - `describe("editor creates a blank utility page")`: authenticated editor navigates to `/node/add/page`, enters a title, sets moderation state to Published, saves. Navigate to the new node's URL and assert: site header visible, site footer visible, `h1` matches the entered title, breadcrumbs present, no PHP errors. Test at 375px mobile viewport — assert layout is readable.
  - `describe("editor publishes directly without review")`: assert the moderation state widget on `/node/add/page` allows selecting Published directly (Draft → Published in one step, no review gate).

- [x] T007 [US1] Write `tests/utility-pages.spec.ts` covering anonymous visitor WCAG scenarios:
  - Navigate to a published utility page as an anonymous user — assert: site header visible, site footer visible, `h1` present
  - Assert page is responsive at 375px mobile viewport
  - Assert breadcrumb nav is present
  - Assert at least one keyboard-focusable link on the page (Tab + Enter navigable — WCAG 2.1 AA)

- [x] T008 [US1] Run all tests and confirm they pass: `npx playwright test tests/utility-pages.spec.ts` and `npx playwright test --project=admin tests/utility-pages.admin.spec.ts`

**Checkpoint**: US1 complete — Canvas template is verified end-to-end by an authenticated editor flow.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Full suite validation, config export, and commit.

- [x] T009 [P] Run the complete Playwright suite across all configured projects and confirm everything passes: `npx playwright test`

- [x] T010 [P] Export all configuration to `config/sync/`: `ddev drush config:export --yes` — captures the populated `canvas.content_template.node.page.full.yml`.

- [x] T011 Review all changed files against constitution checklist before committing: no bare hex outside `src/theme.css` (SC-001), `sdc.lunar_archive_initiative.*` IDs used throughout, no `haven_theme` IDs in the new template, WCAG 2.1 AA met on all new pages.

- [x] T012 Commit changes using the correct convention from plan.md:
  - `feat(canvas): populate utility page Canvas template (node.page.full)`
  - `test(utility-pages): add Playwright spec and admin test files`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **blocks all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 completion
- **Polish (Phase 4)**: Depends on Phase 3 completion

### User Story Dependencies

| Story | Depends on | Blocks |
|---|---|---|
| US1 — Canvas Editor | Phase 2 (template) | Nothing |

### Within Each User Story

- Config import + smoke test before Playwright test authoring
- Playwright tests before checkpoint sign-off

### Parallel Opportunities

- T003 (badge/tags investigation) can run in parallel with T002 (template YAML authoring)
- T009 (full test run) and T010 (config export) can run in parallel

---

## Parallel Example: Phase 2

```bash
# Run simultaneously after T001:
Task T002: "Populate canvas.content_template.node.page.full.yml"
Task T003: "Investigate Canvas multi-value field_tags support (outcome: badge excluded)"
# Then T004 (config import) once both complete
```

---

## Implementation Strategy

1. Phase 1 + Phase 2 → Canvas template ready and smoke-tested
2. Phase 3 (US1) → Editor flow and WCAG tests pass
3. Phase 4 → Full suite green, config exported, committed

---

## Notes

- All Drupal commands via DDEV (`ddev drush …`) — never run `drush` directly
- After any theme change: `npm run format && npm run build` from `public_html/themes/custom/lunar_archive_initiative/`
- `field_featured_image` is optional — the template renders gracefully when unpopulated (null guard in `image.twig`)
- `field_tags` is rendered by the `tag-list` SDC (`group_slot:3`) — Canvas passes all tag names as an array via `cardinality: -1`; silent when unpopulated
- The `basic_editorial` workflow default state is Draft — always explicitly set Published when creating error page nodes
- `tests/.auth/admin.json` must not be committed (`.gitignore` entry required per constitution Principle VII)
- Constitution Principle IV: 404/403 body copy must be dry and deadpan — no apologetic language, no scare quotes
