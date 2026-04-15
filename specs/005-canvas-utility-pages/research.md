# Research: Canvas Utility Pages

**Branch**: `005-canvas-utility-pages` | **Date**: 2026-04-15

---

## Finding 1 — Canvas template file already scaffolded but empty

**Decision**: Populate the existing `config/sync/canvas.content_template.node.page.full.yml` in place.

**Rationale**: The file exists with a valid UUID, status, and dependency declarations but `component_tree: {}` and `exposed_slots: {}` are empty. No new config key needs to be introduced — only the `component_tree` and `dependencies.config` sections need to be written.

**Alternatives considered**: Creating a new file / renaming. Rejected — the file ID `node.page.full` is already the canonical full-view-mode template for the `page` bundle. Canvas routes page-type nodes to this template automatically.

---

## Finding 2 — All page content type fields are already defined

**Decision**: Use existing fields as-is. No `field.field.node.page.*` config files need to be created or modified.

**Rationale**: `config/sync` already contains: `field_content` (text_long — Canvas layout body), `field_description` (string_long — summary), `field_featured_image` (entity_reference — media), `field_tags` (entity_reference — taxonomy), `field_seo_title`, `field_seo_description`, `field_seo_image`, `field_seo_analysis`. The entity_view_display already makes `field_content` and `field_featured_image` visible; all others are hidden.

**Alternatives considered**: Adding new fields (e.g., subtitle, CTA link). Rejected — YAGNI; existing fields are sufficient for all utility page types in scope.

---

## Finding 3 — Component IDs: use `sdc.lunar_archive_initiative.*` not `sdc.haven_theme.*`

**Decision**: The Canvas template component tree MUST reference `sdc.lunar_archive_initiative.*` component IDs wherever available, following Principle II of the constitution.

**Rationale**: Both `canvas.component.sdc.haven_theme.*` and `canvas.component.sdc.lunar_archive_initiative.*` configs exist in `config/sync`. The existing blog and project templates use `haven_theme` IDs (created before the theme was locked down). The constitution is unambiguous: all rendered components must come from `lunar_archive_initiative`.

**Key version hashes** (from `config/sync`):
| Component ID | active_version |
|---|---|
| `block.system_breadcrumb_block` | `ad6359c331fc7c45` |
| `sdc.lunar_archive_initiative.section` | `0d56a17e9ebd59ca` |
| `sdc.lunar_archive_initiative.grid` | `0a5595fef10a7122` |
| `sdc.lunar_archive_initiative.group` | `7a3163ee5e2a1c66` |
| `sdc.lunar_archive_initiative.heading` | `3ad446225da16aea` |
| `sdc.lunar_archive_initiative.image` | `d77451010df91d0e` |
| `sdc.lunar_archive_initiative.text` | `75c8d6e04ca4b729` |
| `sdc.lunar_archive_initiative.button` | `0e9e84d691ccddc4` |

**Alternatives considered**: Using `haven_theme` IDs (consistent with existing templates). Rejected — constitution violation. The plan will note this as a known inconsistency with older templates that should not be propagated.

---

## Finding 4 — Error pages (404/403) are out of scope

**Decision**: No changes to `system.site.yml` are required by this feature. Error pages (404 and 403) will be implemented as Canvas Pages (a separate content type) in a future feature.

**Rationale**: The user clarified that 404 and 403 pages belong to the Canvas Pages content type, not the Utility Pages (`node.page`) content type that this feature addresses.

---

## Finding 5 — Template is a general-purpose flexible page template

**Decision**: The Canvas template is designed to serve any `page` node an editor might create — Legal, Cookie Preferences, Contact, team pages, campaign pages, etc. `field_featured_image` and `field_tags` are both included in the component tree — image via the `image` SDC, tags via the dedicated `tag-list` SDC (see Finding 9). Both are optional; the template renders gracefully when either is unpopulated. Error pages are handled by a separate Canvas Pages content type.

**Rationale**: Leaving image and tags out would force editors to request a developer every time they need a non-minimal page. Including them as optional slots (they render nothing when unpopulated) keeps the template DRY and editor-autonomous.

**Alternatives considered**: A minimal template (title + body only), with a separate richer template for other pages. Rejected — one template per content type is the correct Canvas pattern; editors can ignore optional fields they don't need.

---

## Finding 7 — Canvas component tree structure (key format)

**Decision**: Follow the same key format used by existing `blog.full` and `project.full` templates.

**Rationale**: Canvas encodes the component tree as:
- Integer keys (`0`, `1`, `2`, …) for root-level components.
- String keys of the form `"PARENT_INDEX:SLOT_NAME:CHILD_INDEX"` for nested children, e.g., `"0:main_slot:0"`, `"0:main_slot:0:main_slot:0"`.
- Each entry has: `uuid` (unique v4 UUID), `component_id`, `component_version` (active_version hash), `inputs` (JSON string of prop values).
- Nested entries also carry `parent_uuid` and `slot`.

UUIDs must be unique across the entire tree and must not clash with any existing template's UUIDs. They are generated fresh for this template.

---

## Finding 8 — Disclaimer badge is per-page, not hardcoded in the template (Principle IV)

**Decision**: The `canvas.content_template.node.page.full.yml` template does NOT include a hardcoded disclaimer badge. Legal pages requiring a badge (per constitution Principle IV) have it added per-page by the editor via Canvas.

**Rationale**: The template covers all utility page types (Contact, Legal, Cookie Preferences, etc.). A hardcoded badge would appear on non-legal pages where it is inappropriate. The `tag-list` component renders taxonomy tags (which are optional) — the disclaimer badge is a separate, manually-added element.

**Alternatives considered**: Including the badge in the template. Rejected — would appear on non-legal pages where it is out of place.

---

## Finding 9 — Multi-value tag rendering: custom `tag-list` SDC wrapping `badge`

**Decision**: A dedicated `tag-list` SDC component (`components/tag-list/`) was created to render `field_tags` as a row of badges. It is included in the Canvas template at `group_slot:3`. The component iterates the `tags` array prop and renders one `badge` include per term.

**Rationale**: Canvas uses the `type: array` / `cardinality: -1` declaration on the `tags` prop (set in `tag-list.component.yml`) to pass all tag term names as an array to the component. The component then iterates them in Twig and delegates styling to the existing `badge` SDC — no duplication of badge logic. A Views block fallback was explicitly rejected (adds config overhead and breaks the component-tree model). Extending the badge SDC itself was also rejected (badge is a single-item primitive; iteration belongs in a dedicated container).

**Component**: `sdc.lunar_archive_initiative.tag-list` | version hash `c6d91616de47fb54`  
**Position**: `group_slot:1` — immediately below the heading, before image and body text  
**Style**: `primary` | **Field expression**: `entity:node:page → field_tags → entity:taxonomy_term:tags → name → value`  
**Alternatives considered**: Extending badge SDC directly (rejected — badge is a single-item primitive), Views block (rejected — config overhead).

---

## Finding 10 — Playwright test split (spec vs admin)

**Decision**: Two test files — `tests/utility-pages.spec.ts` (anonymous visitor) and `tests/utility-pages.admin.spec.ts` (authenticated editor).

**Rationale**: Constitution Principle VII requires anonymous and authenticated tests to be in separate files. All non-admin projects (chromium, firefox, webkit, Mobile Chrome) must include `testIgnore: /.*\.admin\.spec\.ts/`. The admin project uses the saved session from `tests/.auth/admin.json`.

Coverage per file:
- `utility-pages.spec.ts`: anonymous visitor navigates to a published utility page — asserts header, footer, `h1`, mobile responsiveness (375px no overflow), WCAG 2.1 AA keyboard navigation (Tab focus, breadcrumb links focusable, header nav reachable).
- `utility-pages.admin.spec.ts`:
  - Verify the Canvas template is applied to a published `page` node (section wrapper, breadcrumbs in header slot, `h1` heading, text region present in DOM, site header and footer visible).
  - Verify the editor creation form is accessible (`/node/add/page` loads without redirect, title field editable, moderation state widget present, Published option available directly — Draft → Published in one step).
  - Note: full save/redirect flow cannot be automated via Playwright due to the Gin admin theme's body-scroll lock intercepting all click actions on the form. The form creation flow is verified manually.
