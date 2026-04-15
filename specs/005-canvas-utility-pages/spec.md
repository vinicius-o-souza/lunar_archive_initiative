# Feature Specification: Canvas Utility Pages

**Feature Branch**: `005-canvas-utility-pages`  
**Created**: 2026-04-15  
**Status**: Draft  
**Input**: User description: "Utility pages. Now we are going to implement the Canvas Templates for the Utility Pages."

## Clarifications

### Session 2026-04-15

- Q: Which specific Canvas page templates should be built for this feature? → A: One single template serving all utility page types (Legal, Cookie Preferences, Contact, etc.), defined in `canvas.content_template.node.page.full.yml`.
- Q: What fields does the Utility Page content type expose? → A: Fields are already defined in config/sync — `field_content` (Canvas layout body), `field_description` (text summary), `field_featured_image` (media), `field_tags` (taxonomy), plus SEO fields (`field_seo_title`, `field_seo_description`, `field_seo_image`, `field_seo_analysis`). No new fields need to be created.
- Q: Should 404/403 error pages be built here? → A: No — 404 and 403 pages will be Canvas Pages (a different content type), not Utility Pages. They are out of scope for this feature.
- Q: What accessibility conformance level should utility pages meet? → A: WCAG 2.1 AA.

### Session 2026-04-15 (continued)

- Q: Should content editors publish utility pages directly or go through a draft review first? → A: Direct publish — editors transition Draft → Published in one step without a review queue.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Content Editor Creates a Utility Page via Canvas (Priority: P1)

A content editor opens the Canvas Experience Builder and selects the utility page template. The template provides a ready-to-use starting layout that matches the site's design system and covers all utility page types (Legal, Cookie Preferences, Contact, etc.), which the editor can populate or adjust without needing developer assistance.

**Why this priority**: Canvas templates are the primary stated goal of this feature. Editors should be able to build new utility pages independently using provided templates.

**Independent Test**: Can be fully tested by logging in as a content editor, opening Canvas, selecting a utility page template, filling in the content slots, and publishing the page without developer involvement.

**Acceptance Scenarios**:

1. **Given** a content editor opens Canvas, **When** they browse available templates, **Then** the unified utility page template is available and selectable.
2. **Given** a content editor selects a utility page template, **When** the template loads, **Then** it displays a pre-structured layout using the site's design tokens with editable content slots.
3. **Given** a content editor fills in all required slots, **When** they publish the page, **Then** it is publicly accessible and visually consistent with the rest of the site.
4. **Given** a Canvas template slot contains rich text, **When** the editor updates the content, **Then** the change is reflected on the live page without additional developer work.

---

### Edge Cases

- What happens when a utility page template is published without any content slots filled?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Canvas Experience Builder MUST expose one unified utility page template (defined in `canvas.content_template.node.page.full.yml`) that editors can use to scaffold any utility page type (Legal, Cookie Preferences, Contact, etc.).
- **FR-002**: The Canvas utility page template MUST use the site's established design tokens and layout conventions so published pages are visually consistent with the rest of the site.
- **FR-003**: The Canvas utility page template MUST expose the existing `field_content` field as the primary editable Canvas layout area; no new fields are to be created as part of this feature.
- **FR-004**: Content editors MUST be able to transition a utility page node from Draft to Published in a single step, without requiring a review state, using the existing `basic_editorial` content moderation workflow.
- **FR-005**: All utility pages MUST be fully responsive and render correctly on mobile, tablet, and desktop viewports.

### Key Entities

- **Utility Page**: A content page serving a functional or legal role (e.g., Legal, Terms and Conditions, Cookie Preferences, Contact, About). Fields are already defined in the CMS: title (node title), `field_content` (Canvas layout body), `field_description` (text summary), `field_featured_image` (media), `field_tags` (taxonomy — rendered as a row of badges by the `tag-list` SDC), and SEO fields (`field_seo_title`, `field_seo_description`, `field_seo_image`, `field_seo_analysis`). No new fields are required.
- **Canvas Template**: The single pre-configured page layout available in Canvas Experience Builder for utility pages, defined in `canvas.content_template.node.page.full.yml`. Contains slot definitions, layout structure, and default design-token-based styling. Serves all utility page types.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A content editor can create and publish a utility page using a Canvas template in under 10 minutes without developer assistance, including the Draft → Published moderation transition.
- **SC-002**: All utility pages score 100% on visual consistency checks (use of design tokens, typography, color) against the established design system.
- **SC-003**: All utility pages conform to WCAG 2.1 AA — fully keyboard-navigable, sufficient color contrast, and readable with a screen reader.
- **SC-004**: Playwright end-to-end tests cover at least one Canvas-built utility page creation and publication flow, and pass on every commit.

## Assumptions

- Utility pages in scope are any content pages built from the single Canvas template (e.g., Legal, Terms and Conditions, Cookie Preferences, Contact). Error pages (404, 403) and search results are explicitly out of scope.
- The site's header and footer components (features 001–003) are already implemented and stable; utility pages will reuse them without modification.
- The Canvas Experience Builder is already installed and functional in the project; this feature adds new templates to it rather than configuring Canvas itself.
- The `page` content type and all its fields (`field_content`, `field_description`, `field_featured_image`, `field_tags`, SEO fields) are already defined in `config/sync`; this feature does not create or modify any field definitions.
- Content editors have basic familiarity with Canvas but no knowledge of code or design systems.
- No custom authentication or role management is being introduced; existing CMS permission levels apply.
- The `page` bundle is under the `basic_editorial` content moderation workflow (default state: Draft). Editors publish directly via Draft → Published; no intermediate review state is required.
