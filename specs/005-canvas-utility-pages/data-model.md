# Data Model: Canvas Utility Pages

**Branch**: `005-canvas-utility-pages` | **Date**: 2026-04-15

---

## Overview

No new content types, fields, or database tables are introduced by this feature. The data model is entirely pre-existing. This document describes the relevant entities and their relationships as they pertain to utility pages.

The Canvas template is intentionally general-purpose. `field_featured_image` is included so that content editors can enrich any utility page (Legal, Cookie Preferences, Contact, team page, campaign page, etc.) with an image without developer assistance. `field_tags` is rendered via the `tag-list` SDC component, which uses `cardinality: -1` to receive all tag terms from Canvas and renders one badge per term. Error pages (404/403) are out of scope — they will use a separate Canvas Pages content type.

---

## Entity: Page Node (`node.page`)

The Drupal `page` content type serves as the single content type for all utility pages.

| Field machine name | Label | Type | Used by utility pages |
|---|---|---|---|
| `title` | Title | Node title (string) | Yes — displayed as the page heading via Canvas |
| `field_content` | Content | `text_long` (processed HTML) | Yes — primary body content; Canvas layout body |
| `field_description` | Description | `string_long` (plain text) | Optional — page summary / meta excerpt |
| `field_featured_image` | Featured image | Entity reference → Media (image) | Optional — not used by error pages |
| `field_tags` | Tags | Entity reference → Taxonomy | Optional — rendered as a row of badges via the `tag-list` SDC component |
| `field_seo_title` | SEO title | `string` | Optional — overrides `<title>` tag |
| `field_seo_description` | SEO description | `string_long` | Optional — meta description |
| `field_seo_image` | SEO image | Entity reference → Media (image) | Optional |
| `field_seo_analysis` | SEO analysis | `yoast_seo` | Internal editorial tool |

**Entity view displays** (pre-existing in `config/sync`):
- `node.page.default` — renders `field_content` and `field_featured_image`; all other fields hidden.
- `node.page.full` — driven by Canvas template `canvas.content_template.node.page.full.yml`.
- `node.page.card`, `node.page.teaser`, `node.page.search_index` — not used by this feature.

**No changes to any field config or entity view display are required.**

---

## Entity: Canvas Content Template (`canvas.content_template.node.page.full`)

The Canvas template is a configuration entity that defines the component tree rendered in the `full` view mode for `page` nodes.

| Property | Value |
|---|---|
| Config file | `config/sync/canvas.content_template.node.page.full.yml` |
| Entity type bundle | `node.page` |
| View mode | `full` |
| Current state | Populated — 8-component tree active in database and exported to config |
| Components | section → breadcrumb (header slot) + grid → group → heading, tag-list, image, text |

### Component Tree (as implemented)

```
Root
└── [0] section (lunar_archive_initiative)
    │   width: 70% | columns: 1 | restrict_width: false
    │   background: white | padding-top: 64 | padding-bottom: 64
    │   section_header: true
    ├── header_slot:
    │   └── [0:header_slot:0] block.system_breadcrumb_block
    │           label_display: "0" (hidden)
    └── main_slot:
        └── [0:main_slot:0] grid (lunar_archive_initiative)
            │   width: 100% | columns: 1 | mobile_columns: 1
            └── main_slot:
                └── [0:main_slot:0:main_slot:0] group (lunar_archive_initiative)
                    │   flex_direction: column | gap: lg | items_align: start
                    ├── [group_slot:0] heading (lunar_archive_initiative)
                    │       source: entity:node:page → title
                    │       level: 1 | size: default | color: default | align: left
                    ├── [group_slot:1] tag-list (lunar_archive_initiative)
                    │       source: entity:node:page → field_tags → entity:taxonomy_term:tags → name
                    │       style: primary | cardinality: -1
                    │       (silent when field_tags is unpopulated)
                    ├── [group_slot:2] image (lunar_archive_initiative)
                    │       source: entity:node:page → field_featured_image → field_media_image
                    │       size: 16:9 | radius: extra-large
                    │       (silent when field_featured_image is unpopulated)
                    └── [group_slot:3] text (lunar_archive_initiative)
                            source: entity:node:page → field_content → processed
                            size: normal | color: default
```

**Component version hashes** (from `config/sync`):

| Component ID | active_version |
|---|---|
| `block.system_breadcrumb_block` | `ad6359c331fc7c45` |
| `sdc.lunar_archive_initiative.section` | `0d56a17e9ebd59ca` |
| `sdc.lunar_archive_initiative.grid` | `0a5595fef10a7122` |
| `sdc.lunar_archive_initiative.group` | `7a3163ee5e2a1c66` |
| `sdc.lunar_archive_initiative.heading` | `3ad446225da16aea` |
| `sdc.lunar_archive_initiative.image` | `d77451010df91d0e` |
| `sdc.lunar_archive_initiative.text` | `75c8d6e04ca4b729` |
| `sdc.lunar_archive_initiative.tag-list` | `c6d91616de47fb54` |

### Dependencies (as exported to canvas.content_template.node.page.full.yml)

```yaml
dependencies:
  config:
    - canvas.component.block.system_breadcrumb_block
    - canvas.component.sdc.lunar_archive_initiative.grid
    - canvas.component.sdc.lunar_archive_initiative.group
    - canvas.component.sdc.lunar_archive_initiative.heading
    - canvas.component.sdc.lunar_archive_initiative.image
    - canvas.component.sdc.lunar_archive_initiative.section
    - canvas.component.sdc.lunar_archive_initiative.tag-list
    - canvas.component.sdc.lunar_archive_initiative.text
    - core.entity_view_mode.node.full
    - field.field.media.image.field_media_image
    - field.field.node.page.field_content
    - field.field.node.page.field_featured_image
    - field.field.node.page.field_tags
    - filter.format.content_format
    - image.style.canvas_parametrized_width
    - media.type.image
    - node.type.page
    - taxonomy.vocabulary.tags
  module:
    - file
    - media
    - node
    - options
    - taxonomy
```

