# lunar_archive_initiative Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-23

## Active Technologies
- PHP 8.x (Drupal CMS 2.0) / Twig 3 + Canvas Experience Builder, `lunar_archive_initiative` theme SDCs, Playwright (005-canvas-utility-pages)
- Drupal YAML config (`config/sync/`), Drupal database (node content — not exportable as config) (005-canvas-utility-pages)
- PHP 8.x (Drupal CMS 2.0), Twig 3 + Canvas Experience Builder, SDC (Single Directory Components), TailwindCSS v4 (006-blog-canvas-templates)
- Drupal config YAML (`config/sync/`); SDC component files in `components/` (006-blog-canvas-templates)
- PHP 8.x, Drupal 11 (Drupal CMS 2.0) + Composer (PHP dependency mgmt), Git (version control), Pantheon hosting platform, Pantheon CLI (007-pantheon-drupal-setup)
- MySQL database (Pantheon-provisioned), file storage (Pantheon private files) (007-pantheon-drupal-setup)

PHP 8.x (Drupal 11), Twig 3, JavaScript (ES modules) + Drupal CMS 2.0, Canvas Experience Builder, TailwindCSS v4 (compiled in `lunar_archive_initiative` theme), CVA (class-variance-authority via `html_cva` Twig function), Drupal Webform module, Phosphor Icons, Playwright (E2E tests), DDEV (local environment).

**Theme**: `lunar_archive_initiative` is the **only** active theme. Gin is the admin theme. Haven has been fully removed — it is no longer a Composer dependency and has no components, templates, or config remaining in the project. Every component, template, and style the site renders comes from `lunar_archive_initiative`. Never reference Haven or configure Haven theme settings; all design decisions live in this theme's own files.

## Project Structure

```text
web/
├── modules/custom/        # Custom Drupal modules
├── themes/custom/lunar_archive_initiative/
│   ├── components/        # SDC components (navbar, footer, button, icon, …)
│   ├── templates/         # Twig overrides (navigation/, block/, layout/)
│   ├── src/               # CSS/JS source (main.css compiled by Tailwind)
│   └── build/             # Compiled output — DO NOT edit
├── config/sync/           # Exported Drupal configuration YAML
└── profiles/              # Drupal CMS 2.0 install profile
specs/                     # Feature specs and plans (speckit workflow)
tests/                     # Playwright E2E tests
```

## Commands

```bash
# Drupal (always via DDEV — never run drush/php/composer directly)
ddev drush cache:rebuild
ddev drush config:export --yes
ddev drush config:import --yes

# Theme (run from web/themes/custom/lunar_archive_initiative/)
npm run format   # Prettier — always run before build
npm run build    # Tailwind CSS compile → build/main.min.css

# Tests
npx playwright test                          # full suite
npx playwright test --project=setup          # authenticate admin once
npx playwright test tests/<feature>.spec.ts  # specific feature

# PHP quality (required after custom PHP changes)
ddev exec vendor/bin/phpstan analyse
ddev exec vendor/bin/phpcs --standard=Drupal,DrupalPractice web/modules/custom
```

## Code Style

- **PHP**: `declare(strict_types=1);`, constructor injection, no `\Drupal::` in class bodies, OOP hooks via `#[Hook]` in `src/Hook/`
- **Twig**: `html_cva()` for all conditional classes, `with_context: false` on all component includes, no inline conditionals in attributes
- **CSS**: TailwindCSS utility classes only — no inline styles, no custom CSS outside `*.tailwind.css` component files or `src/main.css`
- **JS**: `ComponentInstance` / `ComponentType` pattern from `lib/component.js`; ES modules only

## Key Patterns & Lessons Learned

### Sticky Header
- Apply `position: sticky` to `header[role="banner"]` — **not** `.region-header`.
- `.region-header` is the same height as its child `.navbar`, so sticky on the child has no scroll gap to stick against. The `<header>` element is taller than the viewport and works correctly.

### Canvas XB + SDC Blocks (Slots)
- Canvas Experience Builder treats `{% block … %}` in SDC Twig as **slots** that editors can override.
- **Default slot content must live inside the block** — content placed outside the block is bypassed when Canvas overrides the slot.
- Example: the "Fund the Vault" CTA in `navbar.twig` lives inside `{% block links %}` so Canvas can replace it while it still renders by default.

### No-Layout-Shift Border Indicators
- Allocate border space on all states using `border-2 border-transparent` as a base class.
- Only change the color on active/hover — never add/remove border-width (prevents layout shift).
- Pattern used in `menu--main.html.twig`: `border-b-2 border-l-2 border-transparent` base; `md:border-l-0` removes left on desktop; color classes applied on active/hover only.
- Same pattern in `menu--secondary.html.twig` footer nav: `border-l-2 border-transparent` base on child links; `border-primary-foreground` on active trail.

### Form Inputs on Inverted Backgrounds
- When a webform sits inside a dark/inverted section (`bg-surface-inverted`), inputs with an explicit light background (`bg-background`) still **inherit** `color` from the dark parent — white text on white background.
- Always add `text-foreground` explicitly on the input element in this context.
- Submit buttons inside dark sections also need `text-primary-foreground` explicitly — `text-primary` (blue) on `bg-primary` (blue) is invisible. Match the primary button: `bg-primary text-primary-foreground rounded-full`.

### Playwright + Drupal Sticky Tests
- `page.locator('.element').boundingBox()` returns **page-relative** coordinates — it will be negative after scrolling.
- Use `page.evaluate(() => el.getBoundingClientRect())` for **viewport-relative** coordinates when testing sticky/fixed elements.

### TailwindCSS v4 — @apply in Component CSS
- Nested CSS (`& {}`) and `@apply` both work inside `*.tailwind.css` component files.
- Always use CSS tokens (`bg-[var(--surface-inverted)]`), never bare hex — SC-001 rule.
- `drop-shadow-[…]` applies CSS `filter: drop-shadow(…)` — affects all rendered pixels including borders; use for glows on bordered elements.
- For opacity + CSS variable colors, use `color-mix()` instead of `rgba()`: `color-mix(in srgb, var(--primary) 30%, transparent)`.

### Design Tokens (SC-001)
- All color values live in `src/theme.css` as CSS custom properties.
- No bare hex or `rgba()` values in any file outside `src/theme.css` — use `var(--token-name)` everywhere.
- Use `color-mix(in srgb, var(--token) X%, transparent)` for semi-transparent token references.

### Canvas `@apply` / `@layer`
- Component CSS files must start with `@layer components;` to integrate with the Tailwind build.

### Canvas Template SDC Extensions
- Existing SDCs can be extended with optional props (e.g., card `description` and `tags`) to support new use cases without creating new components.
- Optional props should default to `null`/empty and render conditionally (`{% if prop %}`); they do not affect existing instances.
- Multi-value fields (e.g., `field_tags`) are rendered via existing utility components like `tag-list` inside the extended SDC, keeping the component self-contained.

### Blog Canvas Templates
- **Full Content**: Three-section layout using `hero-billboard` (featured image + tags + title), content section (description + body), and static CTA.
- **Card**: Uses extended `card` SDC with `description` and `tags` props; tags rendered via internal `tag-list` include.
- Featured image field (`field_featured_image`) requires null guard at the `card` level to prevent broken layout.

### Commerce Donations
- Product purchases and one-time donations use separate Commerce pipelines when their UX differs.
- Donations live at `/donate`, not in the shop catalog, and use dedicated donation variation, order item, order type, and checkout flow config.
- The shop catalog is a Views block (`shop_catalog:block_1`) exposed to Canvas, not a standalone Views page route; create `/shop` as a Canvas page and place the block there.
- Default Commerce products use one `field_image` image. Keep the field storage cardinality at `1`; do not reintroduce multi-image product galleries without a new spec change.
- Donation tier forms must generate CSRF tokens server-side; do not author tokens in Canvas content.
- Non-exportable demo content (products, Canvas pages) must be created by idempotent setup scripts that are safe to rerun.
- Payment Example is demo-only. Do not add a real payment gateway without a new spec and constitution update.

## Features Completed

| # | Feature | Branch | Spec | Tests |
|---|---------|--------|------|-------|
| 001 | Website Navigations (header nav, footer nav, social, utility bar) | `001-website-navigations` | `specs/001-website-navigations/` | `tests/navigation.spec.ts`, `tests/navigation.admin.spec.ts` |
| 002 | Website Header (dark bar, sticky, CTA, scroll state, mobile menu) | `002-website-header` | `specs/002-website-header/` | `tests/header.spec.ts` |
| 003 | Website Footer (two-column layout, secondary nav, newsletter webform) | `003-website-footer` | `specs/003-website-footer/` | `tests/footer.spec.ts` |
| 004 | Design System (tokens, typography, animations, hex refactor) | `004-design-system` | `specs/004-design-system/` | `tests/design-system.spec.ts` |
| 005 | Canvas Utility Pages (content pages via Canvas XB with SDC slots) | `005-canvas-utility-pages` | `specs/005-canvas-utility-pages/` | `tests/utility-pages.spec.ts` |
| 006 | Blog Canvas Templates (full post & card display modes via Canvas XB) | `006-blog-canvas-templates` | `specs/006-blog-canvas-templates/` | `tests/blog.spec.ts`, `tests/blog.admin.spec.ts` |
| 008 | Shop Products and Donations (Commerce catalog + standalone donation checkout) | `008-shop-products-donations` | `specs/008-shop-products-donations/` | `tests/shop.spec.ts`, `tests/shop.admin.spec.ts` |

## Next Feature Checklist

Before starting any new feature:
1. Run `/speckit.specify <feature name>` to create spec branch and spec.md
2. Run `/speckit.clarify` to resolve ambiguities
3. Run `/speckit.plan` to generate plan.md, research.md, data-model.md, contracts/
4. Run `/speckit.tasks` to generate tasks.md
5. Run `/speckit.implement` to execute tasks
6. Ensure PHPStan, PHPCS, and `npx playwright test` pass before merging

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->

## Recent Changes
- 007-pantheon-drupal-setup: Added PHP 8.x, Drupal 11 (Drupal CMS 2.0) + Composer (PHP dependency mgmt), Git (version control), Pantheon hosting platform, Pantheon CLI
- 008-shop-products-donations: Added Drupal Commerce shop products, standalone `/donate` checkout, Payment Example demo gateway, PHPStan/PHPCS quality gate
- 006-blog-canvas-templates: Added PHP 8.x (Drupal CMS 2.0), Twig 3 + Canvas Experience Builder, SDC (Single Directory Components), TailwindCSS v4
- 005-canvas-utility-pages: Added PHP 8.x (Drupal CMS 2.0) / Twig 3 + Canvas Experience Builder, `lunar_archive_initiative` theme SDCs, Playwright
