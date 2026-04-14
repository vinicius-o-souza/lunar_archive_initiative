# Quickstart: Website Header

**Feature**: 002-website-header
**Date**: 2026-04-13

## Prerequisites

- DDEV environment running (`ddev start`)
- On branch `002-website-header`
- Node dependencies installed in theme directory

## Read Before Touching Theme Files

Per Principle II and the constitution, read these two documents before making any change:

```
public_html/themes/custom/lunar_archive_initiative/AGENTS.md
public_html/themes/custom/lunar_archive_initiative/CUSTOMIZING.md
```

## Files to Change

| File | Change |
|------|--------|
| `components/navbar/navbar.twig` | (1) Replace `{% block links %}` placeholders with light-variant CTA; (2) dark bg + full-width structural changes; (3) dark mobile menu bg |
| `templates/navigation/menu--main.html.twig` | Light text + accent-underline active state |
| `components/navbar/navbar.js` | Add scroll listener to toggle `.navbar--scrolled` class |
| `components/navbar/navbar.tailwind.css` | Add `.navbar--scrolled` frosted-glass + accent border rule |
| `src/main.css` | Sticky `.region-header` + `scroll-margin-top` anchor offset |

All files are inside `public_html/themes/custom/lunar_archive_initiative/`.

## Build Command

After editing any theme file, run from `public_html/themes/custom/lunar_archive_initiative/`:

```bash
npm run format && npm run build
```

Then rebuild Drupal caches:

```bash
ddev drush cache:rebuild
```

## Key Patterns

### 1. navbar.twig — CTA block

```twig
{% block links %}
  {{
    include(
      'lunar_archive_initiative:button',
      {
        variant: 'light',
        label: 'Fund the Vault'|t,
        href: '/shop#plans',
        size: 'medium',
        icon: 'arrow-right'
      },
      with_context = false
    )
  }}
{% endblock %}
```

### 2. navbar.twig — Structural changes (dark + full-width)

```html
<!-- Outer wrapper: remove pt-6 md:pt-12 -->
<div class="container mx-auto px-6 md:px-12">

<!-- Navbar container: bg-white → bg-[#0F172A], remove rounded-md md:rounded-2xl -->
<div class="navbar @container/navbar relative z-[500] container mx-auto flex justify-between gap-x-8 bg-[#0F172A] px-4 py-2 md:px-6 md:pt-2 md:pb-2">

<!-- Mobile menu div: bg-background → bg-[#0F172A] -->
<div class="navbar--menu fixed inset-0 ... bg-[#0F172A] ...">
```

### 3. menu--main.html.twig — Light text + active state

```twig
{# Base link <a> — add text-white/80 hover:text-white #}
class="... text-white/80 hover:text-white ..."

{# Active <li> — bg-muted/50 → bg-white/10 #}
item.in_active_trail ? 'bg-white/10' : ''

{# Active <a> — add text-white border-b-2 border-[#4DA6FF]/70 #}
```

### 4. navbar.js — Scroll class toggle (add to `init()`)

```js
const navbar = this.el.querySelector('.navbar') ?? this.el;
const onScroll = () => navbar.classList.toggle('navbar--scrolled', window.scrollY > 0);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
```

### 5. navbar.tailwind.css — Scrolled state

```css
.navbar--scrolled {
  @apply bg-[#0F172A]/90 backdrop-blur-sm border-b border-[#4DA6FF]/40;
}
```

### 6. main.css — Sticky + anchor offset

```css
.region-header {
  @apply bg-background sticky top-[var(--drupal-displace-offset-top,0px)] z-[500];
}

:target,
[id] {
  scroll-margin-top: calc(var(--drupal-displace-offset-top, 0px) + var(--header-height, 4rem));
}
```

## Running Tests

```bash
# Run all header tests (chromium, firefox, webkit, Mobile Chrome)
npx playwright test tests/header.spec.ts

# If auth setup has not been run yet this session:
npx playwright test --project=setup
```

## Verification Checklist

- [ ] Header spans full viewport width — no floating card, no top gap, no rounded corners
- [ ] Header background is dark (`#0F172A`) on page load
- [ ] Logo visible in white against dark background
- [ ] 4 nav links visible in white/80 text on desktop
- [ ] Active page nav link has blue bottom border (`#4DA6FF`)
- [ ] "Fund the Vault" button visible with white background, blue text, arrow-right icon
- [ ] Clicking "Fund the Vault" navigates to `/shop#plans`
- [ ] Mobile (375px): header shows logo + hamburger only — no CTA visible
- [ ] Mobile: after tapping hamburger, dark overlay opens with nav links and CTA
- [ ] Mobile: CTA navigates to `/shop#plans`; close button collapses menu
- [ ] After scrolling down: `.navbar--scrolled` class present on `.navbar` element
- [ ] Scrolled state: frosted glass + thin blue bottom border visible
- [ ] Header remains in viewport throughout scroll
- [ ] Anchor links (e.g. `/shop#plans`) land without the header obscuring the target section
- [ ] Authenticated (Gin toolbar): header sticks below the toolbar, not behind it
- [ ] All Playwright tests pass across all configured projects
