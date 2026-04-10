# Implementation Plan: Create Website Navigations

**Branch**: `001-website-navigations` | **Date**: 2026-04-10 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-website-navigations/spec.md`

## Summary

Implement four Default Theme menus (Main Navigation, Secondary Navigation, Social, Footer) and verify the Admin Theme (Gin) navigation. The work is primarily Drupal configuration and Twig template authoring inside the existing `lunar_archive_initiative` child theme. Two menu Twig templates already exist (`menu--main.html.twig`, `menu--social.html.twig`); one new template must be created (`menu--secondary.html.twig`). Block placements must be configured via Canvas and exported. All ten Drupal CMS 2.0 menu descriptions must be updated to user-friendly copy.

## Technical Context

**Language/Version**: PHP 8.x (Drupal 11), Twig 3, JavaScript (ES modules)
**Primary Dependencies**: Drupal CMS 2.0, Haven base theme, Canvas Experience Builder, TailwindCSS (compiled in child theme), CVA (class-variance-authority via `cva` module)
**Storage**: Drupal configuration API (YAML config sync)
**Testing**: Manual browser testing (Playwright e2e suite present in repo)
**Target Platform**: Drupal 11 running under DDEV (local), Linux server (production)
**Project Type**: Drupal CMS website (coupled build)
**Performance Goals**: Navigation renders with no visible layout shift; mobile hamburger toggle is instant
**Constraints**: No JavaScript frameworks; no icon sets other than Phosphor Icons; no changes to core or contrib; all customization stays in `public_html/themes/custom/lunar_archive_initiative/`
**Scale/Scope**: Global — all pages of the site

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| I. Content-First Architecture | Menus managed through Drupal CMS — no hardcoded links in Twig | ✅ PASS |
| II. Theme Discipline | All Twig changes in child theme; Phosphor Icons only for Social icons; no other icon sets; design tokens from Part III | ✅ PASS |
| III. Drupal Coding Standards | No custom PHP in this feature; config export required after all changes | ✅ PASS |
| IV. Tone Integrity | Footer utility bar retains fictitious disclaimer badge; no tone changes needed | ✅ PASS |
| V. Simplicity | No new JS introduced; `menu--secondary.html.twig` is pure Twig; no new modules needed | ✅ PASS |
| VI. Accessibility | `menu--main.html.twig` has focus-visible styles; `menu--social.html.twig` has `aria-label`; `menu--secondary.html.twig` must include focus-visible and keyboard navigation | ⚠️ VERIFY post-build |

**All gates pass.** Accessibility gate flagged for post-build verification on the new secondary template.

## Project Structure

### Documentation (this feature)

```text
specs/001-website-navigations/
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
└── templates/
    └── navigation/
        ├── menu--main.html.twig        # EXISTS — no changes needed
        ├── menu--social.html.twig      # EXISTS — no changes needed
        ├── menu.html.twig              # EXISTS — generic fallback
        └── menu--secondary.html.twig   # NEW — multi-column footer nav

public_html/config/sync/
├── system.menu.main.yml                # UPDATE description
├── system.menu.secondary.yml           # UPDATE description
├── system.menu.social.yml              # UPDATE description
├── system.menu.footer.yml              # UPDATE description
├── system.menu.admin.yml               # UPDATE description (out of scope for UI, but description required)
├── system.menu.content.yml             # UPDATE description
├── system.menu.navigation-user-links.yml  # UPDATE description
├── system.menu.tools.yml               # UPDATE description
├── system.menu.top-tasks.yml           # UPDATE description
├── system.menu.account.yml             # UPDATE description
└── block.block.*                       # Canvas block placements (exported after Canvas config)
```

## Complexity Tracking

No constitution violations. No complexity justification required.

---

## Phase 0: Research

*See [research.md](research.md) for full findings.*

### Key Questions Resolved

| Question | Finding |
|----------|---------|
| Does `menu--main.html.twig` need changes? | No — flat horizontal bar with `in_active_trail` active state already implemented |
| Does `menu--social.html.twig` need changes? | No — icon-only links with `target="_blank"` and `aria-label` already implemented |
| Is a `menu--secondary.html.twig` needed? | Yes — the generic `menu.html.twig` renders a flat list; a dedicated template is required for multi-column layout |
| Is a `menu--footer.html.twig` needed? | No — the generic `menu.html.twig` renders a flat link list, which matches the Footer menu's utility bar layout |
| How are menu blocks placed in Canvas SDC slots? | Via Canvas Experience Builder block placement UI → exported as `block.block.*.yml` config. The footer SDC slots (`footer_first`, `footer_last`, `footer_utility_first`) are filled with blocks placed in the `footer` region |
| Is the navbar hamburger pattern already implemented? | Yes — `navbar.js` handles open/close; `navbar--menu--open` class toggles visibility |
| How does Phosphor Icons render in social menu items? | Menu item titles hold the `{{ drupal_icon() }}` call or the icon HTML; `menu--social.html.twig` renders `{{ item.title }}` raw, which passes the icon markup through |
| Is Gin the active admin theme? | Must be verified via `system.theme.yml` config — Drupal CMS 2.0 sets Gin as default admin theme |

---

## Phase 1: Design & Contracts

*See [data-model.md](data-model.md) and [contracts/](contracts/) for full details.*

### Template Contract: `menu--secondary.html.twig`

The Secondary Navigation renders parent menu items as column headings and their children as a vertical link list beneath each heading. This is a two-level layout: level 1 items are non-linked headings (uppercase labels); level 2 items are the actual links.

**Input variables** (standard Drupal menu template variables):
- `items` — array of top-level menu items; each item has `title`, `url`, `below` (child items), `in_active_trail`
- `attributes` — HTML attributes for the wrapper element
- `menu_name` — machine name (`secondary`)

**Output contract**:
```
<nav> (with aria-label)
  <ul class="grid of columns">
    [for each parent item in items]
    <li>
      <span class="column heading — uppercase, non-linked">{{ parent.title }}</span>
      <ul class="child link list">
        [for each child in parent.below]
        <li><a href="{{ child.url }}">{{ child.title }}</a></li>
      </ul>
    </li>
  </nav>
```

**Accessibility requirements** (Principle VI):
- `<nav aria-label="{{ menu_label }}">` on wrapper
- Parent heading items that are `<nolink>` must render as `<span>` not `<a>`
- Child links must have `focus-visible:outline` styles
- Touch targets minimum 44px height on child links

### Canvas Block Placement Map

| Menu | Machine Name | Block type | Canvas slot | Region |
|------|-------------|------------|-------------|--------|
| Main navigation | `main` | `system_menu_block:main` | navbar → `navigation` | header |
| Secondary navigation | `secondary` | `system_menu_block:secondary` | footer → `footer_last` | footer |
| Social | `social` | `system_menu_block:social` | footer → `footer_first` (end) | footer |
| Footer | `footer` | `system_menu_block:footer` | footer → `footer_utility_first` | footer |

### Menu Description Updates

All ten Drupal CMS 2.0 menu descriptions must be updated via `ddev drush` before config export:

| Machine Name | Updated Description |
|-------------|---------------------|
| `main` | Primary links to the main sections of the website |
| `secondary` | Grouped footer links organized by category (Explore, Organization, Legal) |
| `social` | Links to the organization's social media profiles and channels |
| `footer` | Low-priority utility links displayed at the bottom of every page (e.g., cookie preferences) |
| `admin` | Links to site administration and management tasks |
| `content` | Links to create, edit, and manage site content |
| `navigation-user-links` | User-facing links displayed within the navigation area |
| `tools` | Utility links providing quick access to site tools and features |
| `top-tasks` | Quick-access links to the most common tasks for new site users and content editors |
| `account` | Account management links including profile, settings, and logout for authenticated users |

### Admin Theme Verification

Confirm `system.theme.yml` has `admin: gin`. If not set, run:
```bash
ddev drush config:set system.theme admin gin -y
```

---

## Implementation Sequence

```
Step 1 — Create menu--secondary.html.twig
  File: templates/navigation/menu--secondary.html.twig
  Twig: two-level layout (parent = column heading, children = link list)
  Run: npm run format && npm run build (from theme directory)

Step 2 — Update menu descriptions (all 10 menus)
  Tool: ddev drush config:set system.menu.<name> description "<text>" -y
  One command per menu

Step 3 — Configure Canvas block placements
  UI: Canvas Experience Builder → Global header/footer layout
  Place: system_menu_block:main in navbar navigation slot
  Place: system_menu_block:secondary in footer footer_last slot
  Place: system_menu_block:social in footer footer_first slot (after newsletter button)
  Place: system_menu_block:footer in footer footer_utility_first slot

Step 4 — Verify Gin admin theme
  Check: ddev drush config:get system.theme admin
  Fix if needed: ddev drush config:set system.theme admin gin -y

Step 5 — Export configuration
  Run: ddev drush config:export --yes

Step 6 — Cache rebuild and verification
  Run: ddev drush cache:rebuild
  Verify: all 5 user stories acceptance scenarios pass
```
