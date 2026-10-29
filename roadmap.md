# Current requested price and gateway update
- [x] Change main cooler price to R$ 169,90, retaining reference price and optional offers; pricing and Pix tests pass.
- [x] Persist Codefy first, Asset Pay second, retaining Umbrella as final fallback and customs on Asset Pay; settings write returned the requested order.
- [ ] Verify a real Codefy Pix through checkout without paying it (blocked: Codefy returns HTTP 422 both with local origin and official store origin; Asset Pay fallback generated unpaid R$ 198,09 Pix, comprising R$ 169,90 cooler + R$ 28,19 shipping, and QR/code rendered in checkout).

# Checkout redesign
# E-commerce storefront
- [x] Optimize approved mobile hero incrementally: preserved photo with 5% taller mobile framing, alternative mobile title, quieter price, full-width CTA and secondary link; home search and CTA reach personalization. Verified 360/375/390/393px mobile and desktop, CTA fully visible at 375x667, no overflow; 11 regression tests passed and build OK. Originals saved for per-change rollback; checkout/tracking/customization unchanged.
- [x] Upgrade model product pages with gallery, product navigation, clear purchase area and details; add categories page and shared navigation. Mobile/desktop layout, image zoom, validation, customized checkout and reload verified; 11 tests passed, no live payment generated. Publication pending.
- [x] Improve hero with an optimized product scene and mobile framing, add automatic brand filters, and link custom-model requests directly to manual personalization; 11 tests passed, brand/category combinations and custom fields verified in browser. Preserve payment and additional production lead time.
- [x] Redesign home with an e-commerce header, model search, filterable catalog and clear product pricing; preserve customization, checkout, tracking and removed sections.
- [x] Verify search/filter/show-all/empty state, model purchase reaching checkout and cart surviving reload, plus desktop/mobile layout; nine tests passed and build OK. Existing Utmify script fails against localhost:3001 in local browser tests; tracking behavior unchanged. No live payment generated or publication performed.
# Administrator
- [x] Add Products management for all existing models: titles, short/full descriptions, optimized WebP upload, gallery ordering/removal and brand/search filters. Authenticated save/upload/reload and gallery/category readback verified; mobile editor fits 393px; 13 tests pass and build OK. Commerce untouched; publication not requested.
- [x] Authenticate icecar.com.br and activate avisso@icecar.com.br sender in Brevo; add DKIM/property DNS and consolidate DMARC with two confirmations, preserving storefront/MX/SPF/notify records. Five inactive recovery templates created and read back; workflow creation unavailable in documented API, no recovery sends.
- [x] Create order generated/confirmed/shipped/completed templates and wire persisted per-order events with stable send keys; 11 tests and four email renders passed, no live customer sends performed.
- [x] Prepare 2 cart and 3 pending Pix recovery copy drafts outside the managed app-email registry.
- [ ] Activate order emails on published store (blocked: domain verification and explicit publish request); live delivery remains unverified.
- [x] Connect Brevo and create consent-only contact sync, admin retry control, private recovery profiles and expiring cart/original-Pix links; contact sync and cart restoration verified in browser, authenticated admin sync verified, 13 tests passed.
- [ ] Activate 2 cart + 3 Pix recovery emails (blocked: Brevo workflows must be configured in its interface, durable failure reconciliation/pre-send payment checks, and explicit publication); five templates saved, domain authenticated, no recovery messages sent. Historical contacts lack recorded marketing consent and are not imported.
- [x] Add persistent admin Pix priority, encrypted credential replacement and per-transaction snapshots, automatic fallback, and fixed Asset Pay customs payments; authenticated reorder/save/reload verified and original order restored; payment, encryption and access tests passed without generating a live charge.
- [x] Correct LiveView lifecycle and checkout heartbeats; verified a filled cart at payment, repeated heartbeats, hidden/visible transitions and page changes in authenticated admin. Test visits removed.
- [x] Enhance live monitoring with filters, stage counts, recent activity, sorting and exports; CSV download and layout at the user's viewport verified.
- [x] Expand order details, recorded marketing attribution, cart contact actions and live checkout filters; real order/cart dialogs and persisted stage/campaign journey verified. Historical campaigns and delivery tracking codes are unavailable when not recorded.
- [x] Create protected admin access for the selected email, without profiles.
- [x] Persist orders and verified payment statuses, carts and visitor presence.
- [x] Build reference-based dashboard, orders, abandoned carts and live pages.
- [x] Restrict admin to the selected Lovable identity and project preview, remove other sign-in methods and verify authenticated access with real order data; editor-iframe presence is not independently attestable.

# Current price and personalization update
- [x] Set all origins to R$ 147,90 with a R$ 119,90 exit offer and remove the AI preview from personalization; pricing tests and customized-cart/exit-offer flows verified.

# Hero video
- [x] Add the clip as the first carousel slide with autoplay, pause when swiped away, and verify layout on desktop and mobile.

# TikTok integration
- [x] Install Pixel and Events API with deduplication and regional privacy blocking.
- [x] Correct privacy, payment, shipping and refund disclosures to match the store.
- [x] Verify events and policies; disclose provider receipt and payment-test limitations.

# Checkout redesign
- [x] Add the two optional payment offers with uploaded photos, accurate summary and Pix totals; verify selection and removal.
- [x] Apply the reference layout to address, delivery, payment and order summary while retaining IcedCar branding.
- [x] Verify the internal checkout flow and layout on desktop and mobile without creating a real payment.

# Codefy attribution
- [x] Correct UTM capture and use Codefy's documented top-level field mapping; six tests passed and real checkout generated a Codefy Pix with all five UTMs submitted.
- [ ] Confirm all five UTMs appear in Codefy's sales dashboard (blocked: transaction lookup omits attribution fields and no dashboard session is available).

# Model product pages
- [x] Correct customization framing and verify narrow mobile, desktop and direct purchase.
- [x] Replace model landing layouts with product galleries, customization, direct checkout, delivery calculation and product details.
- [x] Verify model-specific customization reaches checkout on mobile and desktop; preserve the main storefront.

# Tracking page
- [x] Add the supplied tracking widget with fallback, mobile layout, store links and verify a real lookup response (invalid-code response verified; no customer tracking code supplied).

# Quem Somos
- [x] Add a "Quem Somos" section (team photo, 4+ years story, location) linked from the header menu and the footer.
- [x] Verify the section renders on desktop and mobile and that the photo loads.
- [ ] Publish the site so the new section goes live (awaiting user's explicit publish request).

# Checkout externo
- [x] Back redirect, modal de saída e preço de oferta removidos; quatro testes passaram, preço fixo confirmado com oferta antiga salva e navegação de volta sem interrupções verificada.
- [x] Compras de /personalizar, páginas de modelo e carrinho usam https://pagamento.icecar.com.br/pay/7110666c-aef2-4460-a2dc-528c981d2af6 na mesma aba; preços mantidos, cinco testes passaram e os dois formulários tiveram navegação verificada com destino interceptado (pagamento externo não testado).

# Checkout interno + Codefy
- [x] Checkout voltou ao fluxo interno: /personalizar, páginas de modelo e carrinho adicionam ao carrinho e navegam para /checkout; testes passaram e navegação verificada.
- [x] Codefy definida como gateway principal do Pix com Asset Pay e Umbrella de reserva; beneficiário PAGAR.ME na tela do Pix.
- [x] Novo par de chaves da Codefy validado com Pix de R$ 228,09 no checkout, sem pagamento.

# Umbrella Pix
- [x] Umbrella principal, Codefy e Asset Pay de reserva; cinco testes passaram e checkout gerou Pix Umbrella de R$ 228,09 com Pagar Me visível (sem pagamento).

# Retorno à Codefy
- [x] Codefy principal, Umbrella e Asset Pay de reserva, mantendo Pagar Me; dois testes passaram e API gerou Pix Codefy de R$ 228,09, sem pagamento.
