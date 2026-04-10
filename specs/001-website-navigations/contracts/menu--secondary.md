# Contract: menu--secondary.html.twig

**Type**: Twig menu template override
**File**: `public_html/themes/custom/lunar_archive_initiative/templates/navigation/menu--secondary.html.twig`
**Drupal hook**: Applies automatically to the `secondary` menu (machine name: `secondary`)

## Input Variables

| Variable | Type | Description |
|----------|------|-------------|
| `items` | array | Top-level menu items (columns). Each has `.title`, `.url`, `.below`, `.in_active_trail`, `.attributes` |
| `items[].below` | array | Child menu items (links within each column). Same structure as `items`. |
| `items[].url` | `\Drupal\Core\Url` | Rendered URL. For `<nolink>` items, renders as empty string or `#`. |
| `attributes` | `\Drupal\Core\Template\Attribute` | HTML attributes for the `<nav>` wrapper |
| `menu_label` | string | Accessible label for the `<nav aria-label>` attribute |
| `menu_name` | string | Always `secondary` |

## Output Contract

```html
<nav aria-label="{{ menu_label }}">
  <ul class="grid grid-cols-2 gap-8 md:grid-cols-3">
    <!-- For each parent item (column) -->
    <li>
      <!-- Column heading: non-linked (parent uses <nolink> route) -->
      <span class="uppercase tracking-wider text-sm font-semibold text-muted">
        {{ parent.title }}
      </span>
      <!-- Child links list -->
      <ul class="mt-3 flex flex-col gap-2">
        <li>
          <a
            href="{{ child.url }}"
            class="text-sm hover:underline hover:underline-offset-2 hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 min-h-[44px] flex items-center"
          >
            {{ child.title }}
          </a>
        </li>
      </ul>
    </li>
  </ul>
</nav>
```

## Accessibility Requirements (Principle VI)

- `<nav aria-label="{{ menu_label }}">` wraps the entire menu
- Parent `<nolink>` items render as `<span>`, never `<a>`
- All child `<a>` elements must have `focus-visible:outline-2 focus-visible:outline-offset-2` styles
- Child links must have a minimum touch target height of `44px` (use `min-h-[44px]` + `flex items-center`)
- No `aria-expanded` needed — this is a static multi-column layout, not an accordion

## Behavior Rules

- If a parent item has a non-empty URL (i.e., is NOT a `<nolink>` item), it MAY render as an `<a>` instead of `<span>` — but in the current Secondary Navigation all parents use `<nolink>`
- If a parent item has no children (`item.below` is empty), the column MUST NOT render (skip the `<li>` entirely)
- Active trail state on child links: apply a visual distinction when `item.in_active_trail` is true
