# Feature Specification: Website Header

**Feature Branch**: `002-website-header`  
**Created**: 2026-04-13  
**Status**: ✅ Complete (2026-04-14)  
**Input**: User description: "Header"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitor Navigates the Site via the Header (Priority: P1)

A site visitor arrives at any page and immediately sees a consistent header at the top. The header displays the site logo/name, primary navigation links, and a prominent CTA button linking to the archive plans. The visitor can identify the site, navigate to key sections, and reach the plans with a single click.

**Why this priority**: The header is the primary wayfinding element on every page. Without it, users cannot navigate the site effectively. This is the core deliverable.

**Independent Test**: Can be fully tested by visiting any page, verifying the logo, navigation links, and CTA button are visible and functional, and confirming each leads to the correct destination.

**Acceptance Scenarios**:

1. **Given** a visitor loads any page on the site, **When** the page renders, **Then** the header appears at the top with the site logo, primary navigation links, and a CTA button visible.
2. **Given** a visitor clicks a navigation link in the header, **When** the link is activated, **Then** the visitor is taken to the corresponding page and the active link is visually distinguished.
3. **Given** a visitor is on any page, **When** they view the header, **Then** the current section/page is highlighted in the navigation to indicate their location.
4. **Given** a visitor clicks the CTA button in the header, **When** the button is activated, **Then** the visitor is taken to the archive plans section.

---

### User Story 2 - Mobile Visitor Accesses Navigation from the Header (Priority: P2)

A visitor using a smartphone or tablet opens the site. The header adapts to a compact layout, showing the logo and a menu toggle button. Tapping the toggle reveals the full navigation menu. The experience feels native to mobile without requiring horizontal scrolling.

**Why this priority**: A significant portion of users visit on mobile devices. A non-responsive header would make the site unusable on small screens, directly impacting reach and usability.

**Independent Test**: Can be fully tested on a mobile viewport by verifying the collapsed menu toggle appears, tapping it opens the navigation, and all links are accessible.

**Acceptance Scenarios**:

1. **Given** a visitor opens the site on a mobile device, **When** the page renders, **Then** the header shows the logo and a menu toggle icon instead of the full navigation links and CTA button.
2. **Given** a visitor taps the menu toggle, **When** the action is triggered, **Then** the navigation menu expands to show all primary navigation links and the CTA button in a readable format.
3. **Given** the mobile menu is open and the visitor taps a navigation link, **When** the link is activated, **Then** the menu closes and the visitor is taken to the selected page.
4. **Given** the mobile menu is open and the visitor taps the close button, **When** the button is activated, **Then** the menu closes without navigating away.

---

### User Story 3 - Visitor Retains Header Access While Scrolling (Priority: P3)

A visitor scrolling down a long content page can still access the header without scrolling back to the top. The header remains accessible (sticky behavior) so navigation is always within reach.

**Why this priority**: Improves navigation convenience on content-heavy pages. Not critical for basic functionality but significantly improves the experience on archive/content pages.

**Independent Test**: Can be fully tested by scrolling a long page and confirming the header remains visible and functional throughout the scroll.

**Acceptance Scenarios**:

1. **Given** a visitor scrolls down a page that extends beyond the viewport, **When** the page scrolls past the initial header position, **Then** the header remains visible at the top of the viewport.
2. **Given** the sticky header is visible while scrolling, **When** the visitor clicks a navigation link, **Then** they are taken to the corresponding page as expected.
3. **Given** the header is sticky, **When** the visitor follows an anchor link, **Then** the targeted section is not obscured by the header (anchor targets use a `scroll-margin-top` offset equal to the header height).

---

### Edge Cases

- What happens when the navigation has too many items to fit on a single row in desktop view?
- How does the header behave on very narrow screens (below 320px width)?
- What happens when the site name/logo is unusually long?
- How does the header display on pages with a hero/banner image (transparent vs. solid background)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The header MUST appear at the top of every page across the entire site.
- **FR-002**: The header MUST display the site logo (image or text-based wordmark) that links back to the homepage.
- **FR-003**: The header MUST display the primary navigation menu with all top-level navigation links.
- **FR-004**: The header MUST visually highlight the currently active page or section in the navigation.
- **FR-004a**: The header MUST display a single CTA button that links to the archive plans, with an `arrow-right` icon.
- **FR-004b**: The CTA button MUST be visually distinct from regular navigation links (white background, accent-colored text — high contrast against the dark header).
- **FR-004c**: The header background MUST be dark (`#0F172A` — the project's inverted color token), creating visual bookend symmetry with the dark footer.
- **FR-004d**: The header MUST span the full width of the viewport as a flush bar — no floating card, no rounded corners, no top padding gap.
- **FR-004e**: Navigation links MUST render in light text against the dark background; the active link MUST be distinguished with an accent-colored (`#4DA6FF`) bottom border.
- **FR-004f**: When the user scrolls, the header MUST apply a frosted-glass treatment (`backdrop-blur` + slight transparency) and display a thin `#4DA6FF` bottom border, reinforcing the sticky state.
- **FR-005**: The header MUST adapt its layout for mobile viewports, replacing the full navigation and CTA button with a toggle-activated menu that reveals both the navigation links and the CTA button when opened.
- **FR-006**: The mobile navigation menu MUST be accessible via a clearly identifiable toggle button (e.g., hamburger icon).
- **FR-007**: The mobile navigation menu MUST open and close via the toggle button without requiring a page reload.
- **FR-008**: The header MUST remain visible (sticky) as the user scrolls down the page. Anchor targets site-wide MUST use a `scroll-margin-top` offset equal to the header height to prevent content from being obscured.
- **FR-009**: The header MUST be accessible to keyboard and screen reader users (logical tab order, ARIA labels for toggle, focus management when menu opens/closes).
- **FR-010**: The header MUST be manageable by site editors without code changes (logo and navigation links configurable via CMS).

### Key Entities

- **Site Logo**: The brand identity element (image file or text), linked to the homepage, configurable via CMS.
- **Primary Navigation**: The ordered set of top-level links displayed in the header, managed via CMS menus.
- **Navigation Item**: A single link within the primary navigation, with a label, URL, and active state.
- **CTA Button**: A prominently styled button always visible in the header, linking to the archive plans.
- **Mobile Menu**: The toggled navigation overlay/drawer shown on small viewports, containing the same links as the desktop navigation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The header is visible and functional on 100% of site pages (no page is missing the header).
- **SC-002**: Mobile visitors can open and navigate the full menu in under 3 taps/clicks from any page.
- **SC-003**: The header remains visible during scroll on all pages with content exceeding the viewport height.
- **SC-004**: The header passes WCAG 2.1 AA accessibility audit with 0 critical violations (keyboard navigation, screen reader compatibility, color contrast).
- **SC-005**: The logo and navigation links can be updated by a CMS editor without developer involvement.
- **SC-006**: The header renders correctly on viewports from 320px to 1920px wide without horizontal overflow.

## Clarifications

### Session 2026-04-13

- Q: Should the "Fund the Vault" CTA button include an icon? → A: Yes — `arrow-right` icon.
- Q: Should the mobile menu close on outside tap or close button only? → A: Close button only — align spec to existing navbar.js behavior.
- Q: How should the sticky header handle anchor link overlap? → A: CSS `scroll-margin-top` offset equal to header height on anchor targets.
- Design decision: Dark (`#0F172A`) full-width header with frosted-glass scroll state, accent bottom border on scroll, light-variant CTA, and accent-underline active nav state — all five design suggestions applied.

### Session 2026-04-14 — Implementation deviations

- Sticky rule moved to `header[role="banner"]` (not `.region-header`) — `.region-header` is the same height as its child `.navbar`, so `position: sticky` on the child has no effect. The `<header>` element wraps the full region and is taller than the viewport, making sticky work correctly.
- Scroll state changed from `border-b border-[#4DA6FF]/40` to box-shadow — user preferred depth shadow over accent border; final: `shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md bg-[#0F172A]/92`.
- Active nav state uses a no-layout-shift border pattern: `border-b-2 border-l-2 border-transparent` base on all links; only color changes on active/hover (no width change). Desktop shows bottom border; mobile shows left border.
- CTA button placed inside `{% block links %}` as default slot content — Canvas XB treats blocks as slots; default content must live inside the block for Canvas overrides to work correctly.
- Visual polish: subtle `border-b border-white/[0.06]` on navbar; logo right-border separator; logo `md:h-14`; active link `drop-shadow` glow; CTA ambient hover glow; nav `text-sm md:text-base font-medium tracking-[0.08em]`.

## Assumptions

- The primary navigation is managed through the existing CMS menu system (no custom navigation data structure required).
- The site logo asset (image or SVG) will be provided by the project or configured by an editor; this feature covers the display mechanism, not logo design.
- The header does not include secondary elements such as a search bar, language switcher, or user account links in this iteration — those are out of scope for v1.
- The CTA button label ("Fund the Vault"), target URL (`/shop#plans`), and icon (`arrow-right`) are fixed; the button is not configurable by editors in v1.
- On mobile, the CTA button is hidden in the collapsed header and only visible inside the open mobile menu.
- The header uses the existing theme color palette exclusively: `#0F172A` (inverted), `#4DA6FF` (primary/accent), and white — all locked tokens in `LUNAR_ARCHIVE_INITIATIVE.md` Part III. No new design tokens are introduced.
- The sticky behavior applies on all page types; exceptions (e.g., transparent header on homepage hero) are out of scope for v1.
- Navigation supports a single level of top-level links for v1; dropdown/mega-menu sub-navigation is out of scope.
