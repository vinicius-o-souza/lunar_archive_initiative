# Customizing Lunar Archive Initiative Theme

### Custom components

Lunar Archive Initiative Theme uses [single-directory components](https://www.drupal.org/docs/develop/theming-drupal/using-single-directory-components) and comes with a variety of commonly used components. You can add new components and modify existing ones, but be sure to rebuild the CSS when you make changes.

## Building CSS

Lunar Archive Initiative Theme uses [Tailwind](https://tailwindcss.com) to simplify styling by using classes to compose designs directly in the markup.

If you want to customize the Tailwind-generated CSS, install the development tooling dependencies by running `npm install` in your theme's directory.

If you modify CSS files or classes in a Twig template, run `npm run build` to rebuild the CSS. For development, you can use `npm run dev` to watch for changes and automatically rebuild the CSS.

## Code Formatting

Lunar Archive Initiative Theme uses [Prettier](https://prettier.io) to automatically format code for consistency. The project is configured with plugins for Tailwind CSS and Twig templates.

For the best experience, [set up Prettier in your editor](https://prettier.io/docs/editors) to automatically format files on save.

Run `npm run format` to format all files in your theme, or `npm run format:check` to check if files are formatted correctly without making changes.

**Note**: Some files are excluded from formatting via `.prettierignore`, such as Drupal's `html.html.twig` template, which contains placeholder tokens that break Prettier's HTML parsing.

## Design Tokens

This theme uses a two-layer token architecture in `src/theme.css`:

**Layer 1 — Brand primitives** (source of truth, human-readable names):

```css
--brand-navy: #0f172a;
--brand-blue: #4da6ff;
```

**Layer 2 — Semantic tokens** (role-based, consumed by components):

```css
--primary: #4da6ff;
--primary: oklch(0.676 0.15 229.06); /* oklch fallback; hex wins in older browsers */
--surface-inverted: #0f172a;
--surface-inverted: oklch(0.208 0.037 265.75);
```

**SC-001 rule**: No bare hex values in any file except `src/theme.css`. Components must always use `var(--token-name)`.

### Adding a new token

1. Add the raw hex value to the brand primitives block, then the semantic mapping below it (hex first, then oklch on the next line — the last `var` wins in browsers that support oklch):
   ```css
   --my-new-color: #1a2b3c;
   --my-new-color: oklch(/* … */);
   ```
2. If the token should be available as a Tailwind utility (e.g. `bg-my-new-color`), add it to the `@theme inline` block in `src/main.css`:
   ```css
   --color-my-new-color: var(--my-new-color);
   ```
3. Run `npm run build`.

### Using tokens in component CSS

For solid colors, use Tailwind arbitrary-value brackets:

```css
/* ✅ correct */
background-color: var(--surface-inverted);

/* Or as Tailwind arbitrary value */
@apply bg-[var(--surface-inverted)];
```

For semi-transparent colors, use `color-mix()` — never `rgba()` with hardcoded channels:

```css
/* ✅ correct */
box-shadow: 0 0 22px color-mix(in srgb, var(--primary) 30%, transparent);

/* ❌ wrong — hardcodes RGB channels; breaks if token changes */
box-shadow: 0 0 22px rgba(77, 166, 255, 0.3);
```

## Component JavaScript

`lib/component.js` has two classes you can use to nicely encapsulate your component JS without pasting all the `Drupal.behaviors.componentName` boilerplate into every file. The steps are:

1. Extend the `ComponentInstance` class to a new class with the code for your component.
2. Create a new instance of the `ComponentType` class to automatically activate all the component instances on that page.

For example, here's a stub of `accordion.js`:

```js
import { ComponentType, ComponentInstance } from "../../lib/component.js";

// Make a new class with the code for our component.
//
// In every method of this class, `this.el` is an HTMLElement object of
// the component container, whose selector you provide below. You don't
// have an array of elements that you have to `.forEach()` over yourself;
// the ComponentType class handles all that for you.
class Accordion extends ComponentInstance {
  // Every subclass must have an `init` method to activate the component.
  init() {
    this.el.querySelector(".accordion--content").classList.toggle("visible");
    this.el.addClass("js");
  }

  // You may also implement a `remove()` method to clean up when a component is
  // about to be removed from the document. This will be invoked during the
  // `detach()` method of the Drupal behavior.

  // You can create as many other methods as you want; in all of them,
  // `this.el` represents the single instance of the component. Any other
  // properties you add to `this` will be isolated to that one instance
  // as well.
}

// Now we instantiate ComponentType to find the component elements and run
// our script.
new ComponentType(
  // First argument: The subclass of ComponentInstance we just created above.
  Accordion,
  // Second argument: A camel-case unique ID for the behavior (and for `once()`
  // if applicable).
  "accordion",
  // Third argument: A selector for `querySelectorAll()`. All matching elements
  // on the page get their own instance of the subclass you created, each of
  // which has `this.el` pointing to one of those matches.
  ".accordion",
);
```

This is all the code required to be in each component. The ComponentType instance handles finding the elements, running them through `once` if available, and adding them to `Drupal.behaviors`.

All the objects created this way will be stored in a global variable so you can do stuff with them later. Since the `namespace` variable at the top of component.js is `lunar_archive_initiativeComponents`, you would find the Accordion's ComponentType instance at `window.lunar_archive_initiativeComponents.accordion`.

Furthermore, `window.lunar_archive_initiativeComponents.accordion.instances` is an array of all the ComponentInstance objects, and `window.lunar_archive_initiativeComponents.accordion.elements` is an array of all the component container elements.

### Registering component JS

Component JS files must be declared in the component's `.component.yml` via `libraryOverrides`, **not** in `lunar_archive_initiative.libraries.yml`. This scopes the JS to pages that actually render the component:

```yaml
# components/my-component/my-component.component.yml
libraryOverrides:
  js:
    my-component.js:
      attributes:
        type: module
```

The `type: module` attribute enables ES `import` statements. Use it on all component JS files.

### Cross-instance coordination with module-level state

When multiple instances of a component need to share state (e.g., a single `IntersectionObserver` staggering animations across all section instances), use module-level variables rather than trying to reach across `ComponentInstance` objects:

```js
// module-level singleton
let sharedObserver = null;

function getObserver() {
  if (sharedObserver) return sharedObserver;
  sharedObserver = new IntersectionObserver(handler, options);
  return sharedObserver;
}

class MyComponent extends ComponentInstance {
  init() {
    getObserver().observe(this.el);
  }
  remove() {
    if (sharedObserver) sharedObserver.unobserve(this.el);
  }
}
```

This keeps `ComponentInstance` subclasses simple while allowing cross-instance coordination at the module scope.
