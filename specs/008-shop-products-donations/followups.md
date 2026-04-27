# 008 Shop — Frontend Follow-ups

Items found during the post-implementation visual walkthrough on 2026-04-25 that were intentionally left for a later pass.

## 1. Attach real product images

**Status:** Not started — data task, not a code task.

The two products (`Vault Access - Standard`, `Vault Access - Premium`) and the donation product have no values in `field_images`. The catalog and detail templates now handle the empty case gracefully (orbital SVG placeholder on cards; single-column collapse on detail), but the cards look identical because of it.

**To do:**
- Upload at least one image per product via `/admin/commerce/products`.
- Confirm the `medium` image style renders correctly on the catalog cards (already wired in `lunar_archive_initiative.theme::lunar_archive_initiative_preprocess_views_view_unformatted`).
- Decide whether the donation product needs an illustrative image or whether the current placeholder is intentional branding.

## 2. Donation tier UX — replace `<select>` with a visual tier selector

**Status:** Functional but generic.

`/product/4` currently exposes the five donation variations (`Supporter $10`, `Advocate $25`, `Guardian $50`, `Steward $100`, `Custom Amount`) through a stock Drupal `<select>` element. Spec FR-016 calls for "suggested donation amounts (configurable by admin)" — the data is right, but the UI doesn't communicate the tier model. Custom amount only appears once `Custom Amount` is selected (handled by the `lunar_shop` module's `DonationPriceHooks`).

**To do:**
- Replace the `<select>` with a button group / radio-card layout showing each tier name + price as a clickable card.
- Keep `Custom Amount` as the last option; reveal the bounded number input ($1–$10,000) on selection.
- Likely needs a new `donation-tier-selector` SDC plus a `hook_form_alter` (or extension of `DonationPriceHooks`) to swap the variation widget.
- Cross-check `tests/shop.spec.ts` US2 selectors — they target `<select>` today and will need updating.

## Reference

- Catalog & detail fixes shipped 2026-04-25 (this branch). See:
  - `web/themes/custom/lunar_archive_initiative/lunar_archive_initiative.theme`
  - `templates/views/views-view-unformatted--shop-catalog.html.twig`
  - `templates/views/views-view--shop-catalog.html.twig`
  - `templates/commerce/product/commerce-product--default.html.twig`
- Screenshots from the walkthrough live under `.playwright-mcp/` (gitignored).
