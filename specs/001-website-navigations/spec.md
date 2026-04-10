# Feature Specification: Create Website Navigations

**Feature Branch**: `001-website-navigations`
**Created**: 2026-04-10
**Status**: Draft
**Input**: User description: "I want to create the navigations for the Website. We have two types of navigations, the navigation for the Admin Theme and for the Default Theme that the end user will see. The Drupal CMS 2.0 comes with the menus pasted at the end."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Main Navigation in the Header (Priority: P1)

A website visitor uses the Main Navigation displayed in the page header to move between the primary sections of the Lunar Archive Initiative website. The navigation is a flat, horizontal bar of top-level links. There are no dropdowns — each item is a direct link to a section. On smaller screens the bar collapses into a mobile-friendly menu.

**Why this priority**: The header navigation is the first and most visible wayfinding element on every page. Without it, visitors cannot orient themselves or reach any section of the site.

**Independent Test**: Can be fully tested by visiting the site as an anonymous visitor and verifying that the header shows a flat horizontal list of links, each leading to the correct page, and that the current page is visually highlighted.

**Acceptance Scenarios**:

1. **Given** a visitor lands on any page of the website, **When** they look at the header, **Then** they see the Main Navigation as a flat horizontal list of top-level links with correct labels and working destinations.
2. **Given** a visitor is on a specific page, **When** they look at the Main Navigation, **Then** the link corresponding to the current page or section is visually highlighted.
3. **Given** a visitor is browsing on a mobile device, **When** they open the navigation menu, **Then** all Main Navigation links are accessible and usable.
4. **Given** a visitor clicks a Main Navigation link, **Then** they are taken directly to that section with no intermediate dropdown or sub-menu.

---

### User Story 2 - Administrator Navigation in the Admin Theme (Priority: P2)

A site administrator logs in and uses the Admin Theme navigation to manage content, configuration, and users. The admin navigation should expose all necessary Drupal administrative sections in a clear and organized way, aligned with the menus provided by Drupal CMS 2.0.

**Why this priority**: Admin navigation is critical for content management workflows but only affects authenticated administrators, making it second in priority to end-user experience.

**Independent Test**: Can be fully tested by logging in as an administrator and verifying that the admin navigation displays correctly, with all expected sections accessible and functional.

**Acceptance Scenarios**:

1. **Given** an administrator is logged in, **When** they view the Admin Theme, **Then** they see the full administrative navigation menu with all sections properly organized.
2. **Given** an administrator navigates to a content management section, **When** they use the admin menu, **Then** they can reach all content types, configuration pages, and user management areas.
3. **Given** an administrator is on any admin page, **When** they use the navigation, **Then** they can always navigate back to the dashboard or switch between admin sections without losing context.
4. **Given** a user without admin permissions is logged in, **When** they view the site, **Then** they do not see admin navigation items they do not have access to.

---

### User Story 3 - Secondary Navigation in the Footer (Priority: P3)

A website visitor scrolls to the footer and finds the Secondary Navigation, a multi-column block where links are grouped under category headings (e.g., EXPLORE, ORGANIZATION, LEGAL). Each column heading is a parent menu item, and the links listed beneath it are its children. This gives visitors a structured overview of the site and quick access to pages outside the main navigation.

**Why this priority**: The footer navigation reinforces discoverability and provides a secondary wayfinding path, but the site remains usable with only the header and bottom-bar navigation in place.

**Independent Test**: Can be fully tested by scrolling to the footer and verifying that the Secondary Navigation renders as multiple columns, each with a visible heading and a list of child links beneath it, all leading to the correct destinations.

**Acceptance Scenarios**:

1. **Given** a visitor scrolls to the footer, **When** they look at the Secondary Navigation, **Then** they see multiple columns, each with a category heading and a list of child links below it.
2. **Given** a visitor clicks a child link in the Secondary Navigation, **Then** they are taken to the correct page.
3. **Given** a content editor adds a new child link under an existing category in the CMS, **When** a visitor views the footer, **Then** the new link appears under the correct column heading.

---

### User Story 4 - Social Links in the Footer First Column (Priority: P4)

A website visitor finds the Social Links menu at the bottom of the footer's first column, below the newsletter subscription button. Each item represents one of the organization's social media profiles and is displayed as a recognizable icon (e.g., a platform logo) rather than a text label. Clicking an icon opens the corresponding social media profile.

**Why this priority**: Social links build community engagement and are standard on modern websites, but their absence does not prevent visitors from using the site.

**Independent Test**: Can be fully tested by locating the social icons at the end of the footer's first column and verifying that each icon matches its platform, is visually recognizable, and navigates to the correct external profile.

**Acceptance Scenarios**:

1. **Given** a visitor views the footer, **When** they look at the bottom of the first column (below the newsletter button), **Then** they see exactly two social media icons — LinkedIn and GitHub — with no visible text labels.
2. **Given** a visitor clicks a social media icon, **Then** they are taken to the correct external social media profile, opening in a new tab.
3. **Given** a content editor adds or removes a social link in the CMS, **When** a visitor views the footer, **Then** the social icons reflect the updated list.

---

### User Story 5 - Footer Menu at the Bottom of the Page (Priority: P5)

A website visitor finds the Footer menu as a slim bar at the very bottom of the page (below the Secondary Navigation). It contains low-priority links such as cookie preference settings, legal notices, or other utility items that do not belong in the main or secondary navigation.

**Why this priority**: The Footer menu serves a compliance and utility purpose (e.g., cookie consent, privacy links) and is expected on production sites, but it has the least impact on the core browsing experience compared to the other three menus.

**Independent Test**: Can be fully tested by scrolling to the very bottom of any page and verifying that the Footer menu links are present, correctly labeled, and functional.

**Acceptance Scenarios**:

1. **Given** a visitor reaches the very bottom of any page, **When** they look at the Footer menu, **Then** they see a flat list of low-priority utility links.
2. **Given** a visitor clicks the cookie preferences link in the Footer menu, **Then** they can manage their cookie consent settings.
3. **Given** a content editor adds or removes a link in the Footer menu via the CMS, **When** a visitor views the page, **Then** the footer reflects the updated links.

---

### Edge Cases

- When a navigation menu item points to a page that has been unpublished or deleted, Drupal's access check removes the link from the rendered menu automatically — it is never shown to visitors.
- How does the navigation behave if a menu item is disabled in the CMS but the route still exists?
- If a Secondary Navigation parent category has no child links, the entire column is hidden — the heading is not rendered.
- How does the Admin Theme navigation adapt if a module providing a specific admin section is uninstalled?
- What is shown in the navigation for users with partial permissions (e.g., editors who can manage content but not site configuration)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Default Theme MUST use exactly four menus: Main Navigation (header), Secondary Navigation (footer columns), Social (footer social icons), and Footer (bottom bar).
- **FR-002**: The Main Navigation MUST be displayed in the page header as a flat, horizontal list of top-level links with no dropdowns or sub-menus.
- **FR-003**: The Main Navigation MUST visually indicate the currently active page or section.
- **FR-004**: The Main Navigation MUST be responsive: on smaller screens it MUST collapse into a mobile-friendly menu (e.g., hamburger toggle).
- **FR-005**: The Secondary Navigation MUST be displayed in the footer as a multi-column block where each column represents a parent menu item (category heading) and lists its child links below it.
- **FR-006**: The Secondary Navigation MUST support at least one level of hierarchy (parent category heading with child links). A parent category with no child links MUST NOT be rendered.
- **FR-007**: The Social menu MUST be placed at the end of the footer's first column (below the newsletter subscription button), as a set of icons — one per social media platform — with no visible text labels.
- **FR-007a**: Each Social menu item MUST display the recognizable icon of its social media platform instead of a text link.
- **FR-007b**: Social media links MUST open in a new browser tab.
- **FR-008**: The Footer menu MUST be displayed as a flat, slim bar at the very bottom of the page, below the Secondary Navigation, containing low-priority utility links (e.g., cookie preferences, legal notices).
- **FR-009**: The system MUST provide a dedicated navigation menu for the Admin Theme (Gin) that exposes all administrative sections available to the logged-in administrator's role.
- **FR-010**: Navigation menus MUST use the Drupal CMS 2.0 built-in menu system, mapping each navigation region to its corresponding Drupal menu machine name.
- **FR-011**: Navigation items MUST only be visible to users who have permission to access the linked content or administrative section. Links pointing to unpublished or deleted content MUST be hidden automatically — they MUST NOT render as broken links.
- **FR-012**: Menu items and their labels MUST be manageable through the Drupal administrative interface without requiring code changes.
- **FR-013**: The default Drupal CMS 2.0 description for each menu MUST be replaced with a clear, user-friendly description that communicates the menu's purpose to site editors and administrators in plain language.

### Key Entities

- **Menu**: A named collection of navigation links with a machine name and a human-readable label (e.g., "Main navigation", "Administration", "Footer", "Account menu"). Managed through the Drupal menu system.
- **Menu Item (Menu Link)**: An individual navigation entry within a menu, containing a title, URL or route, weight (display order), parent link (for hierarchy), and enabled/disabled status.
- **Menu Region**: A designated area in a theme where a menu block is placed (e.g., header, footer, sidebar). Defined by the theme and wired to a specific menu via block configuration.
- **Role/Permission**: Determines which menu items and admin sections are visible to a given user based on their assigned Drupal roles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All primary navigation links in the Default Theme lead to the correct destination pages with zero broken links at launch.
- **SC-002**: All administrative navigation links in the Admin Theme are accessible to users with the appropriate role and inaccessible to users without it — 100% permission accuracy.
- **SC-003**: End users can reach any main section of the website within 2 navigation actions from the homepage.
- **SC-004**: Navigation menus display correctly and are fully usable on screen widths from 320px to 1920px without horizontal scrolling or content overflow.
- **SC-005**: Content editors can add, reorder, or disable menu items through the CMS interface without developer intervention.
- **SC-006**: The active menu item is visually distinguishable from inactive items in 100% of tested page visits.

## Assumptions

- Drupal CMS 2.0 ships with the following menus. The four marked as **Default Theme** are in scope for this feature. The remaining menus are administration menus outside the scope of this feature.

  | Menu | Machine Name | Default Description (Drupal CMS 2.0) | Scope |
  |------|--------------|---------------------------------------|-------|
  | Footer | `footer` | Site information links | **Default Theme** |
  | Main navigation | `main` | Site section links | **Default Theme** |
  | Secondary navigation | `secondary` | Site section links for content outside the main navigation | **Default Theme** |
  | Social | `social` | Social media links | **Default Theme** |
  | Administration | `admin` | Administrative task links | Out of scope |
  | Content | `content` | Content task links | Out of scope |
  | Navigation user links | `navigation-user-links` | User links to be used in Navigation | Out of scope |
  | Tools | `tools` | User tool links, often added by modules | Out of scope |
  | Top tasks | `top-tasks` | Things users can do when they start using Drupal CMS. | Out of scope |
  | User account menu | `account` | Links related to the active user account | Out of scope |
- The Admin Theme is Gin, the default administrative theme bundled with Drupal CMS 2.0.
- The Default Theme is the `lunar_archive_initiative` custom theme already present in the repository (based on Haven).
- The Default Theme uses exactly four menus: **Main Navigation** (header), **Secondary Navigation** (footer columns), **Social** (footer social icons), and **Footer** (bottom utility bar).
- The Main Navigation is a flat horizontal bar — no dropdowns. Each item is a direct link.
- The Secondary Navigation renders as grouped columns: parent menu items become column headings, child links are listed below each heading.
- The Social menu is placed at the end of the footer's first column (below the newsletter subscription button) — not in a separate slot. It renders as icon-only links; no text labels are shown. At launch it contains exactly two items: **LinkedIn** and **GitHub**.
- The Footer menu is a flat, minimal bar at the very bottom of the page for low-priority utility links such as cookie preferences.
- Mobile navigation for the Main Navigation will use a hamburger/toggle pattern — the exact interaction design is left to the theme implementation.
- Multi-language navigation is out of scope for this feature.
- Menu content (actual page links and labels) will be configured during site build; this feature covers the navigation structure and regions, not the final content population.

## Clarifications

### Session 2026-04-10

- Q: Which social media platforms must be included in the Social menu at launch? → A: LinkedIn and GitHub only.
- Q: When a menu item points to an unpublished or deleted page, what should happen? → A: Link is hidden automatically via Drupal access check — never shown to visitors.
- Q: If a Secondary Navigation column heading has no child links, what should the template do? → A: Hide the entire column — do not render the heading.
