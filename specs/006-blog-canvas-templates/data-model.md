# Data Model: Blog Canvas Templates

**Branch**: `006-blog-canvas-templates` | **Date**: 2026-04-22

---

## Existing Entities (no schema changes)

### Blog Post (`node.blog`)

All fields already exist in Drupal. No new fields are created by this feature.

| Field machine name | Type | Cardinality | Notes |
|---|---|---|---|
| `title` | string | 1 | Node title — standard Drupal field |
| `field_content` | text_long (rich text) | 1 | Full body content |
| `field_description` | string_long (plain) | 1 | Summary / teaser text (max 300 chars implied) |
| `field_featured_image` | entity_reference → media:image | 1 | Cover / hero image |
| `field_tags` | entity_reference → taxonomy_term:tags | unlimited | Category tags |
| `field_seo_title` | string | 1 | SEO meta title override |
| `field_seo_description` | string_long | 1 | SEO meta description override |
| `field_seo_image` | entity_reference → media:image | 1 | SEO / OG image |
| `field_seo_analysis` | (SEO analysis field) | 1 | Admin-only; hidden in all display modes |

### Taxonomy: Tags (`taxonomy.vocabulary.tags`)

Referenced by `field_tags`. Terms have a `name` field used as the badge label in `tag-list`.

### Media: Image (`media.type.image`)

Referenced by `field_featured_image` and `field_seo_image`. Provides `field_media_image` (image field) with `src`, `alt`, `width`, `height` accessible via Canvas entity field expressions.

---

## Config Entities (to be created/modified)

### Canvas Content Template — Full (`canvas.content_template.node.blog.full`)

**File**: `config/sync/canvas.content_template.node.blog.full.yml`  
**Status**: Exists, empty → **populate**

Component tree structure (three root sections):

```
0: sdc.lunar_archive_initiative.hero-billboard
   props: height=large, flex_position=bottom-left, overlay_opacity=60%,
          object_position=center, overlap_navbar=true
   media prop: entity:node:blog → field_featured_image → entity:media:image
               → field_media_image → {src, alt, width, height}
   slot hero_slot:
     0:hero_slot:0: sdc.lunar_archive_initiative.group (column, gap:sm)
       0:hero_slot:0:group_slot:0: sdc.lunar_archive_initiative.tag-list
           tags prop: entity:node:blog → field_tags → entity:taxonomy_term:tags → name → value
           style: secondary
       0:hero_slot:0:group_slot:1: sdc.lunar_archive_initiative.heading
           heading_text prop: entity:node:blog → title → value
           level: 1, text_size: default, text_color: inverted

1: sdc.lunar_archive_initiative.section
   props: background=default, columns=1 column, width=70%,
          margin_block_start=48, margin_block_end=48,
          section_header=false
   slot header_slot:
     1:header_slot:0: block.system_breadcrumb_block
   slot main_slot:
     1:main_slot:0: sdc.lunar_archive_initiative.group (column, gap:md)
       1:main_slot:0:group_slot:0: sdc.lunar_archive_initiative.text
           text prop: entity:node:blog → field_description → value
           text_size: large, text_color: muted, columns: 1 column
       1:main_slot:0:group_slot:1: sdc.lunar_archive_initiative.text
           text prop: entity:node:blog → field_content → processed
           text_size: normal, text_color: default, columns: 1 column

2: sdc.lunar_archive_initiative.cta
   props: background=secondary, text_align=center
   (static content — no field bindings)
   slot hero_slot: heading "Interested in preserving your own data?"
   button: "View Archive Plans →" style=primary href=/shop#plans
```

### Canvas Content Template — Card (`canvas.content_template.node.blog.card`)

**File**: `config/sync/canvas.content_template.node.blog.card.yml`  
**Status**: Exists, empty → **populate**

Component tree structure (single root card):

```
0: sdc.lunar_archive_initiative.card (new active_version after description prop added)
   props:
     heading_text: entity:node:blog → title → value
     level: 3
     url: entity:node:blog → url → uri
     media: entity:node:blog → field_featured_image → entity:media:image
            → field_media_image → {src, alt, width, height}
     description: entity:node:blog → field_description → value  (new prop)
     tags: entity:node:blog → field_tags → entity:taxonomy_term:tags → name → value  (new prop)
```

---

## SDC Component (to be extended)

### `card` SDC — `description` prop addition

**File**: `public_html/themes/custom/lunar_archive_initiative/components/card/card.component.yml`  
**Change**: Add optional `description` (string) and `tags` (array) props

```yaml
description:
  type: string
  title: Description
  examples:
    - "A brief summary of the card content."
tags:
  type: array
  title: Tags
  items:
    type: string
  examples:
    - [Research, Archive]
```

**File**: `public_html/themes/custom/lunar_archive_initiative/components/card/card.twig`  
**Changes**:
- Render `description` between heading and image/date block: `{% if description %}<p class="text-sm text-muted-foreground line-clamp-3">{{ description }}</p>{% endif %}`
- Render `tags` via `tag-list` include below the image/date block: `{% if tags is not empty %}{% include '@lunar_archive_initiative/components/tag-list/tag-list.twig' with { tags: tags, style: 'secondary' } only %}{% endif %}`

---

## Playwright Test Files (to be created)

| File | Scope | Trigger |
|---|---|---|
| `tests/blog.spec.ts` | Anonymous visitor — full post render, card render, edge cases | `npx playwright test tests/blog.spec.ts` |
| `tests/blog.admin.spec.ts` | Admin — Canvas template applied, card display in view, form accessible | `npx playwright test --project=admin tests/blog.admin.spec.ts` |
