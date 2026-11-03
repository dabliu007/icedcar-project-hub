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
- The personalization flow lives on `/personalizar` (`ProductPurchase`); `sobMedida` search opens its existing manual vehicle fields. The full-width home hero and searchable catalog derive brands and models from `CAR_PAGES`, so new models automatically join brand filters; keep payment logic separate from storefront presentation.
- Home header search uses the same personalization entry as the hero CTA via an opt-in header prop; other pages retain catalog search, keeping this presentation change isolated from customization logic.
- All storefront purchase actions use the shared external checkout helper in the same tab after customization validation; its allowlisted attribution forwarding prevents inconsistent destinations and lost campaign data.
- Model-product routes share the store header, dedicated gallery/purchase and in-page details; `/categorias` reuses the catalog with validated brand/search parameters. Vehicle/artwork validation stays in purchase logic, separate from presentation.
- Model-product grids use zero-minimum tracks and min-width-zero children/fieldsets; intrinsic input and button widths must not expand the product column beyond the viewport.
- Side-by-side storefront galleries (famous customers, reviews) render through the shared `ScrollRail` component, whose `no-scrollbar` utility and `scroll-px-5` scroll padding must stay: without the scroll padding the track rests offset from the first card, so the "Anterior" arrow never dims at the start.
- The tracking page loads the supplied DiaLOG script only after hydration, retains its fallback URL, and scopes widget CSS overrides to avoid affecting store pages.
- Capture attribution on every router location change and retain it through checkout even when browser storage is blocked; map only allowlisted attribution to Codefy's documented top-level fields so campaign data cannot override payment fields.


- SEO canonical URLs, Open Graph URLs, structured-data site URLs, sitemap entries and robots sitemap references use `https://www.icecar.com.br` consistently — prevents conflicting preferred-domain signals to search engines.
- TikTok uses a shared regional/opt-out gate and allowlisted event mapping; Purchase requires gateway confirmation, original payment time and a transaction-stable ID, preventing generated Pix codes from counting as sales.

- The Pix endpoint tries the primary gateway before configured fallback gateways and retains provider-prefixed transaction IDs and matching webhooks; status lookup must use the provider that created the transaction.
- Main-product Pix priority is persisted in admin-only settings; credentials are encrypted server-side and snapshotted per transaction so rotations do not break status/webhook verification. Customs payments bypass the priority list and always use Invictus Pay.
- Google Ads accounts share one global gtag loader; configure additional accounts without replacing existing purchase conversion destinations, since conversion labels are account-specific.
- AI preview persistence lives in Lovable Cloud: the /api/cooler-preview route stores generated previews in the private cooler-previews bucket and the cooler_preview_leads table (cache keyed by car+color+view+plate, one personalization per persistent lead id); never regenerate a preview the table already has, and keep the one-per-lead limit enforced server-side.
- Admin reads use authenticated server functions and user_roles-backed RLS, while commerce writes stay in server-only helpers after gateway validation; this keeps customer data private and payment state authoritative.
- Admin access additionally requires the verified Lovable provider identity and an explicit project-preview hostname check in the server function; deployment classification must never replace identity authorization, and iframe presence is not a security boundary.
- First-party presence uses a tab-scoped opaque ID, sanitized paths, ordered events and visibility-aware heartbeats; checkout exclusively owns its presence payload, preventing page/stage regressions and stale cart totals. Live monitoring uses shared expiry rules and keeps recent sessions separate from active tabs; no CPF or full IP is recorded.
- Session attribution is allowlisted and page/stage transitions are bounded by a database trigger; checkout owns cart totals while generic checkout heartbeats omit cart fields to prevent overwrites.
- The administrator has an isolated CSS theme and separate protected routes, so the reference dashboard cannot recolor or interrupt the storefront.

- Live monitoring filters, stage summaries and CSV exports live in a dedicated admin component to keep storefront tracking independent of dashboard presentation.
- Payment receipts are uploaded through the public /api/receipts route into the private store-receipts bucket (type/size/per-order limits) and read only by admins via signed URLs — customers can submit but never list files.
- Order notices use React Email and event-stable idempotency; mail failures never roll back commerce. Recovery uses consented private profiles, expiring links and Brevo contacts/events; configure delays/actions in Brevo, not managed app emails. Never resubscribe blocklisted contacts or import unconsented old leads.
- Existing model content is overridden by slug in store_product_content through preview-identity-validated admin functions; shared public queries feed catalog and product pages without changing vehicle or pricing logic. Product photos are browser-resized WebP in private Storage with expiring read links because public buckets are blocked.
- Product color/standard-model disclosures share ProductColorNotice across galleries and purchase forms to keep product messaging consistent.
- Merchant Center reads the live public catalog through /api/public/merchant-feed.xml; stable photo endpoints serve only images currently attached to catalog models using anon RLS, keeping storage private and expiring signed links out of the feed.
- Storefront purchase actions call requestCheckout, which client-navigates to /checkout (no full reload, cart stays in memory) through CheckoutNavigator mounted once in the root route; no video is shown anywhere in the purchase flow because the customer stopped wanting it — the unused video component and assets stay in the project only so it can return if asked — and payment, pricing and tracking stay untouched.
- Kit pricing lives in KITS/kitTotal in src/lib/pricing.ts; the cart keeps one line per main unit and derives unit prices from the kit, and /api/pix accepts below-list unit prices only when the main total matches the kit — so each unit keeps its own customization and plate.
- The exit-offer price is separate cart state (offerPrice), applied only while the cart holds exactly one cooler; mainUnitPrices/validMainPrices in src/lib/pricing.ts are the single source for both the displayed unit price and the Pix endpoint's accepted prices, so a negotiated price can never leak into a multi-unit order or be silently dropped from the charge.
