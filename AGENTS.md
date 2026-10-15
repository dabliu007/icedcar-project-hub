<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Store imported from a Next.js app: `next/image` and `next/link` are replaced by shims in `src/lib/shims/` — keeps imported components unchanged.
- Payment/FIPE endpoints live as server routes at their original `/api/*` paths — external gateways (Codefy, Umbrella) post webhooks to those URLs.
- tsconfig relaxes exactOptionalPropertyTypes / noUncheckedIndexedAccess / noPropertyAccessFromIndexSignature — imported code was written without them.
- Checkout styling uses a scoped `.checkout-theme` and semantic tokens so checkout presentation can change without recoloring the storefront or changing payment behavior.
- Sale price, reference (struck-through) price, discount label and the amount the Pix endpoint accepts all derive from `PRICE` / `COMPARE_AT` in `src/lib/pricing.ts` — so a price change is one edit and no screen, payment guard or Product JSON-LD can keep showing a stale number.
- Optional payment products use the shared `src/lib/order-bumps.ts` catalog and cart product IDs; the Pix endpoint validates each catalog price and requires a main product, so selected offers stay consistent with the charged total.
- `/personalizar` is a pure configurator: `ProductPurchase mode="customize"` renders only the picker, the plate preview, the realistic AI preview and the buy button — title, star rating, price, highlights, shipping calculator and the info accordions stay in `mode="home"` (the storefront) so the customization page can't quietly pick up marketing clutter again.
- Model-specific product routes use dedicated gallery and purchase components, adding the route's vehicle and selected artwork directly to the shared cart before internal checkout; this keeps model purchases self-contained without altering the homepage or generic configurator.
- Model-product grids use zero-minimum tracks and min-width-zero children/fieldsets; intrinsic input and button widths must not expand the product column beyond the viewport.
- The tracking page loads the supplied DiaLOG script only after hydration, retains its fallback URL, and scopes widget CSS overrides to avoid affecting store pages.
- Capture attribution on every router location change and retain it through checkout even when browser storage is blocked; map validated attribution to Codefy's top-level fields, never a nested trackingParameters object, so the gateway can record campaign data.

