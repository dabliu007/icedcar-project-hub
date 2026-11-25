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
- Legacy APIs retain paths; VenusPay uses `/api/public/webhooks/venuspay`, raw HMAC and atomic event deduplication on store_orders.
- tsconfig relaxes exactOptionalPropertyTypes / noUncheckedIndexedAccess / noPropertyAccessFromIndexSignature — imported code was written without them.
- Checkout styling uses a scoped `.checkout-theme` and semantic tokens so checkout presentation can change without recoloring the storefront or changing payment behavior.
- Channel prices persist in store_pricing_settings via verified admin saves; shared origin selection feeds storefront/cart/Pix, while SEO/feed use organic pricing. Request-scoped reads avoid worker caches; existing Pix/orders retain amounts. Persist only the price channel when Google click-ID consent is denied.
- Optional payment products use the shared `src/lib/order-bumps.ts` catalog and cart product IDs; the Pix endpoint validates each catalog price and requires a main product, so selected offers stay consistent with the charged total.
- The personalization flow lives on `/personalizar` (`ProductPurchase`); `sobMedida` search opens its existing manual vehicle fields, and the home header search uses that same entry via an opt-in header prop while other pages keep catalog search. The full-width home hero and searchable catalog derive brands and models from `CAR_PAGES`, so new models automatically join brand filters; keep payment logic separate from storefront presentation.
- Model-product routes share the store header, dedicated gallery/purchase and in-page details; `/categorias` reuses the catalog with validated brand/search parameters. Vehicle/artwork validation stays in purchase logic, separate from presentation.
- Model-product grids use zero-minimum tracks and min-width-zero children/fieldsets; intrinsic input and button widths must not expand the product column beyond the viewport.
- Side-by-side storefront galleries (famous customers, reviews) render through the shared `ScrollRail` component, whose `no-scrollbar` utility and `scroll-px-5` scroll padding must stay: without the scroll padding the track rests offset from the first card, so the "Anterior" arrow never dims at the start.
- The tracking page loads the supplied DiaLOG script only after hydration, retains its fallback URL, and scopes widget CSS overrides to avoid affecting store pages.
- Capture attribution on every router location change and retain it through checkout even when browser storage is blocked; map only allowlisted attribution to Codefy's documented top-level fields so campaign data cannot override payment fields.


- SEO canonical URLs, Open Graph URLs, structured-data site URLs, sitemap entries and robots sitemap references use `https://www.icecar.com.br` consistently — prevents conflicting preferred-domain signals to search engines.
- TikTok uses a shared regional/opt-out gate and allowlisted event mapping; Purchase requires gateway confirmation, original payment time and a transaction-stable ID, preventing generated Pix codes from counting as sales.

- The Pix endpoint tries the primary gateway before configured fallback gateways and retains provider-prefixed transaction IDs and matching webhooks; status lookup must use the provider that created the transaction.
- Main-product Pix priority is persisted in admin-only settings; credentials are encrypted server-side and snapshotted per transaction so rotations do not break status/webhook verification. Customs payments bypass the priority list.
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
- Storefront purchase actions call requestCheckout after customization validation, which client-navigates to the internal /checkout via CheckoutNavigator mounted once in the root route (the external checkout URL helper stays unused); no video in the purchase flow; payment, pricing and tracking stay untouched.
- Kit pricing lives in KITS/kitTotal in src/lib/pricing.ts; the cart keeps one line per main unit and derives unit prices from the kit, and /api/pix accepts below-list unit prices only when the main total matches the kit — so each unit keeps its own customization and plate.
- The tracking form collects name and CPF from the customer; the unused CPF-lookup route /api/cpf and lookupOrder stay on stand-by, not deleted, until that provider's plan is renewed.
- A confirmed purchase lands on the thank-you page via POST_PURCHASE_ROUTE in src/lib/post-purchase.ts; the /nota-fiscal step is gone and NF billing stays on stand-by in /api/taxa (kind=nf).
- Tracking: day script or admin-pinned tracking_stage (delivery-timeline.ts), matched by HMAC cpf_hash else exact name; /api/taxa rejects paid CPFs.
- Admin owner identity is stored only as a SHA-256 hash (code and DB functions); admin access attempts log IP/browser/location to admin_access_log, never e-mail or name — keeps the owner's identity from leaking.
- Split Pix need all parts paid; prevents partial approval.
- Google Ads offline conversions: server uploads each paid product order to every account in GOOGLE_ADS_TARGETS (customer:action pairs) via src/lib/google-conversions*.ts, triggered on payment and retried by a 10-min cron; consent-gated and without user identifiers because the cookie notice promises no e-mail/phone.
