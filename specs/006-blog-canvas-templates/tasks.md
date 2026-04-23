# Tasks: Blog Canvas Templates

**Input**: Design documents from `/specs/006-blog-canvas-templates/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅

**Tests**: Included — Constitution Principle VII mandates Playwright tests; SC-006 requires them to pass before merge.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Confirm environment and read required documentation before touching theme files.

- [x]  T001 Read `public_html/themes/custom/lunar_archive_initiative/AGENTS.md` and `CUSTOMIZING.md` in full — required by Constitution Principle II before any theme change
- [x]  T002 Verify DDEV site is running (`ddev start` if needed) and confirm at least one published blog post exists at `/blog/[slug]` for testing

---

## Phase 2: Foundational — Extend `card` SDC

**Purpose**: Add `description` and `tags` props to the `card` component. This generates a new `active_version` hash needed for the card Canvas template in Phase 4.

**⚠️ CRITICAL**: Phase 4 (US2 card template) cannot be written until T005 yields the new `active_version` hash.

- [x]  T003 Add optional `description` (type: string) and `tags` (type: array, items: string) props to `public_html/themes/custom/lunar_archive_initiative/components/card/card.component.yml` — follow existing prop structure; add `examples` entries
- [x]  T004 Update `public_html/themes/custom/lunar_archive_initiative/components/card/card.twig` — render `{% if description %}<p class="text-sm text-muted-foreground line-clamp-3">{{ description }}</p>{% endif %}` between the heading and the image/date block; render `{% if tags is not empty %}{% include '@lunar_archive_initiative/components/tag-list/tag-list.twig' with { tags: tags, style: 'secondary' } only %}{% endif %}` below the image/date block; verify `with_context: false` on the include per AGENTS.md
- [x]  T005 From `public_html/themes/custom/lunar_archive_initiative/`, run `npm run format` then `npm run build`; then run `ddev drush cache:rebuild` — this registers the updated card component with Canvas
- [x]  T006 Read `config/sync/canvas.component.sdc.lunar_archive_initiative.card.yml` and record the new `active_version` hash — this value is required in T011

**Checkpoint**: Card SDC extended and registered. New `active_version` hash known. US1 and US2 implementation can now begin in parallel.

---

## Phase 3: User Story 1 — Full Blog Post Page (Priority: P1) 🎯 MVP

**Goal**: Visiting a published blog post URL renders the full article with hero-billboard, breadcrumbs, description, body content, and a static CTA.

**Independent Test**: `npx playwright test tests/blog.spec.ts --grep "full blog post"` — confirms all US1 acceptance scenarios pass without needing the card template.

### Implementation for User Story 1

- [x]  T007 [US1] Populate `config/sync/canvas.content_template.node.blog.full.yml` with the three-section component tree per `specs/006-blog-canvas-templates/data-model.md`:
  - **Section 0** (root index `0`): `sdc.lunar_archive_initiative.hero-billboard` — props: `height=large`, `flex_position=bottom-left`, `overlay_opacity=60%`, `object_position=center`, `overlap_navbar=true`; media prop bound to `entity:node:blog → field_featured_image → entity:media:image → field_media_image → {src,alt,width,height}`; hero_slot contains a group (key `0:hero_slot:0`) with tag-list (key `0:hero_slot:0:group_slot:0`, tags bound to `entity:node:blog → field_tags`, style: secondary) and heading (key `0:hero_slot:0:group_slot:1`, heading_text bound to `entity:node:blog → title`, level: 1, text_color: inverted)
  - **Section 1** (root index `1`): `sdc.lunar_archive_initiative.section` — props: 1 column, margin 48/48, restrict_width: true (70%); header_slot: `block.system_breadcrumb_block`; main_slot: group (column, gap: md) containing text for `field_description → value` (text_size: large, text_color: muted) and text for `field_content → processed` (text_size: normal)
  - **Section 2** (root index `2`): `sdc.lunar_archive_initiative.cta` — props: `heading_text="Interested in preserving your own data?"`, `level=2`, `text_align=center`, `background_color=secondary`; actions slot: `sdc.lunar_archive_initiative.button` with label "View Archive Plans →", style: primary, href: /shop#plans
  - Use component version hashes from `specs/006-blog-canvas-templates/research.md` Finding 7
  - Update `dependencies.config` to list all referenced canvas.component.sdc.* and field.field.node.blog.* entries
  - Generate fresh UUIDs for each component_tree entry (must not clash with other templates)
- [x]  T008 [US1] Import config and rebuild cache: `ddev drush config:import --yes && ddev drush cache:rebuild`
- [x]  T009 [P] [US1] Write `tests/blog.spec.ts` covering all US1 acceptance scenarios:
  - Full post (all fields): hero image present, `h1` with post title, description text visible, body content visible, tag badges visible, breadcrumbs present, static CTA section ("Interested in preserving") present
  - No featured image: page renders without broken layout (no `<img>` error, no empty broken container)
  - No tags: tag section absent (no `<ul aria-label="Tags">` in DOM)
  - SEO: page `<title>` and meta description tags match `field_seo_title`/`field_seo_description` for a post with SEO fields set
  - Mobile: at 375px viewport, no horizontal overflow
  - Uses `baseURL` from `playwright.config.ts`; no hardcoded URLs
- [x] T010 [US1] Run `npx playwright test tests/blog.spec.ts --grep "US1|full blog post"` (or full file if US2 tests not yet written) and confirm all US1 tests pass

**Checkpoint**: Full blog post page renders correctly. US1 independently verified.

---

## Phase 4: User Story 2 — Card Display Mode (Priority: P2)

**Goal**: Blog posts rendered in card display mode show featured image, title, description, tags, and link to the full post.

**Independent Test**: `npx playwright test tests/blog.spec.ts --grep "card"` — confirms card rendering scenarios independently from the full post tests.

### Implementation for User Story 2

- [x] T011 [US2] Populate `config/sync/canvas.content_template.node.blog.card.yml` with single root card component:
  - Root index `0`: `sdc.lunar_archive_initiative.card` — use the **new** `active_version` hash recorded in T006 (not the old `3f34327d3e8605fb`)
  - Props: `heading_text` bound to `entity:node:blog → title → value`; `level: 3`; `url` bound to `entity:node:blog → url → uri`; `media` bound to `entity:node:blog → field_featured_image → entity:media:image → field_media_image → {src,alt,width,height}`; `description` bound to `entity:node:blog → field_description → value`; `tags` bound to `entity:node:blog → field_tags → entity:taxonomy_term:tags → name → value`
  - Update `dependencies.config` to include `canvas.component.sdc.lunar_archive_initiative.card` (new version), `field.field.node.blog.*` for all bound fields, media dependencies
- [x] T012 [US2] Import config and rebuild cache: `ddev drush config:import --yes && ddev drush cache:rebuild`
- [x] T013 [P] [US2] Add US2 acceptance scenarios to `tests/blog.spec.ts`:
  - Card shows all four fields (featured image, title, description, tags) when blog posts are rendered in card display mode via a view block or listing page
  - Card title links to the correct full blog post URL
  - No featured image: card renders without broken image element
  - Long title/description: text truncates without overflowing card boundaries (`line-clamp-3` on description)
  - No tags: tag list absent from card DOM
- [x] T014 [US2] Run `npx playwright test tests/blog.spec.ts` and confirm all US1 + US2 tests pass

**Checkpoint**: Card display mode renders all required fields. Both US1 and US2 independently verified.

---

## Phase 5: User Story 3 — Canvas Editor Access (Priority: P3)

**Goal**: Editors can see and select both Canvas templates in Canvas XB, and slot overrides persist.

**Independent Test**: `npx playwright test --project=admin tests/blog.admin.spec.ts` — confirms admin/editor scenarios independently from anonymous tests.

### Implementation for User Story 3

- [x] T015 [P] [US3] Write `tests/blog.admin.spec.ts` using the saved admin session (`tests/.auth/admin.json`) covering all US3 acceptance scenarios:
  - Verify Canvas full template is applied: navigate to a published blog post as admin, confirm hero-billboard section, content section with breadcrumbs, and CTA section are present in the DOM
  - Verify Canvas card template is applied: navigate to a view or listing that renders blog posts in card mode, confirm card elements (heading, description, tags) are present in the DOM
  - Note: full Canvas XB save flow cannot be automated (Gin admin body-scroll lock); test form access only — `expect(response?.status()).toBe(200)` for `/node/{nid}/edit` load, not the save round-trip
  - Use `browser.newContext({ storageState: { cookies: [], origins: [] } })` for any anonymous sub-checks within the admin project
- [x] T016 [US3] Run `npx playwright test --project=admin tests/blog.admin.spec.ts` and confirm all US3 admin tests pass

**Checkpoint**: All three user stories verified. Full test suite for this feature passing.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Config export, full suite validation, and accessibility spot-check.

- [x] T017 Export all modified config: `ddev drush config:export --yes` — commit the updated YAML files for both Canvas templates and the updated card SDC canvas component registration
- [x] T018 [P] Run full Playwright suite `npx playwright test` across all projects (chromium, firefox, webkit, Mobile Chrome) and confirm zero failures — no regressions in navigation, header, footer, design system, or utility page tests
- [x] T019 [P] Accessibility spot-check on a published blog post: confirm `h1` present, featured image has non-empty `alt` text, tag badges are inside `<ul aria-label="Tags">`, breadcrumb links are keyboard-focusable, CTA button has visible focus ring at 400% zoom

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS Phase 4 (card template requires new hash from T006); does NOT block Phase 3
- **US1 (Phase 3)**: Depends on Phase 1 only — can start in parallel with Phase 2 after T001/T002
- **US2 (Phase 4)**: Depends on Phase 2 completion (needs new card `active_version` from T006)
- **US3 (Phase 5)**: Depends on Phase 3 + Phase 4 (both templates must be live to test Canvas editor)
- **Polish (Phase 6)**: Depends on all story phases complete

### User Story Dependencies

- **US1 (P1)**: Independent after Phase 1 — no story dependencies
- **US2 (P2)**: Depends on Phase 2 (card SDC extension) — independent of US1 logic
- **US3 (P3)**: Depends on US1 + US2 both complete — tests both templates

### Within Each User Story

- Component YAML → config import → cache rebuild → tests
- Write tests before running them (not necessarily before implementation — SC-006 requires passing tests, not TDD)
- Commit after T005 (card SDC build) and after each config import round

### Parallel Opportunities

- T003 (card.component.yml) and preparation of T007 hero-billboard component tree research can be done in parallel
- T009 (write blog.spec.ts US1 tests) can be done in parallel with T007 (populate full template YAML)
- T013 (write blog.spec.ts US2 tests) can be done in parallel with T011 (populate card template YAML)
- T015 (write blog.admin.spec.ts) can be done in parallel with T017 (config export) once both templates are live
- T018 and T019 can run in parallel after T017

---

## Parallel Example: Phase 2 → Phase 3

```bash
# After T001/T002 complete, run these in parallel:
Task A: T003+T004+T005+T006  # Extend card SDC → get new hash
Task B: T007                  # Write blog.full canvas template YAML

# After T006 (hash known) and T007 (full template ready):
Task: T008  # Import both configs in one pass
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 3: US1 full blog post template (T007–T010) — Phase 2 not required for US1
3. **STOP and VALIDATE**: `npx playwright test tests/blog.spec.ts`
4. Demo full blog post rendering

### Incremental Delivery

1. Phase 1 → Phase 3 (US1): Full post page live and tested
2. Phase 2 → Phase 4 (US2): Card display live and tested
3. Phase 5 (US3): Canvas admin verified
4. Phase 6: Export, full suite, polish

---

## Notes

- [P] tasks = different files or no blocking dependency — safe to run in parallel
- `active_version` from T006 MUST be used in T011 — writing T011 before T006 completes will produce an invalid Canvas template
- `tests/.auth/admin.json` MUST NOT be committed (`.gitignore` entry required — verify before T017)
- Drupal CMS 2.0 returns HTTP 403 (not redirect) for anonymous access to protected pages — admin tests asserting access MUST use `expect(response?.status()).toBe(403)` not `toHaveURL(/user\/login/)`
- After T005 (`npm run build`), the `build/main.min.css` file changes — include in the commit alongside YAML and component changes
- The static CTA copy in T007 Section 2 uses hardcoded text per `LUNAR_ARCHIVE_INITIATIVE.md` design spec — this is not a Principle I violation (design-specified static content, not node content)
