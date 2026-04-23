# Feature Specification: Blog Canvas Templates

**Feature Branch**: `006-blog-canvas-templates`  
**Created**: 2026-04-22  
**Status**: Draft  
**Input**: User description: "Now we are going to configure the blog. We already have the content type Blog Post (blog) with the fields: field_content, field_description, field_featured_image and field_tags, and seo fields. We need to implement the Canvas Template for the Full Content and the Card display mode."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read a Full Blog Post (Priority: P1)

A site visitor navigates to a blog post URL and sees the full article rendered attractively: featured image, title, description, body content, and tag list — all in a cohesive layout that matches the site's design system.

**Why this priority**: This is the primary purpose of the blog — delivering article content to readers. Without it, no content value is delivered.

**Independent Test**: Can be fully tested by visiting a published blog post URL and verifying all fields render correctly, delivering a complete reading experience.

**Acceptance Scenarios**:

1. **Given** a published blog post with all fields filled, **When** a visitor navigates to its URL, **Then** the page displays the featured image, title, description, full body content, and tag list in order.
2. **Given** a published blog post with no featured image, **When** a visitor views it, **Then** the page renders gracefully without an image placeholder or broken layout.
3. **Given** a blog post with no tags, **When** a visitor views it, **Then** the tag section is hidden and no empty list is shown.
4. **Given** a blog post with SEO fields set, **When** a search engine or social platform fetches the page, **Then** the correct meta title, description, and image are returned.

---

### User Story 2 - Browse Blog Posts as Cards (Priority: P2)

A site visitor browses a blog listing page and sees each blog post presented as a visual card with its featured image, title, description snippet, and tags — enabling quick scanning and navigation to full articles.

**Why this priority**: The card layout is essential for surfacing content across the site (listing pages, related content, featured sections) and directly drives engagement with individual posts.

**Independent Test**: Can be tested independently by rendering a collection of blog posts in card format on a listing or demo page, verifying each card displays the correct fields and links to the full post.

**Acceptance Scenarios**:

1. **Given** a list of published blog posts, **When** the card display mode is rendered, **Then** each card shows the featured image, title, description, and tags.
2. **Given** a blog post card, **When** a visitor clicks it, **Then** they are taken to the full blog post page.
3. **Given** a blog post with no featured image, **When** displayed as a card, **Then** the card renders without breaking — either with a fallback visual or gracefully without an image area.
4. **Given** a blog post with a long title or description, **When** displayed as a card, **Then** text truncates cleanly without overflowing or breaking the card layout.

---

### User Story 3 - Editor Customises Templates via Canvas (Priority: P3)

A site editor opens a blog post or a listing page in the Canvas Experience Builder and can assign or adjust the Canvas Template for the full-content and card display modes — changing slot content or layout without writing code.

**Why this priority**: Canvas editability is the platform's core value proposition for editors. Without it, the templates are static and editors cannot adapt content presentation to campaigns or editorial needs.

**Independent Test**: Can be tested by opening Canvas XB with a blog post and verifying that the registered templates appear as selectable options and that slot overrides persist on save.

**Acceptance Scenarios**:

1. **Given** an editor is in Canvas XB on a blog post, **When** they view available display templates, **Then** the Full Content template is listed and selectable.
2. **Given** an editor is in Canvas XB on a listing or block context, **When** they view card display options, **Then** the Card template is listed and selectable.
3. **Given** an editor overrides a Canvas slot (e.g., the CTA or tag area) in the Full Content template, **When** the page is published and viewed, **Then** the override renders instead of the default slot content.

---

### Edge Cases

- What happens when `field_featured_image` is null — does the full-content page and card each degrade gracefully?
- What happens when `field_tags` is empty — is the tag section/slot hidden without leaving whitespace?
- What happens when `field_description` is absent — does the card still display title and image without a broken gap?
- How does the card handle extremely long tag lists — does it wrap or truncate?
- What happens when a blog post is unpublished — does it disappear from card listings correctly?

## Clarifications

### Session 2026-04-22

- Q: How should the card display mode expose `field_tags`? → A: Add a `tags: array` prop to the `card` SDC and render it via the existing `tag-list` component inside `card.twig` (Option A).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a Canvas Template for the Blog Post Full Content display that renders `field_featured_image`, title, `field_description`, `field_content`, and `field_tags`.
- **FR-002**: The system MUST provide a Canvas Template for the Blog Post Card display mode that renders `field_featured_image`, title, `field_description`, and `field_tags` in a compact card layout. The `card` SDC MUST be extended with a `tags` array prop, rendered internally via the `tag-list` component.
- **FR-003**: Both templates MUST integrate with Canvas Experience Builder as selectable, editor-overridable templates using SDC slots.
- **FR-004**: The Full Content template MUST expose meaningful Canvas slots so editors can override regions (e.g., header, tags, body) without code changes.
- **FR-005**: The Card template MUST expose at minimum a slot for the card body or CTA area to support Canvas overrides.
- **FR-006**: Both templates MUST guard against null field values — no field renders a broken element when its value is absent.
- **FR-007**: The Card template MUST link to the full blog post URL.
- **FR-008**: The Full Content template MUST support SEO metadata fields so search engines and social platforms receive correct meta tags.
- **FR-009**: Both templates MUST be styled using the site design system (design tokens, typography scale, and component patterns established in Feature 004).
- **FR-010**: Tag lists MUST be hidden when `field_tags` is empty rather than rendering an empty container.

### Key Entities

- **Blog Post**: The `blog` content type with fields `field_content` (rich text body), `field_description` (summary/teaser text), `field_featured_image` (media entity reference), `field_tags` (taxonomy term reference, multi-value), and SEO fields. Already exists in the system.
- **Canvas Template (Full Content)**: The presentation layer for viewing a complete blog post article. Registers with Canvas XB and provides editor-accessible slots.
- **Canvas Template (Card)**: The compact presentation layer for listing contexts. Registers with Canvas XB and links to the full post. Tags are rendered via a `tags` array prop on the extended `card` SDC, not via a Canvas slot.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All five blog post fields (featured image, title, description, content, tags) render correctly on the full-content page for 100% of posts with complete data.
- **SC-002**: Cards display the correct four fields (featured image, title, description, tags) and navigate to the correct full post for every card in a listing.
- **SC-003**: Both templates render without visual errors or layout breaks when any optional field (featured image, description, tags) is absent.
- **SC-004**: Both templates appear as selectable options in Canvas Experience Builder and accept slot overrides that persist after publish.
- **SC-005**: Full blog post pages return correct SEO meta tags (title, description, image) for all posts with SEO fields configured.
- **SC-006**: Automated end-to-end tests cover the full-content render, card render, null-field edge cases, and Canvas template selection — all passing before merge.

## Assumptions

- The `blog` content type and all listed fields already exist in the Drupal database and config; no new content type or field configuration is required.
- The Canvas Experience Builder and its SDC block/template registration mechanism are already installed and operational on the site.
- Display modes for the Blog Post content type (Full Content, Card) will be configured or confirmed to exist in Drupal display mode config; if they do not exist, they will be created as part of this feature.
- The card display mode will be used in listing contexts (views, blocks) — the listing view or block itself is out of scope for this feature; only the card template component is in scope.
- Styling follows the design tokens and component patterns from Feature 004 (Design System); no new design tokens are introduced.
- The featured image field references a Drupal media entity; the template will render the processed image URL, not the raw entity object.
- SEO meta tag output is handled by an existing SEO/metatag module already configured on the site; this feature configures the field mappings, not the module itself.
