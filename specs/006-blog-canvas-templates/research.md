# Research: Blog Canvas Templates

**Branch**: `006-blog-canvas-templates` | **Date**: 2026-04-22

---

## Finding 1 — Both Canvas templates already exist but are empty

**Decision**: Populate the existing `canvas.content_template.node.blog.full.yml` and `canvas.content_template.node.blog.card.yml` in place.

**Rationale**: Both files exist in `config/sync` with valid UUIDs and dependency declarations, but have `component_tree: {}` and `exposed_slots: {}`. This is the same condition as `canvas.content_template.node.page.full.yml` was before Feature 005. No new config IDs are needed — only `component_tree` and `dependencies.config` sections require population.

**File locations**:
- `config/sync/canvas.content_template.node.blog.full.yml` (uuid: `4ecfb785-afd6-4c0a-82ca-2cd0b704285d`)
- `config/sync/canvas.content_template.node.blog.card.yml` (uuid: `fabb31eb-026a-4e53-a96e-da7a6965e8b4`)

**Alternatives considered**: Creating new files. Rejected — the IDs `node.blog.full` and `node.blog.card` are already the canonical templates that Canvas routes blog nodes to for those display modes.

---

## Finding 2 — Actual Drupal fields diverge from LUNAR_ARCHIVE_INITIATIVE.md design spec

**Decision**: Use actual Drupal field machine names. Map design-doc intent to available fields.

**Rationale**: `LUNAR_ARCHIVE_INITIATIVE.md` Part IV Section 4.1 describes a "Blog Post — `article`" content type with fields `field_category`, `field_cover_image`, `field_excerpt`, `field_author_name`, `field_author_title`, `field_related_posts`, and `body`. The actual Drupal content type is `blog` with fields: `field_content` (body), `field_description` (summary/teaser), `field_featured_image` (cover), and `field_tags` (category/taxonomy). The design doc fields not present in Drupal are: `field_author_name`, `field_author_title`, `field_related_posts`. These will be omitted from the Canvas template.

**Field mapping**:
| Design doc field | Actual Drupal field | Notes |
|---|---|---|
| `field_cover_image` | `field_featured_image` | media → image |
| `field_category` | `field_tags` | taxonomy ref, multi-value |
| `field_excerpt` | `field_description` | plain text summary |
| `body` | `field_content` | rich text |
| `field_author_name` | — | absent, omit |
| `field_author_title` | — | absent, omit |
| `field_related_posts` | — | absent, omit (S4 "More Dispatches" section out of scope) |

**Alternatives considered**: Creating missing fields. Rejected — outside scope; content type is defined by the user and existing config.

---

## Finding 3 — Card SDC does not have a `description` prop; extension required

**Decision**: Add a `description` (string) prop and a `tags` (array) prop to the existing `card` SDC (`components/card/`) to satisfy FR-002.

**Rationale**: The existing `card.component.yml` has `heading_text`, `level`, `date`, `url`, `media`, `category`, `icon` — no `description` / teaser text and no `tags`. FR-002 requires the card display to show both `field_description` and `field_tags`. Both additions are optional props with no effect on existing card instances. Tags are rendered internally via `tag-list.twig` include (same pattern used in the `page.full` Canvas template). A new `card-blog` SDC was rejected per Principle II (new SDCs require explicit justification; extending the existing card is the correct pattern). A Canvas block slot for tags was also rejected — it would require editors to manually wire up a tag-list component on every card instance, whereas a prop keeps the card self-contained.

**Change scope**: 
- `card.component.yml`: add `description: type: string` (optional) and `tags: type: array, items: string` (optional) props
- `card.twig`: render `{% if description %}…{% endif %}` between heading and image; render `{% if tags is not empty %}…tag-list include…{% endif %}` below the image/date block
- `canvas.component.sdc.lunar_archive_initiative.card.yml`: the `active_version` hash will change after the component is modified; Canvas will auto-detect the new version on next cache rebuild.

**Alternatives considered**: Using the existing card without description or tags (rejected — FR-002 explicit requirement). Creating `card-blog` SDC (rejected — Principle II). Canvas block slot for tags (rejected — requires manual editor wiring on every instance). Using the `text` and `tag-list` SDCs outside the card in the template (rejected — breaks card encapsulation for listing views).

---

## Finding 4 — Full content template layout (adapted from design spec)

**Decision**: Three-section layout: (1) hero with image + tags + title, (2) content section with description + body, (3) static CTA for shop. The design-doc "More Dispatches" section (S4) is out of scope due to missing `field_related_posts`.

**Layout**:
```
Section 0 (hero-billboard, height:large, flex_position:bottom-left, overlay:60%, object_position:center)
  media: field_featured_image
  hero_slot:
    group (column, gap:sm)
      tag-list (field_tags, style:secondary)
      heading (title, level:1, text_size:default, text_color:inverted)

Section 1 (background:surface, 1col, width:70%, margin 48/48)
  header_slot: breadcrumbs
  main_slot:
    group (column, gap:md)
      text (field_description, size:large, color:muted)
      text (field_content, size:normal, color:default, 1 column)

Section 2 (cta, background:secondary, text_align:center)
  "Interested in preserving your own data?"
  button: "View Archive Plans →" primary href:/shop#plans
```

**Notes**:
- The `hero-billboard` component supports `media` prop (image) and `hero_slot` for overlaid content.
- Tags use `style:secondary` (lighter, readable on dark backgrounds — the tag-list already handles empty array gracefully).
- `field_description` rendered via `text` SDC with `text_size:large` to distinguish it from body.
- The static CTA (Section 2) uses hardcoded copy per design spec; no field binding needed.

---

## Finding 5 — Card template layout

**Decision**: Use the extended `card` SDC. Map blog fields to card props.

**Layout**:
```
card (sdc.lunar_archive_initiative.card)
  heading_text: title
  level: 3
  url: entity:node:blog → url → uri
  media: field_featured_image → entity:media:image → field_media_image → {src, alt, width, height}
  description: field_description (new prop from Finding 3)
  category: — (omit; no field_category in actual content type)
  date: — (omit; created field type incompatible with card date prop format)
```

**Notes**:
- `category` and `icon` props are omitted — no `field_category` in the actual content type.
- `date` is omitted — the `created` field is a Unix timestamp (integer), while the card's `date` prop expects a `datetime` string. Formatting would require a custom field expression not supported in the current Canvas prop field definitions.
- The card's `url` prop needs to use the node canonical URL expression. Canvas entity field expressions for link/URL fields use `→url→uri` path.

---

## Finding 6 — Display mode configs need field visibility updates

**Decision**: Update both `core.entity_view_display.node.blog.default.yml` and `core.entity_view_display.node.blog.card.yml` to expose the fields that Canvas templates will bind.

**Rationale**: The current card display mode hides `field_tags` (in the `hidden:` section). Canvas content templates bind fields via entity field expressions — Canvas reads field data regardless of display mode renderer, so display mode `hidden` status does not block Canvas field expressions. No display mode changes are required for Canvas template functionality.

**Conclusion**: Display mode YAML files do NOT need to be modified. Canvas field expressions bypass display mode formatters entirely — they access entity data directly.

---

## Finding 7 — Canvas component version hashes (active at time of planning)

| Component ID | active_version |
|---|---|
| `sdc.lunar_archive_initiative.section` | `0d56a17e9ebd59ca` |
| `sdc.lunar_archive_initiative.group` | `7a3163ee5e2a1c66` |
| `sdc.lunar_archive_initiative.heading` | `3ad446225da16aea` |
| `sdc.lunar_archive_initiative.image` | `d77451010df91d0e` |
| `sdc.lunar_archive_initiative.text` | `75c8d6e04ca4b729` |
| `sdc.lunar_archive_initiative.button` | `0e9e84d691ccddc4` |
| `sdc.lunar_archive_initiative.tag-list` | `c6d91616de47fb54` |
| `sdc.lunar_archive_initiative.hero-billboard` | `1d223068bd6931f9` |
| `sdc.lunar_archive_initiative.cta` | `3e24fb49e950d1db` |
| `sdc.lunar_archive_initiative.card` | `3f34327d3e8605fb` (will change after description prop added) |
| `block.system_breadcrumb_block` | `ad6359c331fc7c45` |

**Note**: After adding the `description` prop to the `card` SDC and running `npm run build` + `ddev drush cache:rebuild`, Canvas will register a new `active_version` hash for `sdc.lunar_archive_initiative.card`. The card canvas template YAML must use the **new** hash. The correct workflow is: add prop → rebuild → read the new hash from `canvas.component.sdc.lunar_archive_initiative.card.yml` → write the card template YAML.

---

## Finding 8 — Playwright test split (anonymous + admin)

**Decision**: Two files — `tests/blog.spec.ts` (anonymous) and `tests/blog.admin.spec.ts` (admin).

**Rationale**: Constitution Principle VII mandates separate files. Admin tests use saved session from `tests/.auth/admin.json`.

**Coverage**:
- `blog.spec.ts`: anonymous visitor views a published blog post — asserts hero image visible, H1 present, description text visible, body content present, tag badges rendered, breadcrumbs present, static CTA section present, mobile layout no overflow (375px). Also: card rendering in a listing context (title, image, description, tags visible, card links to post).
- `blog.admin.spec.ts`: verify Canvas template is applied to a published blog post (hero-billboard section, content section, breadcrumbs in DOM). Verify card display mode renders via a view block context. Note: full Canvas editing save flow cannot be automated due to Gin admin theme body-scroll lock (per feedback from Feature 005).
