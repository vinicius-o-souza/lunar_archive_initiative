# ✦ LUNAR ARCHIVE INITIATIVE
## Constitution Prompt & Spec Kit — Drupal CMS 2.0 Edition
**Version 7.0 // 2026 // Spec-Driven Development**

> This document is the single source of truth for all build decisions, Canvas assembly,
> content type configuration, component development, and AI prompt usage in the
> Lunar Archive Initiative Drupal project. Every component, node, and View must be
> traceable to a rule here.
>
> The Vault is fictional. This document is not.

---

## PART I — PROJECT IDENTITY

### What This Is
A fictitious non-profit multi-page web experience built as a high-end portfolio project,
implemented in Drupal CMS 2.0. It simulates an organization that preserves humanity's
cultural and digital artifacts in a permanent vault on the Moon.

**Core tagline:** "Humanity's backup, stored beyond Earth."
**Footer disclaimer (verbatim, all pages):** `THIS IS A FICTITIOUS PROJECT FOR PORTFOLIO PURPOSES.`

### Tone Protocol
The site presents itself as a completely legitimate organization. All humor is dry and
deadpan — the contrast between serious delivery and absurd premise is the joke.
Do not wink at the camera. State everything as fact.

**Required copy samples:**
- "We preserve everything. Selectively."
- "The Moon has no GDPR. This is intentional."
- "Vault Status: Active. As far as we know."
- "The Vault doesn't delete. The Vault doesn't crash. The Vault also doesn't exist. Yet."

### Fictional Disclaimer Placement
Disclaimers must appear in Canvas on: home hero, archive pricing section, contact form
microcopy, Vault V.1 hero (via `hero-vault` disclaimer prop), Vault V.7 CTA text,
all legal pages (bottom badge), careers application form microcopy, and every product
detail page below the "Add to Vault" button. Tone: matter-of-fact, never apologetic.

---

## PART II — MANDATORY TECH STACK

```
CMS:            Drupal CMS 2.0
Layout Builder: Canvas (Experience Builder) — all page assembly happens here
Theme:          lunar_archive_initiative — the ONLY active theme
                  Haven is an upstream Composer dependency only; it is NOT
                  configured or used directly. All components, templates,
                  CSS, and JS are exclusive to lunar_archive_initiative.
Icons:          Phosphor Icons (bundled in lunar_archive_initiative), no substitution
Fonts:          Locally hosted TTF (no CDN dependency)
                  Heading: Cormorant Garamond
                  Body:    Inter or DM Sans
CSS:            TailwindCSS v4 compiled into lunar_archive_initiative theme
                  All values via CSS custom properties — no bare hex anywhere
                  except src/theme.css (SC-001 rule)
Forms:          Drupal Webform module (contact_form, careers_application)
Views:          Drupal Views module — all listing pages and embeds
Commerce:       Drupal Commerce + Payment Example only (demo payments)
                  Shop products and donations use separate order pipelines.
Custom comps:   Drupal SDC (Single Directory Components) in lunar_archive_initiative
Quality gate:   All PHP code must pass `ddev exec vendor/bin/phpstan analyse`
                  and `ddev exec vendor/bin/phpcs --standard=Drupal,DrupalPractice web/modules/custom`
                  before merge
```

### Disallowed
- No frontend frameworks (React, Next.js, Vue) — this is a coupled Drupal build
- No icon libraries other than Phosphor
- No real payment processing or API calls
- No JavaScript that depends on external CDNs not bundled in the theme
- No hardcoded content in Twig templates that belongs in a content type field
- No donation-as-product checkout UX. Donations belong on `/donate` with a dedicated
  donation order type and checkout flow.

---

## PART III — DESIGN SYSTEM (LOCKED)

All values below are authoritative. They are implemented exclusively in the
`lunar_archive_initiative` theme (`src/theme.css`, `src/main.css`, component
`*.tailwind.css` files). Never configure these in Haven theme settings — Haven
is not used directly.

### 3.1 Color Tokens

| Haven Slot | Hex | CSS Token | Usage |
|---|---|---|---|
| Primary | `#4DA6FF` | `--primary` | Buttons, links, active states, accent lines |
| Secondary | `#7DD3FC` | `--secondary` | Badges, highlights, soft accents |
| Accent | `#4DA6FF` | `--accent` | Same as primary in Haven accent slots |
| Muted | `#64748B` | `--muted-foreground` | Secondary text, labels, placeholders |
| Inverted | `#0F172A` | `--surface-inverted` | Footer background, inverted text |

**Page backgrounds (Canvas section `background_color` prop):**
- `primary` → `#F8FAFC`
- `secondary` → `#EEF2F7`
- `white` → `#FFFFFF`
- `accent` → `linear-gradient(135deg, #4DA6FF 0%, #7DD3FC 100%)`
- `inverted` → `#0F172A` (footer only)

**Text colors (never use pure black):**
- Headings: `#0F172A`
- Body: `#334155`
- Muted/labels: `#64748B`
- Placeholder: `#94A3B8`

**Card shadow:** `var(--shadow-card)` default; `var(--shadow-card-hover)` on hover

**Section background rule:** Sections alternate `primary` and `secondary`. Never two
consecutive sections with the same background unless separated by an `accent` section.

### 3.2 Typography

| Role | Font | Size | Weight | Notes |
|---|---|---|---|---|
| Display | Cormorant Garamond | 5–8rem | 300–400 | Overflow container on purpose |
| H1 | Cormorant Garamond | 3–4.5rem | 400 | |
| H2 | Cormorant Garamond | 2–3rem | 400 | |
| H3 | Inter / DM Sans | 1rem | 500 | Uppercase, 0.15em letter-spacing |
| Body | Inter / DM Sans | 15–16px | 400 | line-height: 1.7, muted color |
| Micro / Eyebrow | Inter / DM Sans | 10–11px | 400–500 | Uppercase, 0.12em letter-spacing |

### 3.3 Component Style Defaults

**Cards (card, card-icon, card-feature):**
- Background: `#FFFFFF`
- Border: `1px solid #E2E8F0`
- Border radius: `12px`
- Shadow: `0 4px 12px rgba(15,23,42,0.05)`
- Hover: `translateY(-4px)` at 200ms, shadow deepens to hover value

**card-pricing (plan selection):**
- Default: same as card above
- `promote: true` (highlighted): `border: 2px solid #4DA6FF`, `scale(1.03)`, blue bg tint
- Selected state (JS-toggled): instant border snap + "SELECTED" label in `#4DA6FF`

**Buttons:**
- Primary: `background #4DA6FF`, `color #FFFFFF`, `border-radius 8px`
  Hover: `background #2F80ED`, `box-shadow 0 4px 12px rgba(77,166,255,0.3)`
- Ghost/Secondary: `background #FFFFFF`, `border 1.5px solid #E2E8F0`, `color #334155`
  Hover: `border-color #4DA6FF`, `color #4DA6FF`
- Light (on accent bg): `background #FFFFFF`, `color #4DA6FF`
- All buttons: `border-radius 8px`, transition `150–200ms`

**Inputs (Webform fields):**
- Background: `#FFFFFF`
- Border: `1.5px solid #E2E8F0` → `1.5px solid #4DA6FF` on focus
- Focus ring: `0 0 0 3px rgba(77,166,255,0.15)`
- Border radius: `8px`

**Badges (`badge` component in `lunar_archive_initiative`):**
- `style: accent` → background: `color-mix(in srgb, var(--secondary) 15%, transparent)`, border: `var(--secondary)`,
  color: `var(--text-body)`, font: `11px uppercase medium wide-tracking`
- `style: secondary` → same treatment, slightly muted
- Border radius: `6px`

### 3.4 Layout System

**Container:** max-width `1200px`, centered, horizontal padding `2.5rem` desktop / `1.25rem` mobile

**Section vertical padding:** `8–12rem` — whitespace is the design. Do not compress.

**Canvas grid presets used in this project:**

| Context | Columns prop |
|---|---|
| Two-column equal | `"2 columns 50%-50%"` |
| Two-column asymmetric | `"2 columns 40%-60%"` |
| Three-column (values, shop preview, categories) | `"3 columns"` |
| Four-column (plans, stats, leadership preview) | `"4 columns"` |
| Single column (blog body, legal, FAQ) | `"1 column"` |
| Single column narrow (mission text) | `"1 column"` + `width: "70%"` |
| Four-column footer | `"4 columns"` desktop → `"2 columns"` tablet |

**All grids collapse to `"1 column"` on mobile unless otherwise specified.**

### 3.5 Motion

All animations are defined in `lunar_archive` child theme CSS/JS:

| Element | Behavior | Duration | CSS Tokens |
|---|---|---|---|
| Card hover | `translateY(-4px)`, shadow deepens | `200ms ease` | `--duration-base`, `--ease-smooth` |
| Button primary hover | `bg --primary-dark`, shadow | `150ms` | `--duration-fast` |
| Section entrance | `opacity 0→1` + `translateY(16px→0)`, `60ms` stagger | `250ms` | `--duration-slow`, `--ease-out` |
| Hero type reveal | Line-by-line reveal, `80ms` stagger per line | `80ms/line` | `--duration-hero` |
| Progress bar (vault-tracker) | CSS `@keyframes lai-fill` from 0 to `{percentage}%` | `600ms ease-out` | `--ease-out` |
| Plan card selection | Instant border snap + scale — no delay | Instant | `--duration-instant` |
| FAQ accordion | Expand answer, border → `--primary`, blue bg tint | `250ms ease` | `--duration-slow`, `--ease-smooth` |
| Thumbnail swap | Main image swaps, active thumb gets `2px --primary` border | Instant | `--duration-instant` |
| Form submit | Button → "Transmitting…", disabled, 1.5s, then inline confirmation | 1.5s | — |
| Nav scroll shadow | `shadow-[var(--shadow-navbar-scrolled)]` on scroll | Instant | `--shadow-navbar-scrolled` |

**Prohibited animations:**
- No glow pulse, no orbital rings, no floating elements, no animation > 400ms except hero

### 3.6 `lunar_archive_initiative` CSS Utility Classes

Defined in `src/main.css` under `@layer utilities`. Apply via Canvas component CSS class fields.

| Class | Definition | Usage |
|---|---|---|
| `.lai-left-rule` | `border-left: 3px solid var(--primary); padding-left: 1.5rem` | Mission text, blog blockquotes |
| `.lai-overlap-below` | `margin-top: -4rem; position: relative; z-index: 10` | vault-tracker overlap on home |
| `.lai-year-bg` | `opacity: 0.06; pointer-events: none; font-size: 12rem; font-family: var(--font-serif); position: absolute` | Decorative "3026" on Vault V.5 |
| `.lai-star-field` | 20-point radial-gradient dot pattern using `color-mix(in srgb, var(--surface-inverted) X%, transparent)` | Hero sections only |
| `.lai-moon-circle` | CSS radial gradient circle using `color-mix(in srgb, var(--primary) 18%, transparent)` | Hero + mission sections |
| `.lai-entrance` | Initial hidden state — set by JS on `.layout-section` | Scroll entrance animation |
| `.lai-no-entrance` | Opt-out marker — section skips scroll entrance animation | Static sections |

**`@keyframes lai-fill`** (for vault-tracker progress bar):
```css
@keyframes lai-fill {
  from { width: 0%; }
  to   { width: var(--lai-fill-target); }
}
```

### 3.7 Decorative Visual Language
- **Moon circle:** `.lai-moon-circle` — soft radial gradient circle using `var(--primary)` and `var(--secondary)`, right side, partially cropped. Not an image — pure CSS.
- **Stars:** `.lai-star-field` — 20 static 1px dots using `color-mix(in srgb, var(--surface-inverted) X%, transparent)`, hero only. No animation.
- **Coordinate text:** Small muted text (`NODE-07 / SECTOR 12-B`) using `var(--text-muted)` — purely visual.
- **Blue accent rule:** `.lai-left-rule` — 3px `var(--primary)` left border on mission/editorial text.
- No illustrations. No dark gradients outside footer. No gold. No neon.

---

## PART IV — DRUPAL CONTENT ARCHITECTURE

### 4.1 Content Types

#### Page (Basic Page — all editorial pages)
Used for: Home, About, The Vault, FAQ, Contact, Leadership, Careers, all 5 Legal pages.
Fields: Title (standard). Body field is replaced by Canvas layout builder.
Display: Full — Canvas Experience Builder manages all page assembly.

#### Shop Product — `lai_product`
| Field | Machine name | Type | Notes |
|---|---|---|---|
| Title | title | Standard | Product name |
| Category | field_product_category | Taxonomy ref | Physical Goods / Archive Plans |
| Price | field_price | Decimal | |
| Short description | field_short_description | Text (plain) | Teaser card |
| Full description | field_full_description | Rich text | Product detail page |
| Image | field_image | Media, single | Product image for catalog and detail displays |
| Specs | field_specs | Paragraph or key-value | Rendered as HTML table |
| Related products | field_related_products | Entity ref, multiple, self | View: lai_related_products |
| Related post | field_related_post | Entity ref to article | Conditional link on detail |
| Fictional disclaimer | field_fictional_disclaimer | Text (plain short) | "Adding to vault is a fictional action." |

Display modes:
- **Teaser** → `card` component (image, title, category, price)
- **Full** → Canvas layout (gallery, description, specs, related products)

#### Blog Post — `blog`
| Field | Machine name | Type | Notes |
|---|---|---|---|
| Title | title | Standard | |
| Description | field_description | Text (plain, max 300 chars) | Summary / teaser text |
| Featured Image | field_featured_image | Media, single | Hero / cover image |
| Content | field_content | Rich text | Body content |
| Tags | field_tags | Taxonomy ref, multiple | Category tags (taxonomy:tags) |
| SEO Title | field_seo_title | Text | SEO meta title override |
| SEO Description | field_seo_description | Text | SEO meta description override |
| SEO Image | field_seo_image | Media, single | SEO / OG image |

Display modes:
- **Card** → `card` SDC (image, title, description, tags)
- **Full Content** → Canvas layout (hero with featured image + tags + title, content section with description + body, static CTA)

### 4.2 Taxonomy Vocabularies

| Vocabulary | Terms |
|---|---|
| Product Category | Physical Goods, Archive Plans |
| Tags | Blog post category tags (e.g., Mission Updates, Field Notes, Artifacts, Science) |

> **Note:** The `Department` taxonomy vocabulary is no longer required. Leadership profiles,
> archive plans, and open roles are not Drupal content types — their data is hardcoded
> directly into the `★ card-team`, `★ card-pricing`, and `★ card-role` SDC components.

### 4.3 Views

| View machine name | Purpose | Display | Used on |
|---|---|---|---|
| `lai_shop` | All products, exposed filter: product category, 3-col | card teaser + card-pricing | /shop |
| `lai_shop_preview` | Physical Goods only, max 3 | card teaser, 3-col | Home Section 7 |
| `lai_blog` | All blog posts, exposed filter: tags, date desc | card display, 3-col | /blog |
| `lai_related_products` | Related products, contextual filter by field_related_products | card teaser, 3-col | Product detail Section 5 |

> **Note:** `lai_related_posts` view is not required — blog posts do not have a `field_related_posts` field. `lai_leadership` and `lai_careers` views are also not required. Leadership profiles and open roles are assembled directly in Canvas using hardcoded `★ card-team` and `★ card-role` SDC instances — no View embed needed.

---

## PART V — HAVEN COMPONENT LIBRARY

### 5.1 Available Haven Components (26 total)

**Layout:** `section`, `grid`, `group`, `navbar`, `footer`, `anchor`

**Base:** `heading`, `text`, `button`, `icon`, `image`, `video`, `badge`, `blockquote`

**Card:** `card`, `card-feature`, `card-icon`, `card-pricing`, `card-testimonial`, `card-logo`

**Hero:** `cta`, `hero-billboard`, `hero-side-by-side`

**Interactive:** `accordion`, `accordion-container`

### 5.2 Custom SDC Components Required (lunar_archive child theme)

All 8 components below must be built as Drupal Single Directory Components in
`/themes/custom/lunar_archive/components/`. Build order = priority order.

---

#### ★ card-stat (Priority 1)
**Purpose:** Single large metric with label and supporting note.
**Used on:** Vault V.6 (4 instances), Home page tracker area.

Props:
```
value        string   — e.g., "84%", "1,000+", "384,400 km"
label        string   — e.g., "Vault Capacity" (uppercase, muted)
note         string   — optional supporting sentence (small italic)
icon         string   — optional Phosphor icon name
```
Renders as: White surface card, no border, shadow-card. Value: large serif, accent color.
Label: uppercase sans-serif, muted. Note: small italic.

SDC directory: `components/card-stat/`
Files: `card-stat.component.yml`, `card-stat.twig`, `card-stat.css`

---

#### ★ card-team (Priority 2)
**Purpose:** Team member with avatar initial, name, title, bio, optional quote.
**Used on:** About Section 4 (4 instances), Leadership Section 2 (featured) and Section 3 (grid). Data hardcoded in Canvas — no View or content type.

Props:
```
initial      string   — single letter for avatar circle
name         string
title        string
bio          string
quote        string   — optional, italic muted
featured     boolean  — true = two-column editorial layout (Leadership hero)
```
Default (featured=false): vertical card with colored initial circle.
Featured (featured=true): two-column layout — image placeholder left, text right.
Avatar circle: colored bg (`#E6F1FB`), initial in accent (`#185FA5`), `44px`.

SDC directory: `components/card-team/`

---

#### ★ card-role (Priority 3)
**Purpose:** Job role with department badge, title, location, type, description, apply CTA.
**Used on:** Careers Section 3 (6 instances). Data hardcoded in Canvas — no View or content type.

Props:
```
department   string   — rendered as cyan badge
title        string   — serif heading
location     string   — muted
type         string   — uppercase, accent color (Full-Time / Part-Time / Fictional)
description  string   — 2 sentences, body text
button_label string   — default "Apply to Vault"
button_url   string   — anchor link to #apply
```
SDC directory: `components/card-role/`

---

#### ★ vault-tracker (Priority 4)
**Purpose:** Digital Payload Tracker — animated capacity progress bar.
**Used on:** Home page Section 2 (1 instance).

Props:
```
label        string   — "LAI Lunar Vault Capacity"
percentage   number   — default 84
note         string   — humorous microcopy
```
Behavior: White shadow card. CSS `@keyframes lai-fill` animates progress bar on page
load to `percentage`%. Wrapped in section with `margin-top: -4rem` (`.lai-overlap-below`)
to overlap Section 1 hero below.

SDC directory: `components/vault-tracker/`
Requires: `@keyframes lai-fill` in child theme CSS

---

#### ★ coordinate-display (Priority 5)
**Purpose:** Shows fictional vault coordinates after a plan card is selected.
**Used on:** Home page Section 5 (1 instance, below pricing grid).

Props:
```
sector         string   — e.g., "Sector 7-G"
classification string   — e.g., "Text"
node           string   — e.g., "LLB-NODE-07"
duration       string   — e.g., "infinity years"
visible        boolean  — false by default, toggled by JS
```
Behavior: White shadow card, hidden (`display: none`) until a plan card is selected.
Child theme JS listens for plan card click → populates coordinate fields from
`lai_plan` coordinate fields via `data-` attributes → toggles `visible`.
Values displayed in accent color (`#4DA6FF`).

SDC directory: `components/coordinate-display/`

---

#### ★ timeline-civilization (Priority 6)
**Purpose:** Civilization loss timeline. Alternating left/right layout, vertical accent line.
**Used on:** Vault page Section V.4 (1 instance, 7 entries).

Props per item (repeating):
```
year         string   — e.g., "~3100 BCE", "TBD"
title        string   — serif heading
body         string   — muted body paragraph
dot_style    enum     — "filled" | "dashed"
```
Layout: Single column, `max-width: 700px`, centered. Entries alternate left/right alignment.
Vertical line: `2px solid #4DA6FF`. Last entry (`dot_style: dashed`) uses dashed dot.

SDC directory: `components/timeline-civilization/`

---

#### ★ hero-vault (Priority 7 — most complex)
**Purpose:** Full-viewport gradient hero for the Vault page only.
**Used on:** Vault page Section V.1 (1 instance).

Props:
```
question     string   — large display serif, white
subheading   string   — smaller serif, italic, white
body         string   — sans-serif, muted white
cta_label    string
cta_url      string
disclaimer   string   — small, very muted white, bottom
```
Background: always `linear-gradient(135deg, #4DA6FF 0%, #7DD3FC 100%)`.
Moon circle and star field are rendered via Twig using `.lai-moon-circle` and `.lai-star-field`.

**Fallback (acceptable at launch):** `hero-billboard` (height: full, background_color: accent)
with `cta` slot containing group/heading/text/button arrangement + custom CSS.
Lower fidelity but fully functional.

SDC directory: `components/hero-vault/`

---

#### ★ letter-to-future (Priority 8)
**Purpose:** Editorial prose section on Vault page with decorative "3026" visual.
**Used on:** Vault page Section V.5, left column (1 instance).

Props:
```
body         rich text — serif, 17–18px, line-height 1.8
closing_line string    — serif, emphasized
note         string    — small italic, muted
disclaimer   string    — small muted, bottom
```
**Fallback:** Replace with standard `text` component in Canvas. Acceptable at launch.

SDC directory: `components/letter-to-future/`

---

## PART VI — PAGE MANIFEST (CANVAS ASSEMBLY)

All pages assembled in Canvas using Haven components + SDC custom components.
Section backgrounds alternate `primary` and `secondary` unless marked otherwise.

### Global: Navbar (all pages)
```
Component: navbar
Props: menu_align: center
Slots:
  logo:       Site logo SVG — "✦ Lunar Archive Initiative" wordmark
  navigation: Drupal menu "Main navigation" (machine name: main)
              Items: Home / Shop / Blog / About (4 items, no Leadership/Careers)
              Layout: flat horizontal bar — no dropdowns, each item is a direct link
              Mobile: collapses to hamburger toggle (via navbar.js)
  links:      button (variant: primary, size: medium,
                      label: "Fund the Vault", href: /shop#plans)
Notes: Sticky on scroll. Active page link visually highlighted.
```

### Global: Footer (all pages)
```
Component: footer
Props: align: false, background: inverted (#0F172A)
Slots:
  footer_first:
    group (vertical, gap: lg)
      heading: "✦ Lunar Archive Initiative" (serif, inverted, H3)
      text: "Humanity's backup, stored beyond Earth."
      text: Newsletter description
      button: "Subscribe to the Void" (variant: primary)
      Drupal menu "Social" (machine name: social)
        Layout: icon-only links — each item displays the platform icon (Phosphor Icons),
                no text labels visible. Links open in a new tab.
  footer_last:
    Drupal menu "Secondary navigation" (machine name: secondary)
    Layout: multi-column block — parent menu items render as column headings,
            child links render as a list beneath each heading.
    Columns (defined via parent/child menu item hierarchy):
      Col 1 — Explore:       Home / Shop / Blog / About / FAQ
      Col 2 — Organization:  The Vault / Leadership / Careers / Contact
      Col 3 — Legal:         Terms / Privacy / Cookies / Refunds / Lunar Jurisdiction
  footer_utility_first: text: copyright
  footer_utility_last:
    Drupal menu "Footer" (machine name: footer)
    Layout: flat slim bar at the very bottom of the page for low-priority utility links
            (e.g., cookie preferences, legal notices).
    Also includes:
      badge: style: accent,
             label: "THIS IS A FICTITIOUS PROJECT FOR PORTFOLIO PURPOSES"
```

### Home Page (`/`)
```
S1  hero-billboard      height:full, flex_position:center-left, overlay:0%
      .lai-moon-circle + .lai-star-field on wrapper
      [badge "Vault Status: Active - 84%"] + [H1 serif 7xl white] + [2 buttons]

S2  ★ vault-tracker     label, percentage:84, note
      Wrapped with .lai-overlap-below for hero overlap

S3  section             background:secondary, 2col 50/50, mobile:1col
      Left:  image (moon gradient circle, 1:1, xl radius)
      Right: badge + H2 serif 4xl + body text + disclaimer badge
             .lai-left-rule on text wrapper

S4  section             background:primary, 1col, section_header
      [badge "// Core Pillars"] + [H2]
      grid 3col: card-icon ×3 (archive, shield-check, clock-countdown)
      [Reused on About page]

S5  section             background:secondary, 1col, section_header
      [badge "// Archive Pricing"] + [H2 center] + [2 text blocks]
      anchor: id="plans"
      grid 4col: card-pricing ×4 (Plan 1–4, Plan 3 has promote:true)
      footer_slot:
        anchor: id="add-more-data"
        ★ coordinate-display (hidden, toggled by JS)
        text: "+ Need more storage? ->" href:/contact

S6  section             background:secondary, 1col, section_header
      [badge "// The Vault"] + [H2] + [body text]
      grid 3col: card-icon ×3 (timer, folders, rocket)
      footer_slot: button "Explore the Vault ->" + disclaimer

S7  section             background:primary, 1col, section_header
      [badge "// Earth-Side Shop"] + [H2 center]
      View embed: lai_shop_preview (3 products, card teaser, 3-col)
      footer_slot: button "View All Products ->"

S8  cta                 background:accent, heading:center
      "Preserving Earth's Greatest Works (and your memes)"
      Slot actions: [button light large] + [button light outlined large]

S9  section             background:secondary, 1col, section_header
      [badge "// Mission Log"] + [H2]
      accordion-container: 5 × accordion (milestones 2024–3026)
      footer_slot: text disclaimer italic serif
      [Reused on About page]
```

### Shop Page (`/shop`)
```
S1  cta                 background:primary, text_align:left, level:1
      "The Earth-Side Shop" / "Physical artifacts for the discerning archivist."

S2  section             background:primary, 1col
      Canvas block: Shop catalog: Shop catalog block
        Product cards: image, title, details link
      footer_slot: text "All sales fictional. Shipping to Moon not included."
```

### Product Detail (`/shop/[slug]`) — Full display mode on `lai_product`
```
S1  hero-billboard      height:large, flex_position:bottom-left, overlay:40%
      media: field_image
      [badge category] + [H1 5xl inverted]

S2  section             background:white, 2col 50/50, mobile:1col
      Left:  image main + grid 4col thumbnails (click-to-swap via child theme JS)
      Right: badge + H1 4xl + "$price" H2 5xl accent + short_description
             full_description (rich text with blockquotes)
             button "Add to Vault" primary large mobile_width
             text "Adding to vault is a fictional action." xs secondary
             button "Need more storage? View Archive Plans ->" secondary

S3  section             background:secondary, 1col, width:70%
      text: field_specs as HTML table
            (alternating row bg #FFFFFF/#F8FAFC, 1px #E2E8F0 borders)

S4  Conditional (field_related_post not empty)
      text: "Read the story behind this artifact ->" link accent color

S5  section             background:primary, 1col, section_header
      "You Might Also Want to Preserve"
      View embed: lai_related_products (3 items, card teaser, 3-col)
```

### Blog Index (`/blog`)
```
S1  cta                 background:primary, text_align:left, level:1
      "Dispatches from Earth" / "Field notes, mission updates, and things we made up."

S2  section             background:primary, 1col
      View embed: lai_blog (exposed filter: tags, 3-col, date desc)
      card display mode: heading_text:[title], description:[field_description], tags:[field_tags],
                        media:[field_featured_image], url:[node path]
```

### Blog Post (`/blog/[slug]`) — Full Content display mode on `blog`
```
S1  hero-billboard      height:large, flex_position:bottom-left, overlay:60%
      media: field_featured_image
      tag-list (field_tags, style:secondary) + [H1 5xl inverted]
      breadcrumbs in header_slot

S2  section             background:white, 1col, width:70%
      main_slot: group vertical (gap:md)
                 text (field_description, size:large, color:muted)
                 text (field_content, size:normal, color:default)

S3  cta                 background:secondary, text_align:center
      "Interested in preserving your own data?"
      button "View Archive Plans ->" primary href:/shop#plans
```

### About (`/about`)
```
S1  hero-side-by-side   background:primary, image_position:right
      media: moon gradient circle image
      "We Are Very Real. Probably." H1 6xl + deadpan subtext

S2  section             background:secondary, 1col, width:70%
      Editorial mission text. .lai-left-rule on text wrapper.

S3  [Values — reuse S4 from Home page]

S4  section             background:secondary, 1col, section_header
      "The People Behind the Vault" H2
      grid 4col desktop, 2col mobile: ★ card-team ×4 (featured:false)
      footer_slot: button "Meet the full leadership team ->" secondary href:/leadership

S5  [Timeline — reuse S9 from Home page]

S6  section             background:primary, 1col, section_header
      "As Seen In (Supposedly)" H2 center
      grid 4col, 2col mobile: card-logo ×4
        "The Moon Gazette", "Interplanetary Weekly", "404 News",
        "The Archivists' Quarterly" (background:muted, radius:medium)

S7  cta                 background:accent, text_align:center
      "Want to Help Preserve Humanity?"
      [button light large /careers] + [button light outlined /leadership]
```

### Leadership (`/leadership`)
```
S1  cta                 background:primary, text_align:left, level:1
      "The People Behind the Vault" /
      "A team of dedicated individuals. Some of them fictional."

S2  section             background:white, 2col 50/50, mobile:1col
      Left:  image placeholder headshot (3:2, radius:large)
      Right: group vertical:
               H2 "Dr. Evelyn Marsh" 4xl
               badge accent "Executive Director"
               text lg [bio hardcoded]
               blockquote: [quote hardcoded]
      Data: hardcoded in Canvas — no content type

S3  section             background:primary, 1col, section_header
      grid 3col: ★ card-team ×5 (hardcoded in Canvas, featured:false)
      Data: hardcoded in Canvas — no content type
      footer_slot: button "Interested in joining? View open roles ->" secondary href:/careers
```

### Careers (`/careers`)
```
S1  cta                 background:primary, text_align:left, level:1
      "Join the Initiative" / "...do something that doesn't technically exist. Yet."

S2  section             background:secondary, 1col, width:70%
      text xl: "We offer competitive fictional salaries..."
      .lai-left-rule on wrapper

S3  section             background:primary, 1col, section_header
      "Open Roles" H2 align:left
      grid 3col: ★ card-role ×6 (hardcoded in Canvas)
      Data: hardcoded in Canvas — no content type

S4  section             background:white, 1col, width:70%
      header_slot:
        anchor: id="apply"
        "Don't see your role? Apply anyway." H2
        "We'll find a use for you."
      main_slot:
        Webform embed: careers_application
        Submit: "Submit to the Vault"
        Confirmation: "Application received. Our team will review it
                       as soon as we return from the Moon. (We haven't left yet.)"
        Microcopy: "No real positions are available. This is a portfolio project."
```

### FAQ (`/faq`)
```
S1  cta                 background:primary, text_align:left, level:1
      "Frequently Asked Questions" /
      "We answer everything. Even the questions you didn't ask."

S2–S7  6 topic sections, alternating primary/secondary, 1col, width:80%
       Each: badge [TOPIC] + accordion-container + N × accordion
       Topics: ABOUT THE PROJECT (3) / DESIGN DECISIONS (3) / TECHNICAL CHOICES (3) /
               CONTENT & COPY (3) / THE VAULT (4) / STORE & ARCHIVE (3)
```

### Contact (`/contact`)
```
S1  cta                 background:primary, text_align:left, level:1
      "Transmit a Message to Earth" /
      "This won't actually reach the Moon, but it will reach the developer."

S2  section             background:secondary, 2col 40/60, mobile:1col
      Left:  H2 + text + group vertical (3 info rows with icons):
               [broadcast] "Signal: Earth-bound only"
               [clock] "Response time: 1 developer day"
               [lock] "Encryption: Yes. NSA clearance: No."
      Right: Webform embed: contact_form
             Submit: "Send Transmission"
             Confirmation: "Message received. Our lunar team (aka one developer)
                            will get back to you."
             Microcopy: "No signals will be sent to space. This is a portfolio project."
```

### The Vault (`/vault`) — Emotional heart of the project
```
Tone: Urgent and purposeful. Serious throughout.
      Humor is restrained — one or two quiet deadpan moments only.

V.1  ★ hero-vault
       question:   "What happens when civilization forgets itself?"
       subheading: "It has happened before. It will happen again. Unless we act now."
       body:       [mission statement paragraph]
       cta_label:  "Learn What We're Preserving"
       cta_url:    "#fragility"
       disclaimer: "The Vault is a fictional construct. The urgency behind it is not."
     anchor: id="fragility"
     Fallback: hero-billboard (height:full, background:accent) + cta slot

V.2  section          background:white, 1col, section_header
       badge "// The Case for the Vault"
       H2 "We Have Lost Before. We Are Losing Now." 4xl center
       text xl center
       grid 3col: card ×3
         Card 1: category:"THE PAST", heading:"The Library of Alexandria"
         Card 2: category:"THE PRESENT", heading:"38% of the Web Has Disappeared"
         Card 3: category:"THE FUTURE", heading:"What Will the Next Collapse Take?"
       footer_slot: "This is why the Vault exists." centered italic serif

V.3  section          background:secondary, 1col, section_header
       badge "// What Lives in the Vault"
       H2 "Everything That Makes Us Human" center
       text xl center
       grid 3col: card-icon ×6
         book-open / music-note / paint-brush / flask / users / star
       footer_slot: "The Vault does not judge what is worth saving." sm secondary center

V.4  section          background:primary, 1col, section_header
       badge "// A Record of Loss"
       H2 "Civilizations That Fell Silent" center
       text [precedents copy]
       ★ timeline-civilization (7 entries):
         ~3100 BCE — The First Writing — filled
         ~1250 BCE — The Bronze Age Collapse — filled
         48 BCE    — Alexandria Burns — filled
         ~1500s CE — The Mesoamerican Manuscripts — filled
         1900s CE  — Languages Going Silent — filled
         2000s–Present — The Digital Dark Age — filled
         TBD       — The Next Silence — dashed
       footer_slot: "This timeline is real. The Vault is not. The irony is intentional."

V.5  section          background:secondary, 2col 50/50, mobile:1col, section_header
       badge "// For Those Not Yet Born"
       H2 "A Child, One Thousand Years From Now" center
       Left:  ★ letter-to-future (prose / closing_line / note / disclaimer)
              Fallback: text component with rich text body
       Right: group (flex_align:center, items_align:center, stretch:true)
              text "3026" — .lai-year-bg (opacity:0.08, decorative only)

V.6  section          background:primary, 1col, section_header
       badge "// By The Numbers"
       H2 "The Vault, In Numbers" center
       "All figures are fictional. The ambition behind them is not."
       grid 4col, 2col mobile:
         ★ card-stat: "84%" / "Vault Capacity" / "16% remaining..."
         ★ card-stat: "1,000+" / "Preservation Window (Years)"
         ★ card-stat: "6" / "Archive Categories"
         ★ card-stat: "384,400 km" / "Distance to Vault"
       footer_slot: "These numbers are mocked. The design system is not."

V.7  cta              background:accent, text_align:center
       "The Vault Will Outlast Us Both."
       [long body paragraph about permanence]
       group vertical center:
         group horizontal: [button light large] + [button light outlined]
         text sm inverted: "No real donations are processed. This is a portfolio project.
                            The emotional weight, however, is entirely real."
```

### Legal Pages (all 5)
```
All share the same 2-section structure:

S1  cta                 background:primary, text_align:left, level:1
      Page-specific headings:
        /legal/terms:        "Terms of Service" / "Legally binding. In theory."
        /legal/privacy:      "Privacy Policy" / "Your data is safe. It's also not going to the Moon."
        /legal/cookies:      "Cookie Policy" / "Not the edible kind. Unfortunately."
        /legal/refunds:      "Refund Policy" / "No refunds from space. Also, we're not in space."
        /legal/jurisdiction: "Lunar Jurisdiction Clause" / "We didn't write the law. We wrote a better one."

S2  section             background:white, 1col, width:70%
      text: [last updated] sm secondary
      [H2 headings + body text, deadpan, straight-faced throughout]
      button: "Back to top" secondary href:#top
      Special notes:
        Terms:        links to /legal/jurisdiction
        Privacy:      "The Moon has no GDPR. This is intentional."
        Cookies:      "We can't afford satellites. Yet."
        Refunds:      "no refunds before lunar deployment" joke throughout
        Jurisdiction: cites Outer Space Treaty 1967 (real) + LAI Charter (fictional)
                      badge accent disclaimer at bottom
```

---

## PART VII — DRUPAL CONFIGURATION

### 7.1 URL Aliases (Pathauto)

| Content Type | Pattern |
|---|---|
| `lai_product` | `/shop/[node:title]` |
| `article` | `/blog/[node:title]` |

Manual aliases:
```
Home page node  → /home  (set as Drupal front page)
Vault node      → /vault
/shop           → Shop View
/blog           → Blog View
/faq            → FAQ node
/contact        → Contact node
/about          → About node
/leadership     → Leadership node
/careers        → Careers node
```

### 7.2 Menus

All Default Theme menus use the Drupal CMS 2.0 built-in menu system. Machine names are
authoritative and must be used in block configuration and Canvas assembly.

#### Default Theme Menus

| Menu | Machine Name | Placement | Layout | Items |
|---|---|---|---|---|
| Main navigation | `main` | Page header | Flat horizontal bar — no dropdowns | Home / Shop / Blog / About |
| Secondary navigation | `secondary` | Footer columns | Multi-column block (parent = column heading, children = links below) | See column breakdown below |
| Social | `social` | Footer social area | Icon-only links (Phosphor Icons), no text labels, open in new tab | Social media profiles |
| Footer | `footer` | Bottom utility bar | Flat slim bar below secondary nav and social icons | Cookie preferences / low-priority utility links |

**Secondary navigation column structure** (defined via parent/child menu item hierarchy):

| Column heading (parent item) | Child links |
|---|---|
| Explore | Home / Shop / Blog / About / FAQ |
| Organization | The Vault / Leadership / Careers / Contact |
| Legal | Terms / Privacy / Cookies / Refunds / Lunar Jurisdiction |

**Note:** Leadership and Careers are NOT in Main navigation. Accessible via About page
CTAs and the Secondary navigation — Organization column only.

#### Menu Description Requirements

All default Drupal CMS 2.0 menu descriptions must be replaced with user-friendly
descriptions before launch. The descriptions below replace the Drupal defaults:

| Menu | Default (Drupal CMS 2.0) | Updated Description |
|---|---|---|
| Main navigation | Site section links | Primary links to the main sections of the website |
| Secondary navigation | Site section links for content outside the main navigation | Grouped footer links organized by category (Explore, Organization, Legal) |
| Social | Social media links | Links to the organization's social media profiles and channels |
| Footer | Site information links | Low-priority utility links displayed at the bottom of every page (e.g., cookie preferences) |

### 7.3 Webforms

**`contact_form`**
- Fields: Name (req), Email (req), Message Priority (select), Message (textarea)
- Submit label: "Send Transmission"
- Inline confirmation: "Message received. Our lunar team (aka one developer) will get back to you."
- Microcopy: "No signals will be sent to space. This is a portfolio project."

**`careers_application`**
- Fields: Full Name (req), Email (req), Role of Interest, Department (select), Why the Vault? (textarea)
- Submit label: "Submit to the Vault"
- Inline confirmation: "Application received. Our team will review it as soon as we return from the Moon. (We haven't left yet.)"
- Microcopy: "No real positions are available. This is a portfolio project."

---

## PART VIII — CONTENT TO CREATE IN DRUPAL

All content is fictitious — for portfolio demonstration only. Tone: deadpan, serious delivery.

### 8.1 Shop Products (`lai_product`) — minimum 6 nodes

**Physical Goods (minimum 6):**
1. The Golden Slate — $89 — decorative replica, holds 0 bytes
2. Mission Patch Set — $35 — 5 embroidered patches
3. Lunar Archive Initiative Card — $19 — official fake membership card
4–6. Three additional (editor's discretion, maintain dry tone)

> **Note:** Archive plans are not Drupal nodes. Plan data (name, price, storage,
> features, coordinates) is hardcoded directly into `★ card-pricing` and
> `★ coordinate-display` SDC instances in Canvas.

### 8.2 Blog Posts (`article`) — minimum 6
- Categories: Mission Updates, Field Notes, Artifacts, Science (Probably)
- Each: title, category, cover image, excerpt, fictional author name + title
- Minimum 3 posts: full body with pull quotes (rendered as `blockquote` component)

### 8.3 Legal Pages — 5 nodes
Terms / Privacy / Cookies / Refunds / Lunar Jurisdiction
All body content deadpan, straight-faced. See Section 4.7 of the Drupal spec for
page-specific copy requirements (GDPR joke, refund joke, Outer Space Treaty reference).

### 8.4 Core Pages — 7 nodes
Home / The Vault / About / FAQ / Contact / Leadership / Careers
Each assembled via Canvas per the page manifest in Part VI.

---

## PART IX — INTERACTIVITY CONTRACTS

These behaviors must be implemented in child theme JS. Exact specs — not suggestions.

| Interaction | Trigger | Behavior | Duration |
|---|---|---|---|
| Plan card select | Click `card-pricing` | Border snaps to `#4DA6FF` 2px, `scale(1.03)`, blue bg tint. `★ coordinate-display` populates from `data-` attrs on card, becomes visible. | Instant |
| Product thumbnail swap | Click thumbnail | Main image src swaps. Active thumb gets `2px #4DA6FF` border. | Instant |
| FAQ accordion | Click question heading | Answer expands, accordion border → `#4DA6FF`, blue bg tint. One open at a time. | `250ms ease` |
| Webform submit | Click submit | Button text → "Transmitting…", `disabled: true`, 1.5s, then inline Drupal confirmation message appears. | 1.5s load |
| Vault tracker | Page load | CSS `@keyframes lai-fill` fires, bar fills to `--lai-fill-target` value. | `600ms ease-out` |
| Section entrance | IntersectionObserver (threshold: 0.1) | `opacity 0→1` + `translateY(16px→0)`, 60ms stagger per card | `250ms` |
| Hero type reveal | On mount | Line-by-line reveal, 80ms stagger per line | `80ms/line` |
| Navbar scroll | `window.scroll` | `box-shadow: 0 2px 8px rgba(15,23,42,0.06)` added to navbar | Instant |
| Card hover | `mouseenter` | `translateY(-4px)`, shadow deepens | `200ms` |
| Button primary hover | `mouseenter` | `background: #2F80ED`, shadow added | `150ms` |
| Input focus | `focus` | Border → `#4DA6FF`, ring: `0 0 0 3px rgba(77,166,255,0.15)` | Instant |

**Prohibited:**
- No glow pulse effects
- No rotating orbital rings
- No floating/levitating elements
- No animation longer than 400ms except hero entrance sequence

---

## PART X — ACCESSIBILITY BASELINE

All components and Canvas assemblies must meet these requirements. No exceptions.

- All interactive elements keyboard-accessible (Tab + Enter/Space)
- Visible focus rings on all inputs, buttons, and accordion triggers
- ARIA labels on icon-only buttons
- WCAG AA color contrast minimum on all text — verify `#64748B` on `#EEF2F7`
- Webform fields have associated `<label>` elements with matching `for`/`id`
- All `image` components have meaningful `alt` text; decorative images `alt=""`
- Haven `accordion`: ensure `aria-expanded` is present on trigger button
- Drupal Webform confirmation messages: verify `role="status"` for screen reader announcement
- Mobile touch targets: minimum `44px` height on all interactive elements

### Implementation Quality Gate

- All PHP code changes must pass:
  - `ddev exec vendor/bin/phpstan analyse`
  - `ddev exec vendor/bin/phpcs --standard=Drupal,DrupalPractice web/modules/custom`
- Drupal Commerce product purchases and one-time donations must remain separate when
  their checkout intent differs. Donations use `/donate`, a dedicated donation variation
  type, donation order item type, donation order type, and donation checkout flow.
- Demo Commerce content that cannot be exported as config must be managed by idempotent
  setup scripts. Rerunning the script must not duplicate products, Canvas pages, or
  donation variations.
- Payment Example is the only payment gateway permitted for this portfolio build.


*Document: Lunar Archive Initiative — CONSTITUTION.md*
*Platform: Drupal CMS 2.0 + Canvas + Haven theme + lunar_archive child theme*
*Status: Ready for implementation*
*The Vault is fictional. The build is not.*
