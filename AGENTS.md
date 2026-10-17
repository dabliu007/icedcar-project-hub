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
- The personalization flow lives on `/personalizar` (`ProductPurchase`); the home uses `HomeHero` (title, price, CTA to `/personalizar`) so the landing stays light — never move the customizer back inline without asking.
- Model-specific product routes use dedicated gallery and purchase components, adding the route's vehicle and selected artwork directly to the shared cart before internal checkout; this keeps model purchases self-contained without altering the homepage or generic configurator.
- Model-product grids use zero-minimum tracks and min-width-zero children/fieldsets; intrinsic input and button widths must not expand the product column beyond the viewport.
- The tracking page uses a first-party CPF lookup (`/rastreio` -> `OrderTracking`) instead of the supplied DiaLOG script; `OrderTracking` calls `src/lib/order-lookup.ts`, which POSTs to the `/api/cpf` server route. That route calls the CPF API using the `CPF_API_TOKEN` secret and maps `NOME`/`NASC` to name/birth date; the customs status is fixed in `order-lookup.ts`.
- The customs release fee is `CUSTOMS_FEE` in `src/lib/pricing.ts`; `CustomsFeePayment` collects the customer's e-mail/phone (the CPF API returns no contact data) and POSTs to the `/api/taxa` route, which generates the Pix with the same Asset Pay -> Codefy -> Umbrella fallback and a default address. The fee reuses the checkout `PixPayment` screen and its `/api/pix/$id` status polling.
- Capture attribution on every router location change and retain it through checkout even when browser storage is blocked; map only allowlisted attribution to Codefy's documented top-level fields so campaign data cannot override payment fields.


- SEO canonical URLs, Open Graph URLs, structured-data site URLs, sitemap entries and robots sitemap references use `https://www.icecar.com.br` consistently — prevents conflicting preferred-domain signals to search engines.
