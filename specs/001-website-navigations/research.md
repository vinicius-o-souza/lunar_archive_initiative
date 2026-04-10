# Research: Website Navigations

**Feature**: 001-website-navigations
**Date**: 2026-04-10

---

## Finding 1: Existing Menu Templates

**Decision**: Reuse `menu--main.html.twig` and `menu--social.html.twig` as-is; create `menu--secondary.html.twig`; reuse generic `menu.html.twig` for footer utility bar.

**Rationale**: Both existing templates already satisfy the spec:
- `menu--main.html.twig` renders a flat horizontal `<nav>` with `in_active_trail`-based active state (`bg-muted/50` class). No dropdowns. Collapses to vertical on mobile. Matches FR-002, FR-003, FR-004.
- `menu--social.html.twig` renders icon-only links with `target="_blank" rel="noopener noreferrer"` and `aria-label="Follow us on {platform}"`. Matches FR-007, FR-007a, FR-007b, and Principle VI.
- Generic `menu.html.twig` renders a flat `<ul>` of links — sufficient for the Footer utility bar (FR-008).

**Alternatives considered**:
- Modifying `menu.html.twig` to handle multi-column layout: rejected — it's a generic fallback used by other menus; modifying it would break unrelated rendering.
- Using a custom SDC for secondary navigation: rejected — the spec does not require a new component; a Twig menu template override is the Drupal-idiomatic approach and sufficient.

---

## Finding 2: Secondary Navigation Requires a New Template

**Decision**: Create `menu--secondary.html.twig` with a two-level grid layout.

**Rationale**: Drupal resolves menu templates by specificity: `menu--{menu-name}.html.twig` overrides the generic `menu.html.twig` for a specific menu. The `secondary` menu needs parent items rendered as non-linked column headings and child items as link lists — this cannot be achieved with the generic template.

**Template pattern**:
The `items` variable contains the top-level menu items. Each item's `.below` array contains child links. Items using the `<nolink>` route are column headings; they must render as `<span>` (not `<a>`) per accessibility rules. The layout uses a CSS grid with auto-filling columns.

**Alternatives considered**:
- Using nested SDC components: rejected — over-engineering; Twig template override achieves the same result with less complexity (Principle V).

---

## Finding 3: Navbar SDC Slot Wiring

**Decision**: Place `system_menu_block:main` in the navbar's `navigation` block via Canvas block placement.

**Rationale**: The `navbar.twig` component exposes a `{% block navigation %}` slot. Canvas Experience Builder fills SDC slots by placing blocks from the same Drupal region. The navbar SDC is placed in the `header` region. A `system_menu_block:main` block assigned to the `header` region and configured for the navbar's `navigation` slot will render the Main Navigation.

The `menu--main.html.twig` template is already wired — Drupal automatically uses it when rendering the `main` menu.

---

## Finding 4: Footer SDC Slot Wiring

**Decision**: Four blocks placed in the `footer` region, each mapped to its corresponding footer SDC slot.

**Rationale**: The `footer` SDC (`footer.component.yml`) exposes four slots:
- `footer_first` (Branding & Social) → receives branding block + `system_menu_block:social` at the end
- `footer_last` (CTA) → receives `system_menu_block:secondary`
- `footer_utility_first` (Utility links) → receives `system_menu_block:footer`
- `footer_utility_last` (Copyright text) → receives copyright text + fictitious disclaimer badge

Canvas block placement controls the order of blocks within a slot. The Social menu block must be placed after the newsletter subscription button within `footer_first`.

---

## Finding 5: Hamburger Mobile Navigation — Already Implemented

**Decision**: No new JavaScript needed.

**Rationale**: `navbar.js` already implements the hamburger open/close pattern:
- `.navbar--hamburger` button shows menu on mobile
- `.navbar--hide-menu` button closes it
- `navbar--menu--open` class toggled by JS
- `navbar--menu:not(.navbar--menu--open)` is `hidden md:flex` via `navbar.tailwind.css`
- Scroll position tracked via CSS custom property `--navbar-scroll-top`

The existing implementation satisfies FR-004 and SC-004.

---

## Finding 6: Social Icon Rendering via Menu Item Titles

**Decision**: Social menu items store Phosphor icon markup (or a Drupal icon embed) in the link title field. `menu--social.html.twig` renders `{{ item.title }}` raw, passing the icon SVG through.

**Rationale**: Drupal's `system_menu_block` renders menu items with their title as HTML. When a menu item title contains an icon embed (e.g., via the Icon API or Drupal icon field), `menu--social.html.twig` outputs it verbatim. This is the established pattern for icon-only navigation in Haven-based themes.

**Alternatives considered**:
- Mapping platform names to icon IDs in Twig: rejected — creates coupling between Twig and social platform names; the icon-in-title pattern keeps configuration in the CMS.

---

## Finding 7: Gin Admin Theme

**Decision**: Verify `system.theme.yml` has `admin: gin` set. Drupal CMS 2.0 sets Gin as the default admin theme during installation, so this is expected to already be correct.

**Rationale**: Gin is bundled with Drupal CMS 2.0 (`recipes/drupal_cms_admin_ui/`). The admin navigation toolbar is provided by Gin itself — no custom template work is required. FR-009 is satisfied by Gin's built-in navigation if the theme is active.

---

## Finding 8: Menu Description Update Mechanism

**Decision**: Update descriptions via `ddev drush config:set system.menu.<name> description "<text>" -y`, then export with `ddev drush config:export --yes`.

**Rationale**: Menu descriptions are stored in `system.menu.<name>` config objects. The `config:set` command updates them without needing to edit YAML manually. After export, the updated YAML files in `public_html/config/sync/` are committed to version control.
