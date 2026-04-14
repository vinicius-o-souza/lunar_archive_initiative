# Feature Specification: Design System

**Feature Branch**: `004-design-system`
**Created**: 2026-04-14
**Status**: Draft
**Input**: User description: "Design System — implement the complete visual language of the Lunar Archive Initiative: colors, fonts, spacing, animations, and more."

## Overview

The Lunar Archive Initiative's authoritative design decisions are already documented in `LUNAR_ARCHIVE_INITIATIVE.md` Part III — but the theme's token file currently contains Haven base defaults that contradict those decisions. This feature aligns the live theme token system with Part III: correct colour palette, correct typefaces, correct shadow scale, standardised animation durations, and a set of utility classes and missing tokens that every subsequent feature (footer, pages, components) depends on.

This is a foundation feature. All visual outcomes on the site flow from these tokens. Getting them right before building further pages and components prevents cascading rework.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Visitor Experiences the Correct Visual Identity on Every Page (Priority: P1)

A visitor loading any page on the site sees the intended visual identity: the right typefaces (Cormorant Garamond for display headings, Inter for body and UI), the correct colour palette (deep navy `#0F172A` surfaces, sky-blue `#4DA6FF` accent, warm off-white backgrounds), and consistent spacing and shadow depth throughout. No component looks off-brand or uses leftover placeholder styling.

**Why this priority**: Every page on the site renders incorrectly until this is fixed. The primary colour is currently dark green instead of accent blue. The heading typeface is the wrong font. These are visible to every visitor on every page load.

**Independent Test**: Load the homepage — headings render in Cormorant Garamond (serif, light weight), body text renders in Inter, the accent blue `#4DA6FF` appears on buttons and active links, backgrounds are off-white (`#F8FAFC`) on light sections and deep navy (`#0F172A`) on dark surfaces (header, footer).

**Acceptance Scenarios**:

1. **Given** a visitor loads any page, **When** the page renders, **Then** all display headings (H1, H2) use the Cormorant Garamond typeface at the correct weights.
2. **Given** a visitor reads body content, **When** they view paragraph text and UI labels, **Then** the text renders in Inter (or DM Sans fallback) at the correct size and line-height.
3. **Given** a visitor views any interactive element (button, active nav link, badge), **When** the element is in its default or active state, **Then** the accent colour `#4DA6FF` is used correctly — not the previous dark green.
4. **Given** a visitor views a light-background section, **When** the section renders, **Then** the background is `#F8FAFC` (primary) or `#EEF2F7` (secondary) — never pure white or a mismatched colour.
5. **Given** a visitor views the header or footer, **When** those surfaces render, **Then** the dark surface `#0F172A` is drawn from a named token, not a hardcoded hex value.

---

### User Story 2 — Interactive Elements Animate Consistently and Within Motion Budget (Priority: P2)

A visitor interacting with cards, buttons, nav links, accordions, and form elements experiences smooth, purposeful micro-animations that feel coherent rather than ad-hoc. Entrance animations reveal sections gracefully. No animation exceeds the 400ms maximum except the hero entrance sequence.

**Why this priority**: Inconsistent or missing transitions make the site feel unfinished. The motion system must be defined before components are assembled into pages, or each component will implement its own arbitrary timing.

**Independent Test**: Hover a card — it lifts `4px` in `200ms`. Click a primary button — the background transitions in `150ms`. Scroll down — sections entrance-fade in with a `16px` upward translate over `250ms`. All transitions use the defined motion tokens, not ad-hoc inline durations.

**Acceptance Scenarios**:

1. **Given** a visitor hovers a card component, **When** the cursor enters the card, **Then** the card lifts `4px` with a deepened shadow in `200ms`.
2. **Given** a visitor hovers a primary button, **When** the hover state activates, **Then** the background transitions to the darker accent shade in `150ms`.
3. **Given** a visitor scrolls a content page, **When** a new section enters the viewport, **Then** the section fades in from `opacity 0` with a `16px` upward translate over `250ms`.
4. **Given** a visitor activates an FAQ accordion, **When** the answer expands, **Then** the transition completes in `250ms` — the border and background tint animate simultaneously.
5. **Given** any animation is triggered, **When** the animation runs, **Then** its duration does not exceed `400ms` (except the hero entrance sequence which may use per-line stagger).

---

### User Story 3 — Developers and Future Features Consume Tokens Without Hardcoding Values (Priority: P3)

Any developer implementing a new component or page feature can reference named design tokens (colours, spacing, shadows, durations) rather than hardcoding hex values or magic numbers. The header and any existing hardcoded values are retroactively updated to use the token layer.

**Why this priority**: Without this, every feature added after the design system will re-introduce hardcoded values, defeating the purpose of the token system. The header already has `#0F172A`, `#4DA6FF`, and `rgba(0,0,0,0.55)` hardcoded — these should be replaced with named tokens.

**Independent Test**: Search the theme codebase for bare hex values after the design system is implemented — the only permitted bare hex values are inside `theme.css` itself (the token definitions). All other files reference token names.

**Acceptance Scenarios**:

1. **Given** a developer implements a new component, **When** they need the dark surface colour, **Then** a named token (e.g. `--surface-inverted`) is available and documented.
2. **Given** a developer needs an animation duration, **When** they check the token system, **Then** named duration tokens (`--duration-fast`, `--duration-base`, `--duration-slow`) are defined and usable.
3. **Given** the existing header and navigation components, **When** a developer reads their CSS/Twig, **Then** hardcoded hex values have been replaced with named token references.
4. **Given** a CMS editor configures a Canvas section background, **When** they select a colour option, **Then** the result visually matches the design system colour.

---

### Edge Cases

- What happens on browsers that do not support `oklch()` colour syntax — does the page degrade gracefully?
- What if the Google Fonts stylesheet fails to load — does the page still render with acceptable fallback fonts?
- Are there any existing components that rely on the current (incorrect) primary green colour that will visually change after the token update?
- Does increasing the section entrance animation trigger layout shifts or CLS issues on slow connections?
- How do the new heading font styles interact with Drupal's default HTML output (e.g. node titles, block headings)?

## Requirements *(mandatory)*

### Functional Requirements

**Colour Tokens**

- **FR-001**: The `--primary` colour token MUST be set to `#4DA6FF` (accent blue) — the current dark-green value is incorrect per Part III.
- **FR-002**: The `--secondary` colour token MUST be set to `#7DD3FC` (light sky blue).
- **FR-003**: The `--accent` colour token MUST be set to `#4DA6FF` (same as primary, per Part III).
- **FR-004**: A `--surface-inverted` token MUST be defined for the dark navy surface (`#0F172A`) used by the header and footer.
- **FR-005**: Background tokens MUST reflect the defined page background scale: `--background` → `#F8FAFC`, `--background-secondary` → `#EEF2F7`, `--background-accent` → the blue gradient (`#4DA6FF` → `#7DD3FC`).
- **FR-006**: Text colour tokens MUST be defined: headings (`#0F172A`), body (`#334155`), muted (`#64748B`), placeholder (`#94A3B8`).
- **FR-007**: All existing hardcoded hex values in theme files (`navbar.twig`, `navbar.tailwind.css`, `menu--main.html.twig`, `main.css`) MUST be replaced with references to the appropriate named tokens.

**Typography Tokens**

- **FR-008**: The display/heading serif font MUST be Cormorant Garamond (loaded from Google Fonts), replacing the current Gelasio placeholder. Cormorant Garamond is the sole heading serif — no alternative heading font is loaded.
- **FR-009**: The body/UI sans-serif font MUST be Inter (loaded from Google Fonts), replacing the current Geist placeholder. DM Sans must be the declared fallback.
- **FR-010**: The heading type scale MUST match Part III: Display uses serif at 300–400 weight; H1/H2 use serif at 400 weight; H3–H6 and body use Inter at 400–600 weight.
- **FR-011**: Heading letter-spacing MUST match Part III: H3 and eyebrow/micro text use uppercase with `0.12–0.15em` letter-spacing.

**Shadow Tokens**

- **FR-012**: The shadow scale MUST include a `--shadow-card` value (`0 4px 12px rgba(15,23,42,0.05)`) and `--shadow-card-hover` (`0 8px 24px rgba(15,23,42,0.08)`).
- **FR-013**: A `--shadow-navbar-scrolled` token MUST be defined for the header's scroll-state depth shadow (`0 8px 32px rgba(0,0,0,0.55)`).
- **FR-014**: A `--focus-ring` token MUST be defined for the standardised keyboard focus indicator (`0 0 0 3px rgba(77,166,255,0.15)`).

**Animation Tokens**

- **FR-015**: Named motion duration tokens MUST be defined: `--duration-instant` (0ms, for snap transitions), `--duration-fast` (150ms, for buttons), `--duration-base` (200ms, for cards), `--duration-slow` (250ms, for sections and accordions), `--duration-hero` (80ms per-line stagger for hero type reveal).
- **FR-016**: Section entrance animations MUST be implemented: `opacity 0→1` + `translateY(16px→0)` over `250ms` with a `60ms` stagger between elements. Applied automatically to **all** Canvas section blocks via the theme's `IntersectionObserver` JS — no per-section opt-in class is required. A suppression class (`.lai-no-entrance`) may be used to disable the animation on specific sections where needed.
- **FR-017**: Card hover animation MUST be implemented: `translateY(-4px)` with shadow deepening over `200ms ease`.
- **FR-018**: No animation in the system MUST exceed `400ms` except the hero entrance sequence. Glow pulses, orbital rings, floating elements, and looping animations are prohibited.

**Utility Classes**

- **FR-019**: The following custom utility classes MUST be defined in the child theme: `.lai-left-rule` (accent left border for blockquotes), `.lai-overlap-below` (negative margin overlap for vault-tracker), `.lai-year-bg` (decorative large-text background element), `.lai-star-field` (CSS-only star dot pattern for hero sections), `.lai-moon-circle` (radial gradient circle for hero/mission sections).
- **FR-020**: The `@keyframes lai-fill` animation MUST be defined for the vault-tracker progress bar (0% → target percentage over `600ms ease-out`).

**Documentation**

- **FR-021**: `LUNAR_ARCHIVE_INITIATIVE.md` Part III MUST be updated to reflect the final implemented token names alongside the hex values, so future features can look up the correct token name without reading the CSS file.

### Key Entities

- **Design Token**: A named variable representing a single design decision (colour, size, duration). The single source of truth — all components reference tokens, never raw values.
- **Colour Scale**: The full set of named colour tokens covering surfaces, text, interactive states, and brand colours.
- **Typography Scale**: Font family, size, weight, line-height, and letter-spacing definitions covering all text roles from display to micro-copy.
- **Shadow Scale**: Named shadow levels from `2xs` to `2xl`, plus semantic shadows for cards, navbar, and focus rings.
- **Motion System**: Named duration tokens and defined `@keyframes` for all standard animations — card hover, section entrance, hero reveal, accordion, progress bar.
- **Utility Classes**: Named CSS classes (`.lai-*`) for reusable visual patterns that cannot be expressed as single Tailwind utilities.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero bare hex values remain in any theme file outside of `theme.css` after implementation — verified by a search of the theme directory.
- **SC-002**: All headings on the site render in Cormorant Garamond on browsers that support Google Fonts — verifiable by visual inspection and font-family computed style check.
- **SC-003**: The accent blue (`#4DA6FF`) appears on all interactive elements (buttons, active nav links, badges, form focus states) — zero occurrences of the old dark-green primary colour on interactive elements.
- **SC-004**: All defined card hover animations complete in `200ms ± 10ms` — verifiable in browser DevTools animation timeline.
- **SC-005**: Section entrance animations trigger correctly on scroll for 100% of Canvas sections — zero sections that appear with `opacity: 0` after load.
- **SC-006**: The design system passes WCAG AA colour contrast requirements for all text/background combinations in the defined palette.
- **SC-007**: `LUNAR_ARCHIVE_INITIATIVE.md` Part III is updated with the final token names alongside hex values.

## Clarifications

### Session 2026-04-14

- Q: Should section entrance animations auto-apply to all Canvas sections or require opt-in? → A: Auto-apply to all Canvas section blocks via the theme's JS — no per-section opt-in needed.
- Q: For semantic tokens using `oklch()`, should explicit hex fallbacks be declared? → A: Yes — declare a hex fallback on the same property before the `oklch()` value (standard progressive enhancement).
- Q: Should Playfair Display be loaded as an active fallback, or is Cormorant Garamond the sole heading font? → A: Load Cormorant Garamond only — Playfair Display is not loaded.

## Assumptions

- The Google Fonts stylesheet for Cormorant Garamond and Inter is loaded via the theme's `*.libraries.yml` file — no manual font embedding required.
- The constitution (`.specify/memory/constitution.md`) lists Inter and DM Sans as the allowed body fonts and Cormorant Garamond as the heading font — the spec aligns with those constraints.
- Replacing the colour tokens will visibly change any currently built components (navbar, navigation menus) that rely on the wrong primary green — this is intentional and expected. The header was already using hardcoded `#4DA6FF` bypassing the broken token; after the fix the token and the hardcoded value should match, allowing the hardcoded value to be removed.
- `oklch()` colour syntax is used for semantic tokens (background, foreground, etc.) as it provides better perceptual uniformity; named brand colours (`#4DA6FF`, `#0F172A`, etc.) remain as hex for predictability and direct mapping to Part III. Each `oklch()` token declaration MUST be preceded by a hex fallback on the same property for progressive enhancement on browsers without `oklch()` support.
- Section entrance scroll animations are implemented using the `IntersectionObserver` API — no external animation library is introduced (Principle V).
- The vault-tracker progress bar animation (`lai-fill`) is a CSS `@keyframes` definition only — the percentage value is still provided by the component's data at render time.
