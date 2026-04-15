# Implementation Plan: Canvas Utility Pages

**Branch**: `005-canvas-utility-pages` | **Date**: 2026-04-15 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `specs/005-canvas-utility-pages/spec.md`

## Summary

Populate the empty `canvas.content_template.node.page.full.yml` Canvas template with a clean document-style layout (title heading + rich-text body) using `lunar_archive_initiative` SDC components. Error pages (404/403) are out of scope — they will be handled as Canvas Pages, a separate content type. Write Playwright tests covering all acceptance scenarios. No new fields, content types, SDCs, or custom PHP are required.

## Technical Context

**Language/Version**: PHP 8.x (Drupal CMS 2.0) / Twig 3  
**Primary Dependencies**: Canvas Experience Builder, `lunar_archive_initiative` theme SDCs, Playwright  
**Storage**: Drupal YAML config (`config/sync/`), Drupal database (node content — not exportable as config)  
**Testing**: Playwright E2E (`tests/utility-pages.spec.ts`, `tests/utility-pages.admin.spec.ts`)  
**Target Platform**: DDEV local → Drupal production  
**Project Type**: Drupal CMS site — config + content authoring  
**Performance Goals**: Standard page load; no specific latency targets  
**Constraints**: No custom PHP; no new SDCs; no new fields; no frontend JS frameworks  
**Scale/Scope**: 1 Canvas template config update + Playwright tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I — Content-First Architecture | ✅ Pass | Error pages are real Canvas-managed nodes, not hardcoded templates |
| II — Theme Discipline | ✅ Pass | Using `sdc.lunar_archive_initiative.*` component IDs; no new SDCs; no inline styles |
| II — SC-001 (no bare hex) | ✅ Pass | No CSS authored in this feature; token colors used via SDC props |
| III — Drupal Coding Standards | ✅ Pass | No custom PHP code in this feature |
| IV — Tone Integrity | ✅ Pass | Disclaimer badge added per-node on legal pages via Canvas; not hardcoded in the template |
| V — Simplicity | ✅ Pass | Config + content only; no modules, no JS, no abstractions |
| VI — Accessibility | ✅ Pass | WCAG 2.1 AA mandated; recovery links keyboard-accessible; heading hierarchy enforced |
| VII — Test Coverage | ✅ Pass | Playwright tests required for all acceptance scenarios across two spec files |

**Post-design re-check**: No violations introduced in Phase 1 design. No Complexity Tracking entries required.

## Project Structure

### Documentation (this feature)

```text
specs/005-canvas-utility-pages/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks — not yet created)
```

### Source Code (repository root)

```text
config/sync/
└── canvas.content_template.node.page.full.yml   ← UPDATE: populate component_tree + dependencies

tests/
├── utility-pages.spec.ts                        ← NEW: anonymous visitor tests (WCAG)
└── utility-pages.admin.spec.ts                  ← NEW: editor Canvas template verification + blank page creation test
```

**Structure Decision**: Config-only feature. No PHP source tree. All changes are a Drupal YAML config update plus Playwright tests.
