# Implementation Plan: Blog Canvas Templates

**Branch**: `006-blog-canvas-templates` | **Date**: 2026-04-22 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/006-blog-canvas-templates/spec.md`

## Summary

Populate the two empty Canvas content templates for the `blog` content type (`node.blog.full` and `node.blog.card`) and extend the `card` SDC with a `description` prop. The full template implements a three-section layout: hero-billboard with featured image + tags + title, a content section with description and body, and a static CTA. The card template maps title, image, description, and URL to the extended `card` SDC.

## Technical Context

**Language/Version**: PHP 8.x (Drupal CMS 2.0), Twig 3  
**Primary Dependencies**: Canvas Experience Builder, SDC (Single Directory Components), TailwindCSS v4  
**Storage**: Drupal config YAML (`config/sync/`); SDC component files in `components/`  
**Testing**: Playwright (E2E)  
**Target Platform**: DDEV local → Drupal CMS 2.0 site  
**Project Type**: Drupal CMS theme + Canvas configuration  
**Performance Goals**: Standard web page render; no additional constraints for this feature  
**Constraints**: Fields fixed by existing content type; no new content type fields; no new SDCs unless justified  
**Scale/Scope**: 2 Canvas template YAML files, 1 SDC extension (card description prop), 2 Playwright test files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Content-First Architecture | ✅ PASS | All content rendered via Canvas templates and entity field expressions. No content hardcoded in templates (static CTA copy in Section 2 is not node content — it is approved by design spec). |
| II. Theme Discipline | ✅ PASS | Card SDC extension lives in `components/card/` within `lunar_archive_initiative`. No new SDC created — existing card extended with one optional prop. No inline styles. No new icon libraries. SC-001 (no bare hex) will be enforced in the card Twig change. |
| III. Drupal Coding Standards | ✅ PASS (N/A) | No custom PHP code in this feature. Canvas config YAML and Twig changes only. |
| IV. Tone Integrity | ✅ PASS | Static CTA copy ("Interested in preserving your own data?") follows the deadpan voice. No irony or self-aware humor. |
| V. Simplicity | ✅ PASS | No new JavaScript. No external APIs. Card SDC extension justified by FR-002. YAGNI applied — date, author, and related posts are omitted because the fields don't exist in the actual content type. |
| VI. Accessibility | ✅ PASS (planned) | `tag-list` uses `aria-label="Tags"`. Hero image requires meaningful `alt` from `field_media_image`. Heading level 1 present on full post. Card links include full accessible title. |
| VII. Test Coverage | ✅ PASS (planned) | Two test files planned: `blog.spec.ts` (anonymous) and `blog.admin.spec.ts` (admin). All acceptance scenarios covered. |

**Post-design re-check**: PASS — No new violations introduced. The card `description` prop addition does not alter any existing interface; all Canvas templates use `exposed_slots: {}`.

## Project Structure

### Documentation (this feature)

```text
specs/006-blog-canvas-templates/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code (changes for this feature)

```text
config/sync/
├── canvas.content_template.node.blog.full.yml   # populate component_tree
└── canvas.content_template.node.blog.card.yml   # populate component_tree

public_html/themes/custom/lunar_archive_initiative/
└── components/
    └── card/
        ├── card.component.yml   # add description prop
        └── card.twig            # render description

tests/
├── blog.spec.ts                 # anonymous visitor E2E tests
└── blog.admin.spec.ts           # admin / Canvas template E2E tests
```

**Structure Decision**: Single-project Drupal theme + config. No backend/frontend split. All changes are in config YAML, theme component files, and E2E test files.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Card SDC extended with `description` prop | FR-002 requires `field_description` in card display. No description prop exists in current card. | Creating a new `card-blog` SDC (rejected — Principle II requires justification; extending existing component is simpler and less config). Omitting description (rejected — violates FR-002 and explicit user requirement). |
