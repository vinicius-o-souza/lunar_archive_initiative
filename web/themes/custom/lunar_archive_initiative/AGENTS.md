# Lunar Archive Initiative Theme Theme - Agent Rules

This document contains coding rules and conventions for the Lunar Archive Initiative Theme theme that AI agents should follow when making changes.

## CVA (Class Variant Authority) Usage

### Conditionals Must Use CVA

**Rule**: Never use inline conditionals within HTML tag attributes. Always use CVA (Class Variant Authority) to handle conditional classes.

**❌ Bad:**

```twig
<h3 class="font-semibold{% if badges is empty %} relative{% endif %}">
  <a href="{{ url }}"{% if badges is empty %} class="after:absolute after:inset-0 after:content-['']"{% endif %}>
```

**✅ Good:**

```twig
{% set heading_variants =
  html_cva(
    base: 'font-semibold',
    variants: {
      hasBadges: {
        yes: '',
        no: 'relative'
      }
    }
  )
%}

<h3
  class="{{
  heading_variants.apply({
    hasBadges: has_badges ? 'yes' : 'no'
  })
  }}"
>
  <a
    href="{{ url }}"
    class="{{
    link_variants.apply({
      hasBadges: has_badges ? 'yes' : 'no'
    })
    }}"
  >

  </a>
</h3>
```

### CVA Variant Keys Use Yes/No Strings

**Rule**: CVA variant keys should use `yes`/`no` string values, not boolean values (`true`/`false`) or quoted strings (`'true'`/`'false'`).

**❌ Bad:**

```twig
clickable: { true: 'group cursor-pointer', false: '' } clickable: { 'true': 'group cursor-pointer', 'false': '' }
```

**✅ Good:**

```twig
clickable: { yes: 'group cursor-pointer', no: '' }
```

**Note**: When setting variables for CVA, convert boolean conditions to `'yes'`/`'no'` strings:

```twig
{% set is_clickable = url is not empty and url != 'No URL' ? 'yes' : 'no' %}
{% set has_badges = badges is not empty %}
{% set badge_variant = has_badges ? 'yes' : 'no' %}
```

### CVA Formatting

**Rule**: CVA definitions should use multi-line format for better readability.

**✅ Good:**

```twig
{% set card =
  html_cva(
    base: 'card flex flex-col',
    variants: {
      orientation: {
        stacked: '',
        landscape: 'md:flex-row'
      }
    }
  )
%}
```

**Rule**: CVA `.apply()` calls should use multi-line format when they contain multiple parameters or are long.

**✅ Good:**

```twig
<div
  class="{{
  card.apply(
    {
      orientation: card_orientation,
      style: card_style,
      clickable: is_clickable
    },
    card_classes|default('')
  )
  }}"
></div>
```

### Use Arrays for Long Class Strings

**Rule**: When class strings become too long (typically over 80-100 characters), use arrays instead to improve readability. Each class should be on its own line in the array.

**❌ Bad:**

```twig
variant: {
  primary: 'border-[var(--hgc-btn-border)] bg-[var(--hgc-btn-bg)] text-[var(--hgc-btn-label)] hover:border-[var(--hgc-btn-border-hover)] hover:bg-[var(--hgc-btn-bg-hover)] hover:text-[var(--hgc-btn-label-hover)] focus:border-[var(--hgc-btn-border-hover)] focus:bg-[var(--hgc-btn-bg-hover)] focus:text-[var(--hgc-btn-label-hover)] disabled:cursor-default disabled:border-[var(--hgc-btn-border-disabled)] disabled:bg-[var(--hgc-btn-bg-disabled)] disabled:text-[var(--hgc-btn-label-disabled)]'
}
```

**✅ Good:**

```twig
variant: {
  primary: [
    'border-[var(--hgc-btn-border)]',
    'bg-[var(--hgc-btn-bg)]',
    'text-[var(--hgc-btn-label)]',
    'hover:border-[var(--hgc-btn-border-hover)]',
    'hover:bg-[var(--hgc-btn-bg-hover)]',
    'hover:text-[var(--hgc-btn-label-hover)]',
    'focus:border-[var(--hgc-btn-border-hover)]',
    'focus:bg-[var(--hgc-btn-bg-hover)]',
    'focus:text-[var(--hgc-btn-label-hover)]',
    'disabled:cursor-default',
    'disabled:border-[var(--hgc-btn-border-disabled)]',
    'disabled:bg-[var(--hgc-btn-bg-disabled)]',
    'disabled:text-[var(--hgc-btn-label-disabled)]'
  ]
}
```

**Note**: Arrays can be used directly in CVA variant definitions without needing to join them. CVA will handle the array format automatically. This makes long class strings much more readable and easier to maintain.

### Normalize Array/String Inputs for CVA Apply

**Rule**: When passing additional classes to `Cva::apply()` as the second argument, always normalize the input to handle both array and string formats. `Cva::apply()` expects a string (or null) for the second argument, but components may receive arrays from parent templates.

**❌ Bad:**

```twig
{% set btn_classes = btn_classes|default('') %}
<div
  class="{{
  button.apply(
    {
      size: button_size,
      variant: button_variant
    },
    btn_classes
  )
  }}"
></div>
```

**Note**: This will fail with a runtime error if `btn_classes` is passed as an array (e.g., `btn_classes: ['before:absolute', 'before:inset-0']`).

**✅ Good:**

```twig
{# Normalize btn_classes - handle both array and string formats #}
{% set additional_classes = btn_classes|default('') %}
{% if additional_classes is iterable %}
  {% set additional_classes = additional_classes|join(' ') %}
{% endif %}

<div
  class="{{
  button.apply(
    {
      size: button_size,
      variant: button_variant
    },
    additional_classes
  )
  }}"
></div>
```

**Note**: This pattern ensures the component works whether additional classes are passed as an array or a string. Always normalize external inputs before passing them to `Cva::apply()`.

## HTML Tag Attributes

### No Conditionals in Class Attributes

**Rule**: Never place Twig conditionals directly within HTML `class` attributes. Always compute class values beforehand using variables or CVA.

**❌ Bad:**

```twig
<div class="something{% if condition %} extra-class{% endif %}"></div>
```

**✅ Good:**

```twig
{% set classes = condition ? 'something extra-class' : 'something' %}
<div class="{{ classes }}"></div>
```

Or using CVA (preferred):

```twig
{% set variant_classes =
  html_cva(
    base: 'something',
    variants: {
      condition: {
        yes: 'extra-class',
        no: ''
      }
    }
  )
%}
{% set condition_value = condition ? 'yes' : 'no' %}
<div
  class="{{
  variant_classes.apply({
    condition: condition_value
  })
  }}"
></div>
```

**Note**: This rule applies specifically to `class` attributes. For other attributes (like `data-*`, `aria-*`, etc.), see the "No Inline Control Structures in Attributes" rule below.

## Variable Naming

**Rule**: When converting conditionals to variables for CVA, use descriptive boolean variable names.

**✅ Good:**

```twig
{% set has_badges = badges is not empty %}
{% set is_clickable = url is not empty and url != 'No URL' ? 'yes' : 'no' %}
```

## HTML Attributes and Drupal Attributes

### Attributes Must Have Space Before Them

**Rule**: When appending `{{ attributes }}` to HTML tags, there must be a space before the attributes variable.

**❌ Bad:**

```twig
<div{{ attributes }}></div{{>
```

**✅ Good:**

```twig
<div {{ attributes }}></div>
```

**Note**: Even though Drupal core templates sometimes use `<div{{ attributes }}>`, this pattern is not allowed in Lunar Archive Initiative Theme theme components.

### No Inline Control Structures in Attributes

**Rule**: Never use inline Twig control structures (`{% if %}`, `{% for %}`, etc.) directly within HTML tag attributes. Always assign values to variables first.

**❌ Bad:**

```twig
<div class="something"{% if condition %} data-attr="value"{% endif %}>
```

**✅ Good:**

```twig
{% set data_attr = condition ? 'data-attr="value"' : '' %}
<div class="something" {{ data_attr }}></div>
```

Or better yet, use CVA or compute all attributes beforehand:

```twig
{% set additional_attrs = condition ? 'data-attr="value"' : '' %}
<div class="something" {{ additional_attrs }}></div>
```

## HTML Tag Structure

### No Split Opening/Closing Tags Across Conditionals

**Rule**: Never split opening and closing HTML tags across different conditional blocks. This is not static analysis friendly and reduces readability.

**❌ Bad:**

```twig
{% if url is not empty %}
  <a href="{{ url }}">
{% endif %}
  <p>Content</p>
{% if url %}
  </a>
{% endif %}
```

**✅ Good:**

```twig
{% if url is not empty %}
  <a href="{{ url }}">
    <p>
      Content
    </p>
  </a>
{% else %}
  <p>
    Content
  </p>
{% endif %}
```

Or use a wrapper approach:

```twig
{% if url is not empty %}
  <a href="{{ url }}" class="link-wrapper">
{% endif %}
  <p>Content</p>
{% if url is not empty %}
  </a>
{% endif %}
```

**Note**: The wrapper approach is acceptable when the content is the same, but prefer the first approach when possible.

### No Dynamic Tag Names

**Rule**: Never use dynamic tag names. Always use explicit HTML tags.

**❌ Bad:**

```twig
<h{{ heading_level }}>Title</h{{ heading_level }}>
```

**✅ Good:**

```twig
{% if heading_level == 1 %}
  <h1>Title</h1>
{% elseif heading_level == 2 %}
  <h2>Title</h2>
{% elseif heading_level == 3 %}
  <h3>Title</h3>
{% else %}
  <h2>Title</h2>
{% endif %}
```

**Note**: While the variable approach works, the explicit conditional is preferred for better static analysis and readability.

## Component Includes

### Always Use `with_context: false` or `with only`

**Rule**: When including components, always use `with_context: false` or `with only` to prevent context pollution. This ensures that only the explicitly passed variables are available to the included template, preventing accidental variable leakage from the parent context.

**For `include()` function syntax:**

**❌ Bad:**

```twig
{{
  include(
    '@lunar_archive_initiative/components/icon/icon.twig',
    {
      weight: 'bold',
      icon: icon
    }
  )
}}
```

**✅ Good:**

```twig
{{
  include(
    '@lunar_archive_initiative/components/icon/icon.twig',
    {
      weight: 'bold',
      icon: icon
    },
    with_context: false
  )
}}
```

**For `{% include %}` tag syntax:**

**❌ Bad:**

```twig
{% include '@lunar_archive_initiative/components/icon/icon.twig' with {
  weight: 'bold',
  icon: icon
} %}
```

**✅ Good:**

```twig
{% include '@lunar_archive_initiative/components/icon/icon.twig' with {
  weight: 'bold',
  icon: icon
} only %}
```

**Note**:
- Use `with_context: false` with the `include()` function syntax
- Use `with only` with the `{% include %}` tag syntax
- Both achieve the same result: preventing context pollution by only passing explicitly defined variables

### Only Pass Configurable Props

**Rule**: When including components, only pass props that are actually configurable in the current component. Do not pass props with default values that are not configurable in the component's schema or template context.

**❌ Bad:**

```twig
{{
  include(
    'lunar_archive_initiative:heading',
    {
      heading_text: heading_text|default(''),
      level: level|default(2),
      align: align|default('left'),
      font_color: font_color|default('text-inherit'),
      font_size: font_size|default('default'),
      heading_classes: heading_classes|default(''),
      url: url|default('')
    },
    with_context: false
  )
}}
```

**Note**: This passes all possible props even though the component may only have `heading_text`, `level`, and `url` defined in its `component.yml` schema.

**✅ Good:**

```twig
{{
  include(
    'lunar_archive_initiative:heading',
    {
      heading_text: heading_text|default(''),
      level: level|default(2),
      url: url|default('')
    },
    with_context: false
  )
}}
```

**Note**: Only pass props that are:
1. Defined in the component's `component.yml` schema as configurable properties
2. Declared or computed in the current component's template

**Example - Card with hardcoded level:**

```twig
{{
  include(
    'lunar_archive_initiative:heading',
    {
      heading_text: heading_text|default(''),
      level: 3,
      heading_classes: ['card-title'],
      url: 'No URL'
    },
    with_context: false
  )
}}
```

**Note**: Here, `level: 3` and `url: 'No URL'` are hardcoded values specific to this card component, so they are passed explicitly. However, `align`, `font_color`, and `font_size` are not passed because they are not configurable in this component.

## Menu Templates and ui_icons_menu

### Icon-Only Display Mode

**Rule**: When `ui_icons_menu` renders a menu item with `icon_only` display mode,
`item.title` is replaced entirely by the rendered SVG markup. It cannot be used for
accessible text labels.

Use `item.original_link.title` to retrieve the original CMS-authored title (e.g.
"LinkedIn", "GitHub") for `aria-label` attributes.

**❌ Bad:**

```twig
<a href="{{ item.url }}" aria-label="{{ item.title|striptags|trim }}">
  {{- item.title -}}
</a>
```

`item.title|striptags|trim` returns an empty string when the title is a raw SVG — the
`striptags` filter strips the icon and leaves nothing.

**✅ Good:**

```twig
<a href="{{ item.url }}" aria-label="Follow us on {{ item.original_link.title }}">
  {{- item.title -}}
</a>
```

**Note**: `item.original_link.title` always holds the label the editor typed in the CMS,
regardless of the icon display mode. It is the only reliable source for accessible text
when `icon_only` is active.

## Design Tokens (SC-001)

### No Bare Hex Values Outside `src/theme.css`

**Rule (SC-001)**: No bare hex values (`#4DA6FF`, `#0F172A`, etc.) or raw `rgba()` calls may appear in any theme file except `src/theme.css`. All color values in component Twig, component CSS (`.tailwind.css`), template overrides, and `src/main.css` utility classes MUST reference a CSS custom property.

**❌ Bad:**

```twig
<div class="bg-[#0F172A] hover:border-[#4DA6FF]">
```

```css
/* navbar.tailwind.css */
.navbar--scrolled {
  background: rgba(15, 23, 42, 0.92);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.55);
}
```

**✅ Good:**

```twig
<div class="bg-[var(--surface-inverted)] hover:border-[var(--primary)]">
```

```css
/* navbar.tailwind.css */
.navbar--scrolled {
  @apply bg-[var(--surface-inverted)]/92 shadow-[var(--shadow-navbar-scrolled)];
}
```

### Use `color-mix()` for Semi-Transparent Token Colors

**Rule**: When you need a token color at reduced opacity, use `color-mix(in srgb, var(--token) X%, transparent)`. Do NOT use `rgba()` with hardcoded RGB values.

The `rgba()` approach breaks SC-001 (hardcoded channel values) and silently stops tracking the token if the token value changes.

**❌ Bad:**

```css
filter: drop-shadow(0 0 8px rgba(77, 166, 255, 0.5));
box-shadow: 0 0 22px rgba(77, 166, 255, 0.3);
```

**✅ Good:**

```css
filter: drop-shadow(0 0 8px color-mix(in srgb, var(--primary) 50%, transparent));
box-shadow: 0 0 22px color-mix(in srgb, var(--primary) 30%, transparent);
```

**Note**: `color-mix()` is supported in all modern browsers (Chromium 111+, Firefox 113+, Safari 16.2+). This project targets those baselines.

### Tailwind Arbitrary Values with CSS Variables

When writing Tailwind arbitrary-value classes that reference CSS variables, use `var()` notation:

```twig
{# Color with opacity modifier #}
bg-[var(--surface-inverted)]/92

{# Shadow #}
shadow-[var(--shadow-navbar-scrolled)]

{# Color for border #}
border-[var(--primary)]
```

**Note**: `color-mix()` cannot be used inside Tailwind's `[]` bracket syntax. Use raw CSS properties in `.tailwind.css` component files when you need `color-mix()`.

## Component JavaScript

### JS Belongs in the Component Directory

**Rule**: Behavior JavaScript for a component MUST live in the component's own directory as `<component-name>.js` and be declared via `libraryOverrides` in the component's `.component.yml`. Do NOT add component-specific JS to `lunar_archive_initiative.libraries.yml` global entries.

**❌ Bad** (component JS added to global library):

```yaml
# lunar_archive_initiative.libraries.yml
global:
  js:
    src/my-component-behavior.js:
      attributes:
        defer: true
```

**✅ Good** (component JS declared in component):

```yaml
# components/section/section.component.yml
libraryOverrides:
  js:
    section.js:
      attributes:
        type: module
```

**Note**: `libraryOverrides` uses `type: module` (ES module), which enables `import` statements to other files in the theme. The global library approach cannot use `type: module` with `defer` — pick one.

### Module-Level Shared State for Cross-Instance Coordination

**Rule**: When multiple instances of a component need to coordinate (e.g., stagger animations across sections), use module-level variables — NOT instance-level state. The `ComponentType` / `ComponentInstance` pattern gives each instance its own `this.el`, but cross-instance logic belongs at the module scope.

```js
// Module-level — shared across all SectionEntrance instances on the page
let sharedObserver = null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function getObserver() {
  if (sharedObserver) return sharedObserver;
  sharedObserver = new IntersectionObserver(/* ... */);
  return sharedObserver;
}

class SectionEntrance extends ComponentInstance {
  init() {
    getObserver().observe(this.el); // all instances share one observer
  }
  remove() {
    if (sharedObserver) sharedObserver.unobserve(this.el);
  }
}
```

### `prefers-reduced-motion` is Non-Negotiable

**Rule**: Any component JS that drives animation MUST check `prefers-reduced-motion` at module load time and skip or immediately complete the animation. Do not gate this behind a flag.

```js
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

init() {
  if (reducedMotion) {
    this.el.classList.add("lai-entrance-done"); // reveal immediately
    return;
  }
  // ... animation setup
}
```

## Workflow

### Run Format and Build After Changes

**Rule**: After completing any changes to the Lunar Archive Initiative Theme theme, always run `npm run format` and `npm run build` to ensure code is properly formatted and the build artifacts are up to date.

**Required Steps:**

1. **Format code**: Run `npm run format` to format all code according to the project's formatting rules
2. **Build assets**: Run `npm run build` to compile CSS, JavaScript, and other assets

**Example:**

```bash
npm run format
npm run build
```

**Note**: These commands should be run from the Lunar Archive Initiative Theme theme directory (`web/themes/custom/lunar_archive_initiative/`). Running these commands ensures that:
- Code follows consistent formatting standards
- Build artifacts (compiled CSS, minified JS, etc.) are regenerated
- The theme is ready for testing and deployment

## Summary

1. **Always use CVA for conditional classes** - Never use inline conditionals in HTML attributes
2. **Use yes/no strings for CVA variant keys** - `yes`/`no`, not `true`/`false` or `'true'`/`'false'`
3. **Format CVA definitions and calls** - Use multi-line format for readability
4. **Use arrays for long class strings** - When class strings exceed 80-100 characters, use arrays for better readability
5. **Normalize array/string inputs for CVA apply** - Always normalize external class inputs before passing to `Cva::apply()`
6. **Compute values before HTML** - All conditionals should be resolved before being used in HTML attributes
7. **Attributes need space** - Always use `<div {{ attributes }}>` not `<div{{ attributes }}>`
8. **No inline control structures in attributes** - Assign values to variables first
9. **No split tags across conditionals** - Keep opening and closing tags together
10. **No dynamic tag names** - Use explicit HTML tags or proper conditionals
11. **Always use `with only` or `with_context: false`** - When including components, prevent context pollution
12. **Only pass configurable props** - When including components, only pass props that are actually configurable in the current component's schema or template
13. **Run `npm run format` and `npm run build`** - After completing changes, format code and rebuild assets
14. **`ui_icons_menu` icon-only mode** - `item.title` is the rendered SVG; use `item.original_link.title` for `aria-label`
15. **SC-001: no bare hex outside `src/theme.css`** - All colors in component files MUST use `var(--token)`. Use `color-mix(in srgb, var(--token) X%, transparent)` for opacity.
16. **Component JS in component directory** - Use `libraryOverrides` in `.component.yml`, not global library entries. Always ES module (`type: module`).
17. **`prefers-reduced-motion` always respected** - Check at module level; skip or immediately complete any JS-driven animation when reduced motion is preferred.
