# Data Model: Design System

**Branch**: `004-design-system` | **Date**: 2026-04-14

The "entities" in the design system are design tokens — named variables that encode
a single design decision. This document is the authoritative token inventory.
All tokens live in `src/theme.css` on `:root`.

---

## Token Inventory

### Colour Tokens

#### Brand Primitives (source of truth, used only inside theme.css)

| Token | Hex Value | Notes |
|---|---|---|
| `--brand-navy` | `#0F172A` | Deep navy — darkest surface |
| `--brand-blue` | `#4DA6FF` | Accent / primary interactive blue |
| `--brand-sky` | `#7DD3FC` | Light sky — secondary accent |
| `--brand-slate-900` | `#0F172A` | Alias: same as navy |
| `--brand-slate-700` | `#334155` | Body text |
| `--brand-slate-500` | `#64748B` | Muted text |
| `--brand-slate-400` | `#94A3B8` | Placeholder / disabled |
| `--brand-off-white` | `#F8FAFC` | Page primary background |
| `--brand-off-white-2` | `#EEF2F7` | Page secondary background |
| `--brand-white` | `#FFFFFF` | Card surface / elevated surface |

#### Semantic Colour Tokens (consumed by all components)

| Token | Value | Usage | Current (broken) value |
|---|---|---|---|
| `--primary` | `#4DA6FF` + oklch | Buttons, links, active states, accent lines | dark green oklch ❌ |
| `--primary-foreground` | `#FFFFFF` | Text on primary bg | white ✅ |
| `--primary-light` | `color-mix(in oklch, var(--primary) 80%, white)` | Hover wash | derived |
| `--primary-dark` | `color-mix(in oklch, var(--primary) 80%, black)` | Pressed state | derived |
| `--secondary` | `#7DD3FC` + oklch | Badges, highlights, soft accents | wrong oklch ❌ |
| `--secondary-foreground` | `#0F172A` | Text on secondary bg | white ❌ |
| `--secondary-light` | `color-mix(in oklch, var(--secondary) 90%, white)` | — | derived |
| `--secondary-dark` | `color-mix(in oklch, var(--secondary) 85%, black)` | — | derived |
| `--accent` | `#4DA6FF` + oklch | Same role as primary in Haven accent slots | yellow-green oklch ❌ |
| `--accent-foreground` | `#FFFFFF` | Text on accent bg | dark ❌ |
| `--accent-light` | `color-mix(in oklch, var(--accent) 95%, white)` | — | derived |
| `--accent-dark` | `color-mix(in oklch, var(--accent) 95%, black)` | — | derived |
| `--background` | `#F8FAFC` + oklch | Primary page background | light ✅ (wrong hue) |
| `--background-secondary` | `#EEF2F7` + oklch | Secondary sections | **NEW** |
| `--background-accent` | `linear-gradient(135deg, #4DA6FF 0%, #7DD3FC 100%)` | Accent sections | **NEW** |
| `--foreground` | `#334155` + oklch | Default body text | dark ✅ (wrong hue) |
| `--card` | `#FFFFFF` | Card background | white ✅ |
| `--card-foreground` | `#334155` + oklch | Card body text | dark ✅ |
| `--muted` | `#EEF2F7` + oklch | Muted background elements | grey ✅ |
| `--muted-foreground` | `#64748B` + oklch | Muted text | dark ❌ |
| `--surface-inverted` | `#0F172A` | Dark surfaces: header, footer | **NEW** |
| `--surface-elevated` | `#FFFFFF` | Cards on secondary bg | **NEW** |
| `--surface-overlay` | `rgba(15,23,42,0.04)` | Hover wash on light bg | **NEW** |
| `--text-heading` | `#0F172A` | All heading elements (alias for surface-inverted) | **NEW** |
| `--text-body` | `#334155` | Body paragraph text (alias for foreground) | **NEW** |
| `--text-muted` | `#64748B` | Labels, secondary text | **NEW** |
| `--text-placeholder` | `#94A3B8` | Input placeholder | **NEW** |
| `--border` | `#E2E8F0` | Default border / dividers | dark oklch ❌ |
| `--input` | `#FFFFFF` | Input background | grey ❌ |
| `--destructive` | (keep existing) | Error states | unchanged |
| `--destructive-foreground` | `#FFFFFF` | Text on destructive | unchanged |

#### Shadow Tokens

| Token | Value | Usage |
|---|---|---|
| `--shadow-2xs` | `0 1px 3px 1px hsl(0 0% 0% / 0.05)` | Minimal depth |
| `--shadow-xs` | (see current) | Subtle lift |
| `--shadow-sm` | (see current) | Light card shadow |
| `--shadow` | (see current) | Default elevation |
| `--shadow-md` | (see current) | Moderate elevation |
| `--shadow-lg` | (see current) | Heavy elevation |
| `--shadow-xl` | (see current) | Modal / overlay |
| `--shadow-2xl` | (see current) | Maximum elevation |
| `--shadow-card` | `0 4px 12px rgba(15,23,42,0.05)` | Card default | **NEW** |
| `--shadow-card-hover` | `0 8px 24px rgba(15,23,42,0.08)` | Card hover | **NEW** |
| `--shadow-navbar-scrolled` | `0 8px 32px rgba(0,0,0,0.55)` | Frosted nav depth | **NEW** |
| `--focus-ring` | `0 0 0 3px rgba(77,166,255,0.15)` | Keyboard focus indicator | **NEW** |

---

### Typography Tokens

| Token | Value | Notes |
|---|---|---|
| `--font-sans` | `'Inter', 'DM Sans', system-ui, sans-serif` | Replaces Geist |
| `--font-serif` | `'Cormorant Garamond', ui-serif, Georgia, serif` | Replaces Gelasio |
| `--font-mono` | (keep existing) | Unchanged |

Font weights are already defined in `main.css` `@theme` block (300–700). No changes needed.

Font size scale is defined in `main.css` `@theme` block. No changes needed.

---

### Motion Tokens

| Token | Value | Usage |
|---|---|---|
| `--duration-instant` | `0ms` | Snap transitions (plan select, thumb swap) |
| `--duration-fast` | `150ms` | Button hover/active |
| `--duration-base` | `200ms` | Card hover, dropdown, general |
| `--duration-slow` | `250ms` | Section entrance, accordion |
| `--duration-hero` | `80ms` | Per-line stagger in hero type reveal |
| `--ease-smooth` | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard smooth ease (Material-style) |
| `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Decelerating entrance |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Subtle spring overshoot (card lift) |

> **Why easing tokens matter**: Duration alone defines when something finishes; easing
> defines how it feels. Using `--ease-spring` on card hover gives the lift a physical
> quality. Using `--ease-out` on entrance animations makes reveals feel intentional, not
> mechanical. These are not in the original spec — they are a frontend-design improvement.

---

### Keyframes

| Name | Definition | Usage |
|---|---|---|
| `@keyframes lai-fill` | `from { width: 0% } to { width: var(--lai-fill-target, 0%) }` | Vault-tracker progress bar |
| CSS transitions (not keyframes) | `.lai-entrance` / `.lai-entrance-done` classes | Section scroll entrance |

---

### Utility Classes (`.lai-*`)

| Class | Core CSS | Usage |
|---|---|---|
| `.lai-left-rule` | `border-left: 3px solid var(--primary); padding-left: 1.5rem` | Mission text, blockquotes |
| `.lai-overlap-below` | `margin-top: -4rem; position: relative; z-index: 10` | Vault-tracker overlap |
| `.lai-year-bg` | `opacity: 0.06; font-size: 12rem; font-family: var(--font-serif); font-weight: 300; position: absolute; pointer-events: none; user-select: none` | Decorative year text |
| `.lai-star-field` | `background-image: radial-gradient() ×20; background-size: 400px 300px` | Hero static star dot pattern |
| `.lai-moon-circle` | `radial-gradient circle; position: absolute; right: -8rem; width: 36rem; height: 36rem; border-radius: 50%; pointer-events: none` | Hero / mission glow circle |
| `.lai-entrance` | `opacity: 0; transform: translateY(16px)` | Pre-animation state (set via CSS on `.layout-section`) |
| `.lai-entrance-done` | `transition: opacity var(--duration-slow) var(--ease-out), transform var(--duration-slow) var(--ease-out); opacity: 1; transform: translateY(0)` | Post-intersection trigger |
| `.lai-no-entrance` | Opt-out marker | Suppresses scroll animation on a section |

---

## Token Lifecycle

```
theme.css (:root)         main.css (@theme inline)       Component CSS / Twig
─────────────────         ──────────────────────────     ───────────────────────
--primary: #4DA6FF   →    --color-primary: var(--primary)  → bg-primary / text-primary
--font-serif: '...'  →    --font-serif: var(--font-serif)  → font-serif
--duration-base: 200ms ── (not mapped to Tailwind, used as raw var) → var(--duration-base)
--surface-inverted   ── (added to @theme inline)         → bg-[var(--surface-inverted)]
                                                              or new utility class
```

### Tokens NOT mapped through Tailwind @theme inline (raw CSS var usage only)
- Motion tokens (`--duration-*`, `--ease-*`)
- Shadow semantic tokens (`--shadow-card`, `--shadow-navbar-scrolled`, `--focus-ring`)
- Text tokens (`--text-heading`, `--text-body`, `--text-muted`, `--text-placeholder`)
- Surface overlay/elevation tokens

These are used directly in `@apply` or as `var(--token)` in CSS rules.

### Tokens mapped through @theme inline (Tailwind utility classes generated)
- `--surface-inverted` → `--color-surface-inverted` → `bg-surface-inverted`
- `--background-secondary` → `--color-background-secondary` → `bg-background-secondary`
- All existing colour tokens already mapped (keep as-is, just correct values)
