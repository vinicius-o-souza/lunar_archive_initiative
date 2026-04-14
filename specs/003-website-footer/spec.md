# Feature Specification: Website Footer

**Feature Branch**: `003-website-footer`
**Created**: 2026-04-14
**Status**: Draft
**Input**: User description: "Footer — Canvas-assembled dark footer with site branding, disclaimer, social menu, webform email signup, secondary navigation columns, and utility bar."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Visitor Discovers Site Identity and Subscribes for Updates (Priority: P1)

A visitor reaching the bottom of any page encounters the footer's primary column: the site logo and a short organisation tagline ground the brand, a brief disclaimer text signals the project's fictional nature, and an email subscription form lets them opt in for updates. Social media icon links allow immediate connection on external platforms.

**Why this priority**: The branding column and email form are the footer's primary conversion touchpoint. They deliver brand identity, build an audience, and link to social channels — all in one glanceable block. Without this, the footer has no interactive value.

**Independent Test**: Visit any page, scroll to the footer — logo is visible and links to the homepage, disclaimer text is present, email form accepts input and can be submitted, social icon links are present with accessible labels and open in new tabs.

**Acceptance Scenarios**:

1. **Given** a visitor loads any page, **When** they scroll to the footer, **Then** the site logo is visible and linked to the homepage.
2. **Given** a visitor views the footer, **When** they read the first column, **Then** a short organisation description and disclaimer text are visible below the logo.
3. **Given** a visitor wants to stay informed, **When** they enter their email address and submit the form, **Then** an inline confirmation message replaces the form in the same area without navigating away from the page.
4. **Given** a visitor wants to follow on social media, **When** they click a social icon link, **Then** the link opens the correct platform in a new browser tab.
5. **Given** a visitor uses a screen reader, **When** they encounter a social icon link, **Then** the link has a descriptive accessible label (not just an icon).

---

### User Story 2 — Visitor Navigates to Secondary Pages via Footer Columns (Priority: P2)

A visitor who did not find a page via the header, or who has reached the bottom of a content page, can navigate the full site structure through the footer's secondary navigation. Three labelled columns — Mission, Get Involved, and Legal — organise all secondary destinations. Column headings are visual labels only (not links); child items are clickable links.

**Why this priority**: The footer navigation is the site's secondary wayfinding layer. Many visitors deliberately scan the footer to find legal pages, contact, or deeper content sections. Without it, those pages are effectively hidden.

**Independent Test**: Visit any page, scroll to footer — three column headings visible (non-linked), child links under each heading navigate correctly to the target pages.

**Acceptance Scenarios**:

1. **Given** a visitor views the footer, **When** they look at the secondary navigation area, **Then** they see three column headings: "Mission", "Get Involved", and "Legal".
2. **Given** a visitor reads the column headings, **When** they try to click one, **Then** the heading is not a link — it is a non-interactive label.
3. **Given** a visitor wants to reach a secondary page (e.g. About, Contact, Privacy Policy), **When** they click the corresponding child link, **Then** they are taken to the correct page.
4. **Given** a visitor navigates via keyboard, **When** they Tab through the footer links, **Then** each child link is reachable and activatable with Enter.

---

### User Story 3 — Visitor Reads Legal Information and Identifies the Project as Fictional (Priority: P3)

A visitor reaching the utility bar at the very bottom sees the copyright line, utility links (cookie preferences), and a prominent "PORTFOLIO PROJECT · NOT REAL" disclaimer badge. This fulfils the mandatory disclaimer placement required by Principle IV and sets clear expectations about the project's fictional nature.

**Why this priority**: The disclaimer badge is a non-negotiable content requirement. The utility bar also houses cookie and privacy utility links. Both must be present and legible, but they are passive — visitors read rather than interact with them.

**Independent Test**: Visit any page, scroll to footer utility bar — copyright text visible, "THIS IS A FICTITIOUS PROJECT FOR PORTFOLIO PURPOSES" text present, "PORTFOLIO PROJECT · NOT REAL" badge visible as a distinct visual element.

**Acceptance Scenarios**:

1. **Given** a visitor reaches the bottom of any page, **When** they view the utility bar, **Then** a copyright line is visible on the left side.
2. **Given** a visitor reads the utility bar, **When** they look at the right side, **Then** a disclaimer badge reading "PORTFOLIO PROJECT · NOT REAL" is clearly visible and visually distinct from body text.
3. **Given** a visitor wants to manage cookie preferences, **When** they look at the utility bar, **Then** a "Cookie Preferences" link is present and reachable via keyboard.
4. **Given** a visitor uses assistive technology, **When** the page is read aloud, **Then** the disclaimer badge text is included in the reading order.

---

### Edge Cases

- What happens when the email form is submitted with an invalid address (e.g. missing `@`)?
- How does the footer render on very narrow screens (below 375px)?
- What if the social menu has no items configured — does the social section hide gracefully?
- What if one secondary navigation column has more items than the others — do columns align cleanly?
- How does the footer look when the Drupal admin toolbar is active (no offset or overlap issues)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The footer MUST appear on every page of the site, flush to the bottom of the page content.
- **FR-002**: The `footer_first` slot MUST display, stacked vertically: site logo (linked to homepage), organisation tagline and disclaimer text, email subscription webform, social media icon links — in this order.
- **FR-003**: The email subscription webform MUST accept a valid email address and display an inline confirmation message within the form area after a successful submission — replacing the form without navigating away from the page.
- **FR-004**: Social icon links MUST open in a new tab with `rel="noopener"` and each MUST have a descriptive accessible label readable by screen readers.
- **FR-005**: The `footer_last` slot MUST display the secondary navigation as a multi-column layout with three column group headings: **Mission**, **Get Involved**, and **Legal**. On mobile, all three columns MUST stack vertically as a flat list — all headings and child links always visible, with no accordion or toggle interaction.
- **FR-006**: Secondary navigation column headings MUST be rendered as non-interactive labels — not links.
- **FR-007**: Secondary navigation child items MUST be rendered as links and navigate to the correct destination pages.
- **FR-008**: The `footer_utility_first` slot MUST display the footer utility menu, including at minimum a "Cookie Preferences" link.
- **FR-009**: The `footer_utility_last` slot MUST display the fictitious project disclaimer badge — a visually distinct element with the text "PORTFOLIO PROJECT · NOT REAL".
- **FR-010**: The footer background MUST be dark (`#0F172A`) to create visual bookend symmetry with the header.
- **FR-011**: The footer MUST be fully keyboard-navigable — all interactive elements reachable via Tab and activatable via Enter/Space.
- **FR-012**: All mobile touch targets (links, form submit) MUST be a minimum of 44px in height.
- **FR-013**: All footer menus, the webform, and the disclaimer badge MUST be manageable by a CMS editor via Canvas without code changes.
- **FR-014**: Disabled or unpublished menu items MUST NOT appear in any footer navigation area.

### Key Entities

- **Site Branding**: The logo image (or wordmark) and site name, linking to the homepage — sourced from the system branding block.
- **Organisation Tagline**: Short descriptive text below the logo summarising the project's fictional mission. Static copy in the Canvas assembly.
- **Disclaimer Text**: Short inline disclaimer near the webform (e.g. "Get updates about a project that doesn't exist."). Static copy in the Canvas assembly.
- **Email Webform**: The existing `newsletter_signup` Drupal Webform — a single-field (email) form accepting newsletter subscriptions, with inline confirmation on submit. No new webform creation required.
- **Social Menu**: The "Social" menu rendered as icon-only links to external platforms (LinkedIn, GitHub), with accessible labels.
- **Secondary Navigation**: The "Secondary navigation" menu rendered as a three-column block with non-linked headings and linked child items.
- **Footer Menu**: The "Footer" utility menu rendered as a flat list of links in the utility bar.
- **Disclaimer Badge**: A visually distinct pill or badge element displaying "PORTFOLIO PROJECT · NOT REAL" — placed and managed by a CMS editor via Canvas in the `footer_utility_last` slot.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The footer is visible and structurally complete on 100% of site pages — no page is missing any of the four slot areas.
- **SC-002**: A visitor can reach any secondary navigation destination via the footer within 2 interactions from any page.
- **SC-003**: The email subscription form can be completed and submitted in under 30 seconds by a first-time visitor.
- **SC-004**: The footer passes WCAG 2.1 AA audit with 0 critical violations — all links labelled, minimum 44px touch targets, keyboard-navigable, sufficient colour contrast on the dark background.
- **SC-005**: All four footer slots render correctly and without horizontal overflow on viewports from 375px to 1920px wide.
- **SC-006**: The fictitious disclaimer badge is visible to 100% of visitors on every page (Principle IV compliance).
- **SC-007**: CMS editors can update any footer menu (secondary, social, footer utility) and the webform without developer involvement.

## Design Direction

The footer is the site's dark bookend — architecturally matching the header's `#0F172A` background for full visual symmetry.

**Layout — two zones:**

**Zone 1 — Main body (two-column grid):**
- Left (`footer_first`, ~40% width): Vertically stacked — logo → organisation tagline + disclaimer text → email form (pill-shaped input + accent arrow-button) → social icon row with luminous hover glow matching the navbar active style. Compact and left-aligned with generous vertical spacing between elements.
- Right (`footer_last`, ~60% width): Three equal columns of secondary links spread to fill available width. Column headings in `uppercase tracking-widest text-xs` (matching the navbar label style, instrument-panel feel). Child links in muted foreground with a subtle hover underline. Minimum 44px touch targets on all links.

**Zone 2 — Utility bar:**
- Full-width thin border separator above (matching the navbar's subtle border aesthetic).
- Left (`footer_utility_first`): Copyright line + flat utility links in small text.
- Right (`footer_utility_last`): "PORTFOLIO PROJECT · NOT REAL" pill badge with a small accent-coloured dot — visually calling back to the header's CTA accent colour (`#4DA6FF`), making the badge feel like a status indicator rather than a warning.

**What makes it distinctive:** The social icon links use the same luminous glow on hover as the navbar active links. The email form's pill input + accent submit button echoes the "Fund the Vault" CTA button shape. The three-column nav uses the same `tracking-widest uppercase` instrument-panel typography as the navbar labels — creating a cohesive typographic system top to bottom.

**Mobile:** The two-column layout stacks vertically — branding/form first, secondary nav columns below. On mobile, all three secondary nav columns render as a flat stacked list: all headings and child links are always visible with no toggle or accordion interaction required.

## Clarifications

### Session 2026-04-14

- Q: How should the secondary navigation columns render on mobile — flat stacked list or accordion? → A: Flat stacked list — all column headings and child links always visible on mobile, no toggle or JS interaction required.
- Q: Should the email subscription webform be newly created or reuse an existing one? → A: Reuse the existing `newsletter_signup` webform — no new webform creation required.
- Q: How should the webform display confirmation after submission — inline replacement, redirect, or status banner? → A: Inline — the form area is replaced by a short confirmation message without navigating away from the page.
- Correction: The "PORTFOLIO PROJECT · NOT REAL" disclaimer badge is CMS-managed via Canvas in the `footer_utility_last` slot — not hardcoded static copy.

## Assumptions

- The social menu (`social`), secondary navigation (`secondary`), and footer utility menu (`footer`) are already configured in the CMS from `001-website-navigations`. This feature covers the footer's visual presentation of those menus, not their content.
- The `newsletter_signup` webform already exists in the CMS — this feature places it into the footer Canvas assembly. No new webform creation or configuration is required. No third-party email service integration in v1.
- The "PORTFOLIO PROJECT · NOT REAL" badge is placed and managed by a CMS editor via Canvas in the `footer_utility_last` slot — it is CMS-editable content, not hardcoded.
- The organisation tagline and inline disclaimer text are static copy in the Canvas assembly — not CMS-managed fields in v1.
- The existing footer component (`footer.twig`) slot structure is used as-is. No structural changes to the SDC are required.
- The footer does not include a search bar, language switcher, or back-to-top button in v1.
- The footer component's current `bg-primary` background token will need to be overridden to output `#0F172A` — this is a theme-level decision to be resolved in planning.
