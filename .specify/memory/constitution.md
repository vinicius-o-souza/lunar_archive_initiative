<!--
SYNC IMPACT REPORT
==================
Version change: 1.7.0 → 1.7.1
Reason: Shop catalog composition and product image field naming correction
  (PATCH — clarifies Commerce build constraints; no principle added or removed).

Changes in this amendment:
  - Principle VIII: Clarified that the shop catalog is a Canvas-placeable Views block,
    not a standalone Views page route.
  - Principle VIII: Clarified that default Commerce products use the singular
    `field_image` machine name with cardinality 1.
  - AGENTS.md / CLAUDE.md / LUNAR_ARCHIVE_INITIATIVE.md: Updated Commerce memory and
    page model notes to match `shop_catalog:block_1` and `field_image`.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ .specify/templates/plan-template.md — no change required
  ✅ .specify/templates/spec-template.md — no change required
  ✅ .specify/templates/tasks-template.md — no change required
  ✅ AGENTS.md — updated
  ✅ CLAUDE.md — updated
  ✅ LUNAR_ARCHIVE_INITIATIVE.md — updated
Follow-up TODOs: None.

--- Prior amendment (1.6.0 → 1.7.0) summary ---
Commerce/donation architecture and PHP quality gates from 008-shop-products-donations
(MINOR).

-->
<!--
SYNC IMPACT REPORT
==================
Version change: 1.6.0 → 1.7.0
Reason: Commerce/donation architecture and PHP quality gates from
  008-shop-products-donations (MINOR — new Commerce principle added and workflow
  gates expanded; no principles removed or weakened).

Changes in this amendment:
  - Added Principle VIII: Commerce and Donation Separation.
  - Principle III: Added exact DDEV commands for PHPStan and PHPCS and clarified
    that PHPStan deprecations/warnings must be resolved, not ignored.
  - Development Workflow: Added setup-script idempotency, config export/status,
    static analysis, and Playwright gates for custom module/Commerce work.
  - Stack Constraints: Added Drupal Commerce and Payment Example demo-only scope.
  - AGENTS.md / CLAUDE.md: Added PHP quality commands and standalone donation
    architecture notes.
  - LUNAR_ARCHIVE_INITIATIVE.md: Added Commerce/donation stack rules and explicit
    implementation quality commands.
  - DRUPAL_CODING_STANDARDS.md: Added PHPStan array-shape/plugin-factory notes
    and DDEV-based post-change commands.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ .specify/templates/plan-template.md — updated Constitution Check gates
  ✅ .specify/templates/spec-template.md — no change required
  ✅ .specify/templates/tasks-template.md — updated mandatory test/static-analysis tasks
  ✅ AGENTS.md — updated
  ✅ CLAUDE.md — updated
  ✅ LUNAR_ARCHIVE_INITIATIVE.md — updated
  ✅ DRUPAL_CODING_STANDARDS.md — updated
Follow-up TODOs: None.

--- Prior amendment (1.5.0 → 1.6.0) summary ---
Design system discipline from 004-design-system (MINOR).

-->
<!--
SYNC IMPACT REPORT
==================
Version change: 1.5.0 → 1.6.0
Reason: Design system discipline from 004-design-system (MINOR — new rules added to
  Principle II, Stack Constraints updated, no principles removed or redefined).

Changes in this amendment:
  - Principle II: Clarified that Haven is a Composer dependency only, not configured
    directly. Removed "Haven's existing component library MUST be evaluated" — evaluation
    is now within lunar_archive_initiative's own component library.
  - Principle II: Added SC-001 rule — no bare hex or rgba() outside src/theme.css;
    use var(--token) and color-mix() everywhere else. Grep-verifiable.
  - Principle II: Added Component JavaScript ownership rule — JS lives in component
    directory, declared via libraryOverrides, ES module, prefers-reduced-motion required.
  - Stack Constraints: Removed "Base theme: Haven / Child theme: lunar_archive_initiative"
    rows; replaced with single "Active theme" row clarifying Haven is dep only.
  - Stack Constraints: Updated font rows — removed Playfair Display, removed Google Fonts
    CDN references, added "locally hosted TTF" for both heading and body fonts.
  - theme AGENTS.md: Added "Design Tokens (SC-001)" section with SC-001 rule, color-mix()
    pattern, and Tailwind arbitrary-value guidance. Added "Component JavaScript" section
    with libraryOverrides rule, module-level shared state pattern, and prefers-reduced-motion
    mandate. Updated Summary list with rules 15, 16, 17.
  - theme CUSTOMIZING.md: Added "Design Tokens" section explaining two-layer architecture,
    token addition workflow, and color-mix() vs rgba() guidance. Expanded "Component
    JavaScript" with libraryOverrides registration and cross-instance coordination pattern.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ web/themes/custom/lunar_archive_initiative/AGENTS.md — updated
  ✅ web/themes/custom/lunar_archive_initiative/CUSTOMIZING.md — updated
  ✅ LUNAR_ARCHIVE_INITIATIVE.md — updated (Parts II and III, earlier in this session)
  ✅ CLAUDE.md — updated (earlier in this session)
  ✅ .specify/templates/plan-template.md — no change required
  ✅ .specify/templates/spec-template.md — no change required
  ✅ .specify/templates/tasks-template.md — no change required
Follow-up TODOs: None.

--- Prior amendment (1.4.0 → 1.5.0) summary ---
Drupal CMS 2.0 and Playwright lessons from 001-website-navigations (MINOR).

-->
<!--
SYNC IMPACT REPORT
==================
Version change: 1.4.0 → 1.5.0
Reason: Drupal CMS 2.0 and Playwright lessons from 001-website-navigations (MINOR —
  new guidance added to two existing sections, no principles removed or redefined).

Changes in this amendment:
  - Development Workflow step 3: added WARNING about config:import overwriting
    in-memory drush changes that have not been exported yet. Prevents a recurring
    mistake where menu/config changes are silently reset by a subsequent import.
  - Principle VII: added three Playwright/Drupal CMS 2.0 specifics:
    (a) non-admin projects must use testIgnore for *.admin.spec.ts;
    (b) anonymous context inside admin project requires storageState with empty
        cookies/origins, not undefined;
    (c) Drupal CMS 2.0 returns 403 (not a login redirect) for anonymous users on
        protected pages — permission boundary tests must check response status.
  - theme AGENTS.md: added "Menu Templates and ui_icons_menu" section documenting
    icon_only display mode behavior (item.title = SVG, use item.original_link.title
    for aria-label) and updated the Summary list with rule 14.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ web/themes/custom/lunar_archive_initiative/AGENTS.md — updated
  ✅ .specify/templates/plan-template.md — no change required
  ✅ .specify/templates/spec-template.md — no change required
  ✅ .specify/templates/tasks-template.md — no change required
Follow-up TODOs: None.

--- Prior amendment (1.3.0 → 1.4.0) summary ---
Playwright testing mandate added (MINOR — Principle VII added).

--- Prior amendment (1.2.1 → 1.3.0) summary ---
Navigation architecture defined (MINOR). Four Default Theme menus documented.

-->
<!--
SYNC IMPACT REPORT (superseded)
==================
Version change: 1.3.0 → 1.4.0
Reason: Playwright testing mandate added (MINOR — new principle added).
  Principle VII: Test Coverage (NON-NEGOTIABLE) requires every feature spec to have
  a corresponding Playwright test file covering all user story acceptance scenarios.
  Development Workflow step 13 added: tests must pass before merging any feature branch.
  Stack Constraints row added: Playwright already listed, no change needed there.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ .specify/templates/plan-template.md — no change required.
  ✅ .specify/templates/spec-template.md — no change required.
  ✅ .specify/templates/tasks-template.md — no change required.
  ✅ .specify/templates/agent-file-template.md — no change required.
Follow-up TODOs: None.

--- Prior amendment (1.2.1 → 1.3.0) summary ---
Navigation architecture defined (MINOR). Four Default Theme menus documented with
machine names, placements, layouts, and updated descriptions.

--- Prior amendment (1.2.0 → 1.2.1) summary ---
Sync Impact Report correction (PATCH — no governance change).

--- Prior amendment (1.1.0 → 1.2.0) summary ---
Modified principles: II (design system lock), IV (disclaimer placement).
Added: Principle VI (Accessibility), Reference Documents, Workflow steps 11–12,
Stack Constraints rows (fonts, Webform).
-->
Reason: Navigation architecture defined (MINOR — new build-level guidance added).
  Default Theme navigation structure is now specified: four menus (Main navigation,
  Secondary navigation, Social, Footer) with machine names, placements, layouts, and
  updated descriptions. LUNAR_ARCHIVE_INITIATIVE.md Part VI (Global Navbar/Footer) and
  Part VII Section 7.2 updated accordingly.

Changes in this amendment:
  - Stack Constraints: no change.
  - LUNAR_ARCHIVE_INITIATIVE.md Part VI — Global Navbar updated: machine name `main`
    added; layout documented as flat horizontal bar, no dropdowns, hamburger mobile.
  - LUNAR_ARCHIVE_INITIATIVE.md Part VI — Global Footer updated: replaced three custom
    "Footer — Explore/Organization/Legal" menus with Drupal CMS 2.0 native menus:
    Secondary navigation (`secondary`) as multi-column block, Social (`social`) as
    icon-only links, Footer (`footer`) as bottom utility bar.
  - LUNAR_ARCHIVE_INITIATIVE.md Section 7.2 — Menus table replaced with authoritative
    four-menu Default Theme table (machine names, placements, layouts, items) plus
    Secondary navigation column breakdown and updated description requirements.

Templates requiring updates:
  ✅ .specify/memory/constitution.md — updated (this file)
  ✅ LUNAR_ARCHIVE_INITIATIVE.md — updated (Part VI and Section 7.2)
  ✅ .specify/templates/plan-template.md — no change required.
  ✅ .specify/templates/spec-template.md — no change required.
  ✅ .specify/templates/tasks-template.md — no change required.
  ✅ .specify/templates/agent-file-template.md — no change required.
Follow-up TODOs: None.

--- Prior amendment (1.2.0 → 1.2.1) summary ---
Sync Impact Report correction (PATCH — no governance change).

--- Prior amendment (1.1.0 → 1.2.0) summary ---
Modified principles: II (design system lock), IV (disclaimer placement).
Added: Principle VI (Accessibility), Reference Documents, Workflow steps 11–12,
Stack Constraints rows (fonts, Webform).
-->

# Lunar Archive Initiative Constitution

## Reference Documents

The following documents govern all build decisions for this project. They MUST be
consulted in the order listed before starting any implementation task:

1. **This constitution** — governance rules and non-negotiable principles.
2. **`LUNAR_ARCHIVE_INITIATIVE.md`** (project root) — the single source of truth for
   all build decisions: Canvas page assembly, content type configuration, component
   specifications, design system values, interactivity contracts, accessibility baseline,
   and SDD workflow. Every component, node, and View MUST be traceable to a rule there.
3. **`AGENTS.md`** (project root) — Drupal agent operational rules.
4. **`DRUPAL_CODING_STANDARDS.md`** (project root) — PHP coding standards.
5. **`web/themes/custom/lunar_archive_initiative/AGENTS.md`** — Twig and CVA
   coding rules for theme work.
6. **`web/themes/custom/lunar_archive_initiative/CUSTOMIZING.md`** — CSS,
   component, and JavaScript customization guidance for theme work.

In any conflict between these documents, this constitution takes precedence for
governance rules; `LUNAR_ARCHIVE_INITIATIVE.md` takes precedence for build decisions
(design tokens, page structure, component props, copy requirements).

## Core Principles

### I. Content-First Architecture

All site content — products, blog posts, testimonials, pricing tiers, team members — MUST
exist as Drupal content types managed through the CMS. No content may be hardcoded in
templates, PHP, or configuration files. Views and Canvas Experience Builder sections MUST
be used for all content rendering and page assembly. Custom PHP logic MUST NOT replicate
what Drupal's content model, Views, or Canvas already provide.

**Exception**: Leadership profiles, archive plans, open roles, and coordinate data are
intentionally hardcoded into their respective SDC instances in Canvas. This is specified
in `LUNAR_ARCHIVE_INITIATIVE.md` Part IV and is not a violation of this principle.

**Rationale**: The project is a portfolio demonstration of Drupal CMS 2.0 capabilities.
Bypassing the content model undermines the project's core purpose.

### II. Theme Discipline

All visual customization MUST live in the `lunar_archive_initiative` theme under
`web/themes/custom/`. Drupal core, contributed modules, and the Haven base theme
MUST NOT be edited in place. TailwindCSS MUST be compiled within the theme; inline
styles are prohibited. New UI components MUST be implemented as Single Directory Components
(SDCs) inside the theme's `components/` directory. Phosphor Icons is the only
permitted icon library — no other icon sets may be introduced.

**Haven is a Composer dependency only.** Haven provides the base SDC scaffold but is
NOT configured or used directly. Every component, template, CSS, and JS rendered on the
site comes exclusively from `lunar_archive_initiative`. Never configure Haven theme
settings. Before creating a new SDC, evaluate `lunar_archive_initiative`'s own component
library first — new SDCs require explicit justification in the implementation plan.

**Design system lock**: All design token values — colors, typography scale, spacing,
border radius, shadows, animation durations, and motion behavior — MUST follow the locked
specifications in `LUNAR_ARCHIVE_INITIATIVE.md` Part III. No design value may deviate
from those specifications. Changes to the design system require an amendment to
`LUNAR_ARCHIVE_INITIATIVE.md` Part III and a corresponding update to this constitution.

**SC-001 — No bare hex outside `src/theme.css`**: All color values in component Twig,
component CSS (`.tailwind.css`), Twig template overrides, and `src/main.css` utility
definitions MUST reference a CSS custom property (`var(--token-name)`). Raw hex values,
`rgba()` with hardcoded channels, and color literals are forbidden outside `src/theme.css`.
For semi-transparent token colors, use `color-mix(in srgb, var(--token) X%, transparent)`.
This rule is grep-verifiable: zero matches for `#[0-9A-Fa-f]{3,6}` or `rgba\(` outside
`src/theme.css` and `src/fonts.css`.

**Component JavaScript ownership**: Behavior JS for a component MUST live in the
component's own directory and be declared via `libraryOverrides` in `.component.yml`.
Do NOT add component-specific JS to `lunar_archive_initiative.libraries.yml` global
entries. All component JS files MUST use `type: module` (ES module). Any JS that drives
animation MUST respect `prefers-reduced-motion` at module load time.

**Theme reference documents (MUST be consulted before any theme change)**:

Before making any modification to the theme — including Twig templates, SDCs,
CSS, JavaScript, or component schemas — the following documents MUST be read in full:

- `web/themes/custom/lunar_archive_initiative/AGENTS.md` — mandatory Twig, CVA,
  SC-001, and component JS rules.
- `web/themes/custom/lunar_archive_initiative/CUSTOMIZING.md` — CSS build, token
  architecture, Prettier, and `ComponentInstance` / `ComponentType` pattern.

Any theme change that violates a rule in either document is a Principle II violation.

**Rationale**: Proper theme architecture isolates customizations, survives base-theme
updates, and is itself a portfolio signal. SC-001 ensures the design system remains the
single source of truth — if a brand color changes, only `src/theme.css` needs editing.
Component-owned JS keeps behavior co-located with its markup, making the codebase
navigable and testable.

### III. Drupal Coding Standards (NON-NEGOTIABLE)

All custom PHP code MUST comply with the rules in `DRUPAL_CODING_STANDARDS.md`. The
non-negotiable requirements are:

- Every PHP file MUST open with `<?php`, a blank line, then `declare(strict_types=1);`.
- All dependencies MUST be constructor-injected. `\Drupal::` static calls are forbidden
  inside class bodies; they are permitted only in `.module` files and procedural contexts.
- Hooks MUST be implemented as OOP classes in `src/Hook/` using the `#[Hook]` attribute.
  New hook implementations MUST NOT be added to `.module` files.
- PHPStan MUST pass at the configured level with no suppressed errors before any commit
  touching custom PHP. PHPCS MUST pass against the `Drupal,DrupalPractice` standard.
  The required commands are:
  `ddev exec vendor/bin/phpstan analyse` and
  `ddev exec vendor/bin/phpcs --standard=Drupal,DrupalPractice web/modules/custom`.
  Deprecation output from either tool MUST be resolved before the check is considered
  clean.
- Entity queries MUST always call `->accessCheck(TRUE)` or `->accessCheck(FALSE)` explicitly.
- SQL string concatenation is prohibited. All database access MUST use the entity query API
  or parameterized `database` service queries.
- Every concrete service MUST implement a corresponding interface.
- Plugin factory arrays and render arrays MUST include PHPStan value types
  (`array<string, mixed>` or tighter shapes). Commerce prices returned from purchasable
  entities MUST be null-guarded before use.

**Rationale**: Code quality is a primary portfolio signal. Violations directly undermine
the project's stated purpose.

### IV. Tone Integrity

All copy — page headings, body text, product descriptions, blog posts, metadata, component
labels — MUST maintain the project's dry, deadpan voice. The site presents itself as a
completely legitimate organization pursuing a serious mission. Irony, winking commentary,
self-aware humor, hedging language, and scare quotes are prohibited.

**Fictional disclaimer — mandatory content**: The footer disclaimer
("THIS IS A FICTITIOUS PROJECT FOR PORTFOLIO PURPOSES.") MUST appear on every page.
Additionally, fictional disclaimers MUST appear — using matter-of-fact, never apologetic
tone — in all of the following locations:

- Home page hero section
- Archive pricing section
- Contact form microcopy
- Vault page V.1 hero (`hero-vault` disclaimer prop)
- Vault page V.7 CTA text
- All 5 legal pages (bottom badge)
- Careers application form microcopy
- Every product detail page, below the "Add to Vault" button

**Rationale**: The comedic effect derives from contrast between serious delivery and an
absurd premise. Any break in character collapses that effect. Disclaimer placement ensures
legal/ethical clarity without sacrificing the deadpan framing.

### V. Simplicity

No frontend JavaScript frameworks (React, Vue, Alpine, Svelte, or equivalents) may be
introduced. No real external API calls may be made — all data is CMS-managed. No
JavaScript that depends on external CDNs not bundled in the theme. Custom Drupal modules
MUST be justified by a demonstrable gap in contributed functionality, not by preference
for custom code. Complexity MUST be documented and justified in the plan's Complexity
Tracking table before it is introduced. YAGNI applies.

**Rationale**: The project scope is a portfolio demonstration, not a production system.
Unnecessary complexity obscures the work it is meant to showcase.

### VII. Test Coverage (NON-NEGOTIABLE)

Every feature spec MUST have a corresponding Playwright test file in `tests/` that covers
all user story acceptance scenarios defined in the spec. No feature branch may be merged
without passing Playwright tests.

**Requirements**:

- Every user story in a spec MUST map to at least one Playwright `test.describe` block.
- Every acceptance scenario in a user story MUST map to at least one `test()` assertion.
- Anonymous visitor behavior and authenticated (admin) behavior MUST be tested separately:
  - Anonymous tests go in `tests/<feature-name>.spec.ts`.
  - Admin/authenticated tests go in `tests/<feature-name>.admin.spec.ts`, using the saved
    session from `tests/.auth/admin.json` (generated by `tests/auth.setup.ts`).
- Accessibility assertions from Principle VI MUST be covered by at least one test per
  component (focus visibility, ARIA labels, keyboard navigation).
- Tests MUST use `baseURL` from `playwright.config.ts` — no hardcoded URLs.
- `tests/.auth/admin.json` MUST NOT be committed to version control (`.gitignore` entry
  required).
- `npx playwright test` MUST pass across all configured projects before merging.
- Non-admin Playwright projects (chromium, firefox, webkit, Mobile Chrome) MUST include
  `testIgnore: /.*\.admin\.spec\.ts/` to prevent admin test files from running without
  an authenticated session.
- To test anonymous behavior inside an admin Playwright project, use
  `browser.newContext({ storageState: { cookies: [], origins: [] } })` — passing
  `storageState: undefined` does NOT clear the project-level session.
- Drupal CMS 2.0 returns HTTP `403` for anonymous users accessing protected pages; it
  does NOT redirect to `/user/login`. Permission boundary tests MUST assert
  `expect(response?.status()).toBe(403)`, not `toHaveURL(/user\/login/)`.

**Rationale**: A portfolio project without automated tests is a weaker signal than one
with full E2E coverage. Playwright tests are the executable proof that every acceptance
scenario in a spec actually works. They also guard against regressions across features.

### VI. Accessibility (NON-NEGOTIABLE)

All components and Canvas assemblies MUST meet the following baseline. No exceptions.

- All interactive elements MUST be keyboard-accessible (Tab + Enter/Space).
- Visible focus rings MUST be present on all inputs, buttons, and accordion triggers.
- Icon-only buttons MUST have ARIA labels.
- WCAG AA color contrast minimum MUST be met on all text. Verify `#64748B` on `#EEF2F7`.
- Webform fields MUST have associated `<label>` elements with matching `for`/`id`
  attributes.
- All `image` components MUST have meaningful `alt` text; decorative images MUST use
  `alt=""`.
- Haven `accordion`: `aria-expanded` MUST be present on the trigger button.
- Drupal Webform confirmation messages MUST use `role="status"` for screen reader
  announcement.
- Mobile touch targets MUST be minimum `44px` height on all interactive elements.

**Rationale**: Accessibility is a baseline quality gate, not an enhancement. A portfolio
project that fails WCAG AA undermines the professional signal the site is meant to deliver.

### VIII. Commerce and Donation Separation (NON-NEGOTIABLE)

Shop products and donations MUST use distinct Commerce pipelines when their user intent
differs. Purchases use the shop catalog, cart, default order item type, default order type,
and default checkout flow. One-time donations use the dedicated `/donate` page, donation
variation type, donation order item type, donation order type, and donation checkout flow.
Donations MUST NOT be presented as ordinary catalog products or combined with shop cart
items in one transaction.

The shop catalog MUST be exposed as a Canvas-placeable Views block
(`shop_catalog:block_1`) so `/shop` can be assembled as an editor-managed Canvas page.
It MUST NOT own the `/shop` route through a standalone Views page display. Default shop
products MUST use the singular `field_image` field with cardinality `1`; multi-image
product galleries require a new feature specification.

Donation tier UI MUST submit server-generated CSRF-protected forms. CSRF tokens MUST be
created by executable code, never authored in Canvas content. Custom donation amounts MUST
be validated server-side within the configured bounds before creating an order item.

Commerce configuration MUST live in `config/sync/`. Drupal content entities that are not
exportable as config, such as Canvas pages and demo products, MUST be created or updated
by idempotent setup scripts. Those scripts MUST be safe to rerun and MUST preserve the
separation between shop products and donations.

Payment Example is the only permitted payment gateway for this portfolio build. Any real
payment gateway or tax-deductible receipt language requires a new specification and a
constitutional amendment.

**Rationale**: Commerce is central to the shop feature, but donation intent is different
from product purchase intent. Separate order pipelines keep checkout simple, prevent cart
mixing, and make the demo architecture explicit.

## Stack Constraints

The following technology choices are locked for the life of this project. They MUST NOT be
changed without a constitutional amendment (MINOR version bump or higher):

| Layer | Technology |
|---|---|
| CMS | Drupal CMS 2.0 |
| Page builder | Canvas Experience Builder |
| Active theme | `lunar_archive_initiative` (Haven is a Composer dep only — not configured directly) |
| CSS framework | TailwindCSS v4 (compiled in theme) |
| Icon library | Phosphor Icons (exclusively) |
| Heading fonts | Cormorant Garamond (locally hosted TTF — no CDN) |
| Body fonts | Inter or DM Sans (locally hosted TTF — no CDN) |
| Forms | Drupal Webform module (`contact_form`, `careers_application`) |
| Commerce | Drupal Commerce with Payment Example only (demo payments) |
| Local environment | DDEV |
| PHP static analysis | PHPStan |
| PHP code style | PHPCS (`Drupal,DrupalPractice` standard) |
| E2E testing | Playwright |
| Dependency management | Composer |
| Frontend frameworks | None permitted |
| External CDN dependencies | None permitted |
| External API integrations | None permitted |

Contributed modules and libraries may be added via Composer. New SDCs may be added within
the child theme. Custom Drupal modules may be added under `web/modules/custom/`.

## Development Workflow

The following process rules MUST be followed on every change:

1. All development MUST use the DDEV local environment (`ddev start`, `ddev restart`,
   `ddev drush`, etc.). Never run `php`, `composer`, or `drush` directly outside DDEV.
2. PHP dependencies MUST be managed via `ddev composer require` — never bare `composer`.
3. Configuration changes MUST be exported with `ddev drush config:export --yes` before
   committing. Configuration MUST be imported after pulling changes with
   `ddev drush config:import --yes`.
   **WARNING**: `config:import` reimports ALL YAML files from disk and silently overwrites
   any drush-made changes that have not yet been exported. Always run `config:export`
   immediately after any drush config change (e.g., updating menu descriptions, setting
   theme variables) — never defer the export until after a subsequent `config:import`.
4. Caches MUST be cleared after any code or configuration change:
   `ddev drush cache:rebuild`.
5. PHPStan and PHPCS MUST pass before any commit that touches custom PHP code.
   Required commands:
   - `ddev exec vendor/bin/phpstan analyse`
   - `ddev exec vendor/bin/phpcs --standard=Drupal,DrupalPractice web/modules/custom`
6. The following files and directories MUST NOT be committed: `.env`, `settings.local.php`,
   `.ddev/config.local.yaml`, `vendor/`, and uploaded files under `web/sites/*/files`.
7. Drupal core and contributed projects MUST NOT be edited in place.
8. Custom code belongs exclusively in `web/modules/custom/` and
   `web/themes/custom/`.
9. Before any change to the child theme, read
   `web/themes/custom/lunar_archive_initiative/AGENTS.md` and
   `web/themes/custom/lunar_archive_initiative/CUSTOMIZING.md` in full.
10. After any change to the child theme, run `npm run format` then `npm run build` from
    the theme directory (`web/themes/custom/lunar_archive_initiative/`).
11. **Commit convention**: All commits MUST follow the format in
    `LUNAR_ARCHIVE_INITIATIVE.md` Part IX:
    ```
    feat(component):    build vault-tracker SDC
    feat(content-type): add lai_product content type
    feat(view):         add lai_shop view
    feat(canvas):       assemble Vault page V.1–V.7
    fix(card-stat):     correct serif accent color on value
    style(child-theme): add .lai-left-rule and .lai-overlap-below
    data(content):      create 6 shop products in Drupal admin
    ```
12. For all design token decisions (colors, typography, spacing, motion), consult
    `LUNAR_ARCHIVE_INITIATIVE.md` Part III — it is authoritative and locked.
13. **Playwright tests MUST pass before merging any feature branch** (Principle VII):
    - Run `npx playwright test --project=setup` once to authenticate.
    - Run `npx playwright test tests/<feature>.spec.ts` for anonymous tests.
    - Run `npx playwright test --project=admin tests/<feature>.admin.spec.ts` for admin tests.
    - All projects (chromium, firefox, webkit, Mobile Chrome) must pass.
14. For Commerce/content setup scripts, run an idempotency check after implementation:
    execute the script twice, rebuild caches, export config, and verify no unintended
    config drift remains.

## Governance

This constitution supersedes all other guidance for the Lunar Archive Initiative project.
In any conflict between this document and another file, this constitution takes precedence
for governance rules; `LUNAR_ARCHIVE_INITIATIVE.md` takes precedence for build-level
decisions (design tokens, page structure, component props, copy requirements).

**Amendment procedure**:

1. Document the rationale for the change.
2. Apply a semantic version bump:
   - MAJOR — principle removed, redefined, or made incompatible with prior behavior.
   - MINOR — new principle or section added, or existing guidance materially expanded.
   - PATCH — clarifications, wording, or typo fixes with no semantic change.
3. Update `LAST_AMENDED_DATE` to the date of amendment (ISO 8601: YYYY-MM-DD).
4. Prepend an updated Sync Impact Report HTML comment to this file.
5. Review all dependent templates and update any references that are no longer accurate.
6. If `LUNAR_ARCHIVE_INITIATIVE.md` is also amended (e.g., design system change), both
   documents MUST be updated in the same commit.

**Compliance**:

- All implementation plans MUST include a Constitution Check gate before Phase 0 research
  and re-checked after Phase 1 design.
- Any deviation from a principle MUST be justified in the plan's Complexity Tracking table.
- All code reviews MUST verify compliance with Principles III, II, VI, and VII before approval.
- Agent guidance files (e.g., `AGENTS.md`) MUST remain consistent with this constitution.

**Version**: 1.7.1 | **Ratified**: 2026-04-07 | **Last Amended**: 2026-04-28
