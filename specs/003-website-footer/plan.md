# Implementation Plan: Website Footer

**Branch**: `003-website-footer` | **Date**: 2026-04-14 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/003-website-footer/spec.md`

## Summary

Implement the site-wide dark footer using the existing `footer` SDC. The primary build work is: (1) fix the footer background token from `bg-primary` → `bg-surface-inverted` to match the header's dark navy, (2) correct `footer.twig` column variant styles so `footer_first` holds the branding/webform column and `footer_last` holds the secondary nav, (3) create `footer.tailwind.css` for social icon hover glows, (4) assemble the four Canvas slots with the correct blocks, and (5) write Playwright tests covering all three user stories.

## Technical Context

**Language/Version**: PHP 8.x / Drupal 11, Twig 3
**Primary Dependencies**: Drupal CMS 2.0, Canvas Experience Builder, TailwindCSS v4, CVA (`html_cva`), Phosphor Icons, Drupal Webform module, ui_icons_menu
**Storage**: N/A — all content is CMS-managed (menus, webform). No new entities or schema.
**Testing**: Playwright — `tests/footer.spec.ts` (anonymous)
**Target Platform**: DDEV local → production Drupal CMS 2.0 site
**Project Type**: CMS theme / Canvas page assembly
**Performance Goals**: Standard web expectations — footer renders on every page, must not cause LCP regression
**Constraints**: WCAG 2.1 AA, min 44px touch targets, keyboard navigable, SC-001 (no bare hex outside `src/theme.css`)
**Scale/Scope**: Site-wide — footer appears on 100% of pages

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| I — Content-First | All menus (social, secondary, footer) are CMS-managed. Webform is existing `newsletter_signup`. Tagline/disclaimer copy lives in Canvas assembly per spec Assumptions. No hardcoded content in PHP/Twig. | ✅ PASS |
| II — Theme Discipline | All changes are inside `lunar_archive_initiative` theme. No Haven configuration. SC-001 enforced: footer background uses `bg-surface-inverted` (token), not bare hex. No new icon libraries. New `footer.tailwind.css` uses `@layer components;` header. | ✅ PASS |
| III — PHP Standards | No custom PHP required for this feature. | ✅ PASS (N/A) |
| IV — Tone Integrity | Disclaimer badge ("PORTFOLIO PROJECT · NOT REAL") is required and placed in `footer_utility_last` slot. Deadpan tone maintained in all copy. | ✅ PASS |
| V — Simplicity | No JS framework. Secondary nav columns are pure CSS Grid — no JS accordion. Social icon glows are pure CSS. No new external CDN dependencies. | ✅ PASS |
| VI — Accessibility | WCAG AA required. Social icon `aria-label` via `item.original_link.title` (existing `menu--social.html.twig` pattern). All links min 44px touch targets. Webform confirmation uses `role="status"`. Keyboard navigation verified in tests. | ✅ PASS |
| VII — Test Coverage | `tests/footer.spec.ts` covers all 3 user stories + edge cases (anonymous). | ✅ PASS (required) |

**Post-Phase 1 re-check**: No additional violations introduced by design decisions. See research.md for token usage rationale.

## Project Structure

### Documentation (this feature)

```text
specs/003-website-footer/
├── plan.md              # This file
├── research.md          # Phase 0 — technology decisions
├── data-model.md        # Phase 1 — entity map
├── quickstart.md        # Phase 1 — dev quickstart
├── contracts/
│   ├── footer-canvas-assembly.md   # Canvas slot assembly contract
│   └── footer-component.md         # footer SDC prop/slot contract
└── tasks.md             # Phase 2 output (/speckit.tasks — not yet created)
```

### Source Code (relevant paths)

```text
public_html/themes/custom/lunar_archive_initiative/
├── components/footer/
│   ├── footer.component.yml          # EDIT: fix slot titles
│   ├── footer.twig                   # EDIT: bg-surface-inverted, column variant fixes
│   └── footer.tailwind.css           # CREATE: social glow, form pill overrides
├── templates/navigation/
│   ├── menu--social.html.twig        # NO CHANGE (already correct)
│   └── menu--secondary.html.twig     # NO CHANGE (already correct)
├── src/
│   └── main.css                      # EDIT: import footer.tailwind.css
└── [Canvas assembly via Drupal admin — no file edits]

tests/
└── footer.spec.ts                    # CREATE: anonymous user tests
```

**Structure Decision**: Single-theme structure (Option 1). No new SDC components required — the existing `footer` SDC is extended in place. The secondary nav and social menu Twig templates already exist; no new Twig template overrides needed.

## Implementation Tasks (summary — see tasks.md for full breakdown)

1. **T-001** — Fix footer background token in `footer.twig`: `bg-primary` → `bg-surface-inverted`
2. **T-002** — Fix `footer.twig` column variants: move form/input styles to `footer_first_col_variants`; change `footer_last_col_variants` to secondary-nav layout (~60% width, no form styles)
3. **T-003** — Update `footer.component.yml` slot titles to match spec slot assignments
4. **T-004** — Create `footer.tailwind.css`: `@layer components;` + social icon hover glow + form pill overrides
5. **T-005** — Add `@import` for `footer.tailwind.css` in `src/main.css`
6. **T-006** — Run `npm run format && npm run build` and verify compiled CSS
7. **T-007** — Configure `newsletter_signup` webform confirmation type to `inline` (Drupal admin)
8. **T-008** — Assemble Canvas footer: place 4 blocks in correct slots (branding, webform, social, secondary nav, footer menu, disclaimer badge)
9. **T-009** — Export Drupal configuration: `ddev drush config:export --yes`
10. **T-010** — Write `tests/footer.spec.ts` (anonymous — 3 user stories + edge cases)
11. **T-011** — Run `npx playwright test tests/footer.spec.ts` and fix until green

## Complexity Tracking

No constitution violations. No complex patterns introduced. All complexity is within normal Drupal/Canvas/Twig patterns already used on this project.
