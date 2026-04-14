# Quickstart: Website Footer

**Branch**: `003-website-footer` | **Date**: 2026-04-14

## Prerequisites

- DDEV running: `ddev start`
- Playwright setup: `npx playwright test --project=setup` (authenticates admin once)
- Working directory for theme commands: `public_html/themes/custom/lunar_archive_initiative/`

---

## Step 1 — Fix Footer SDC Background and Column Variants

**File**: `components/footer/footer.twig`

**Change 1**: Line 50 — replace `bg-primary` with `bg-surface-inverted`:
```diff
- <section class="site-footer -mt-6 bg-primary text-primary-foreground">
+ <section class="site-footer -mt-6 bg-surface-inverted text-primary-foreground">
```

**Change 2**: Replace `footer_first_col_variants` to include the form/pill input styles (moving them from `footer_last`):
```twig
{% set footer_first_col_variants =
  html_cva(
    base: [
      'flex flex-col gap-6 [&_.branding]:h-8',
      '[&_form]:flex [&_form]:flex-row [&_form]:gap-[1px] md:[&_form]:items-end',
      '[&_input]:bg-background [&_input:focus]:bg-primary-foreground',
      '[&_input[type="email"]]:rounded-l-full [&_input[type="text"]]:rounded-l-full',
      '[&_input[type="email"]]:pl-4 [&_input[type="text"]]:pl-4',
      '[&_input[type="email"]]:border-none [&_input[type="text"]]:border-none',
      '[&_input[type="submit"]]:rounded-l-none [&_input[type="submit"]]:bg-accent [&_input[type="submit"]]:text-primary',
      '[&_input[type="submit"]:focus-visible]:bg-accent-dark [&_input[type="submit"]:hover]:bg-accent-dark'
    ]
  )
%}
```

**Change 3**: Replace `footer_last_col_variants` for the secondary nav (remove form styles, remove max-width cap):
```twig
{% set footer_last_col_variants =
  html_cva(
    base: ['flex flex-col gap-2']
  )
%}
```

---

## Step 2 — Fix Secondary Nav Mobile Layout

**File**: `templates/navigation/menu--secondary.html.twig` line 22

```diff
- <ul class="grid grid-cols-2 gap-8 md:grid-cols-3">
+ <ul class="grid grid-cols-1 gap-8 md:grid-cols-3">
```

---

## Step 3 — Update Component Schema Slot Titles

**File**: `components/footer/footer.component.yml`

```yaml
slots:
  footer_first:
    title: Branding, Form & Social
  footer_last:
    title: Secondary Navigation
  footer_utility_first:
    title: Utility Links
  footer_utility_last:
    title: Disclaimer Badge
```

---

## Step 4 — Create Footer CSS File

**New file**: `components/footer/footer.tailwind.css`

```css
@layer components;

/* Social icon hover glow — matches navbar active link glow */
.site-footer .social-menu--icon {
  @apply transition-[filter] duration-200;
}

.site-footer .social-menu--icon:hover {
  filter: drop-shadow(0 0 8px color-mix(in srgb, var(--primary) 50%, transparent));
}

/* Disclaimer badge — pill style in footer utility bar */
.footer-badge {
  @apply inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-widest uppercase;
  background-color: color-mix(in srgb, var(--primary) 12%, transparent);
  color: var(--primary);
  border: 1px solid color-mix(in srgb, var(--primary) 25%, transparent);
}

.footer-badge::before {
  content: '';
  @apply inline-block h-1.5 w-1.5 rounded-full bg-[var(--primary)];
}
```

---

## Step 5 — Import Footer CSS in main.css

**File**: `src/main.css` — add after the existing navbar import:

```diff
 @import "../components/navbar/navbar.tailwind.css";
 @import "../components/anchor/anchor.tailwind.css";
+@import "../components/footer/footer.tailwind.css";
```

---

## Step 6 — Build CSS

```bash
# From public_html/themes/custom/lunar_archive_initiative/
npm run format
npm run build
ddev drush cache:rebuild
```

---

## Step 7 — Configure Webform Inline Confirmation

1. Go to `/admin/structure/webform/manage/newsletter_signup/settings/confirmation`
2. Set **Confirmation type** to `Inline`
3. Set a short confirmation message (e.g. "You're on the list. We'll be in touch from the void.")
4. Save
5. Export config: `ddev drush config:export --yes`

---

## Step 8 — Assemble Canvas Footer

In Canvas Experience Builder (admin UI), assemble the footer block with the following slot configuration:

**footer_first slot** (branding + form + social):
1. System Branding block
2. Basic text block: tagline + inline disclaimer text
3. Webform block: `newsletter_signup`
4. Menu block: Social (`social` machine name), icon-only display

**footer_last slot** (secondary nav):
1. Menu block: Secondary navigation (`secondary` machine name)

**footer_utility_first slot** (utility links):
1. Menu block: Footer (`footer` machine name)

**footer_utility_last slot** (disclaimer badge):
1. Basic text block: `<span class="footer-badge">PORTFOLIO PROJECT · NOT REAL</span>`

Save and export config: `ddev drush config:export --yes`

---

## Step 9 — Write Playwright Tests

Create `tests/footer.spec.ts` (anonymous — covers FR-001 to FR-014 and all 3 user stories).

See contracts/footer-canvas-assembly.md for full test scenarios.

---

## Step 10 — Run Tests

```bash
npx playwright test tests/footer.spec.ts
```

All projects (chromium, firefox, webkit, Mobile Chrome) must pass before merging.

---

## Verify

- Footer dark background matches header dark background on any page
- Logo is inverted (white/bright) on dark background via existing `main.css` filter
- Social icon hover shows luminous glow
- Secondary nav shows 3 columns on desktop, 1-column stack on mobile
- Email form submits and shows inline confirmation without page navigation
- Disclaimer badge visible in utility bar
- `ddev drush config:export` committed before PR
