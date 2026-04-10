# Quickstart: Website Navigations

**Feature**: 001-website-navigations
**Date**: 2026-04-10

## Prerequisites

- DDEV running: `ddev start`
- On branch `001-website-navigations`
- Theme directory: `public_html/themes/custom/lunar_archive_initiative/`

## Step-by-step

### 1. Create `menu--secondary.html.twig`

Create the new template at:
`public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--secondary.html.twig`

See [contracts/menu--secondary.md](contracts/menu--secondary.md) for the full output contract and accessibility requirements.

### 2. Build the theme

```bash
cd public_html/themes/custom/lunar_archive_initiative
npm run format
npm run build
```

### 3. Update menu descriptions

Run one command per menu (10 total):

```bash
ddev drush config:set system.menu.main description "Primary links to the main sections of the website" -y
ddev drush config:set system.menu.secondary description "Grouped footer links organized by category (Explore, Organization, Legal)" -y
ddev drush config:set system.menu.social description "Links to the organization's social media profiles and channels" -y
ddev drush config:set system.menu.footer description "Low-priority utility links displayed at the bottom of every page" -y
ddev drush config:set system.menu.admin description "Links to site administration and management tasks" -y
ddev drush config:set system.menu.content description "Links to create, edit, and manage site content" -y
ddev drush config:set "system.menu.navigation-user-links" description "User-facing links displayed within the navigation area" -y
ddev drush config:set system.menu.tools description "Utility links providing quick access to site tools and features" -y
ddev drush config:set "system.menu.top-tasks" description "Quick-access links to the most common tasks for new site users and content editors" -y
ddev drush config:set system.menu.account description "Account management links including profile, settings, and logout for authenticated users" -y
```

### 4. Configure Canvas block placements

Via the Canvas Experience Builder UI:

| Where | Block to place | Slot |
|-------|---------------|------|
| Global header | `system_menu_block:main` | navbar → `navigation` |
| Global footer | `system_menu_block:secondary` | footer → `footer_last` |
| Global footer | `system_menu_block:social` | footer → `footer_first` (after newsletter button) |
| Global footer | `system_menu_block:footer` | footer → `footer_utility_first` |

### 5. Verify Gin admin theme

```bash
ddev drush config:get system.theme admin
# Expected output: 'admin: gin'
# If not set:
ddev drush config:set system.theme admin gin -y
```

### 6. Export configuration

```bash
ddev drush config:export --yes
```

Commit all changed YAML files in `public_html/config/sync/`.

### 7. Cache rebuild

```bash
ddev drush cache:rebuild
```

### 8. Verify acceptance scenarios

- [ ] US1: Header shows flat horizontal menu; active page highlighted; mobile hamburger works
- [ ] US2: Logged in as admin — Gin toolbar and admin navigation visible and functional
- [ ] US3: Footer shows multi-column secondary navigation with category headings
- [ ] US4: Social icons appear at the bottom of `footer_first` column; each opens in a new tab
- [ ] US5: Footer utility bar at bottom shows flat links (cookie preferences, etc.)
