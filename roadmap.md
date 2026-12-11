# Fluxo de visitas (11/12/2026)
- [ ] Mostrar visitas, personalização, checkout, pedidos gerados e pagamentos no início e em Visitantes, com período e contagens sem limite do lote antigo; verificar painel autenticado e testes.

# Beneficiário editável (11/12/2026)
- [x] Campo protegido em Gateways; nome persistido nos avisos e privacidade. Salvamento do nome atual, recarga e celular conferidos no painel autenticado; 11 testes passaram, sem mudar cobranças. Publicação pendente.

# Redesign premium de alta conversão (08/12/2026)
- [x] Trocar o tema natalino por identidade premium automotiva (grafite, laranja do logo e azul-gelo) em toda a loja; cabeçalho escuro, faixa de oferta neutra com o prazo real (18/12) e sem neve, gorro ou pisca-pisca.
- [x] Home: hero claro (o dono preferiu manter leve; fundo escuro descartado), botão de compra com brilho animado, faixa de garantias rolando, seções novas "Gelada do primeiro ao último gole" (números animados), "Frente ou traseira" (cartão com inclinação 3D) e "Pra todo rolê"; entradas suaves ao rolar, desligadas para quem prefere menos movimento.
- [x] Página do modelo, /personalizar e checkout com o mesmo visual; pagamento, preços, cupons e rastreamento intocados. 276 testes, typecheck e build passaram; celular (393px) e computador (1440px) conferidos sem rolagem lateral.
- [x] Vitrine com fotos e vídeos reais enviados pelo dono (imagens geradas descartadas por mostrarem carro em tamanho real): RAM preta no showroom/Hilux na área gourmet, troca frente (SW4) × traseira (Hilux) em vídeo, churrasco, praia, Virtus e Mini; vídeos comprimidos (≤ 0,8 MB), sem som, só baixam ao aparecer na tela.

# Aviso de pagamento só no checkout (02/12/2026)
## Por dentro da IcedCar (02/12/2026)
- [x] Incluir na home, antes de "Como o seu IcedCar é feito", a seção "Por dentro da IcedCar" com os três vídeos enviados (Hilux SRX, Hilux SW4 e S10), tocando sem som quando aparecem na tela; celular em carrossel com setas, computador em três colunas. 248 testes passaram e a prévia está sem erros. Publicação pendente.
- [x] Trocar para vídeos um embaixo do outro, cada um com botão de reproduzir; os controles (pausar, avançar, volume) aparecem só depois do primeiro toque. 248 testes passaram, typecheck limpo e o comportamento foi conferido no celular e no computador.

## Compras Recentes (02/12/2026)
- [x] Incluir na home as dez fotos enviadas, otimizadas em WebP, com galeria lateral no celular e grade no computador.
- [x] Remover as fotos com erro em "BRASIL": RAM 2500, Ranger, SW4, RAM 1500 e F-250. A Amarok citada não fazia parte desta seção.

- [x] Tirar "somente no Pix" e "à vista no Pix" de home, hero, cards, catálogo, personalização, página do modelo, FAQ e rodapé; a frase continua na etapa de pagamento do checkout. 242 testes passaram e o fluxo foi conferido no navegador. Publicação pendente.

# Identificação atual da empresa (02/12/2026)
- [x] Alinhar história e dados para o Google à empresa atual, usando os mesmos dados do rodapé e das políticas: razão social, CNPJ, São Paulo e abertura em 29/11/2024.

# Liquida Natal (01/12/2026)
- [x] Substituir Black Friday por Liquida Natal, com visual natalino, encerramento em 18/12/2026, cupom NATAL de 10% e copo personalizado de brinde mantido; home, personalização e checkout revisados no celular/computador, 37 testes passaram. Publicação pendente.
- [x] Intensificar o Natal com neve animada sobre as fotos, gorro no logo da loja/checkout/rodapé, fundo cor de neve e faixas de bengala nos blocos da oferta; celular e computador revisados sem overflow. Publicação pendente.
- [x] Refinar o acabamento com bloco principal verde profundo e dourado, brilho suave, pisca-pisca mais vivo e aviso da oferta em vermelho; contraste e largura revisados em 393px e 1280px. Publicação pendente.

# Black Friday e FAQ (25/11/2026)
- [x] Atualizar referência R$ 269,90 / oferta R$ 197,00 (27% OFF), FAQ, avisos de prazo 28/11, brinde da semana e canal oficial sem vínculo com Gelaki; celular/computador e 29 testes verificados. Sem alteração automática de preço após a data; publicação não solicitada.

# Pix dividido Masterfy
- [x] Dividir R$ 250,01–750 em dois ou três Pix Masterfy, preservar centavos e confirmar um único pedido somente após todos pagos; acima de R$ 750 usar outro gateway. Aviso explica o limite real da plataforma.
- [x] 55 testes passaram; banco bloqueou aprovação parcial e aceitou apenas a soma completa, sem registros restantes. Celular/computador: dois/três Pix simulados, cópia, avanço automático, recarga sem nova cobrança e obrigado após todos pagos verificados, sem erros.
- [ ] Publicar e verificar pagamento real dividido e avisos reais da Masterfy; dependem de publicação e pagamento autorizado.

# Masterfy Pix
- [x] Integrar criação em centavos, endereço/UTMs, webhook com reconsulta e seleção no painel sem mudar a prioridade atual; tela e TikTok leem status local, sem polling proibido da Masterfy.
- [x] Conexão real validada (200, conta ativa), 41 testes passaram e Masterfy conectada conferida no painel autenticado; checkout/Pix/cópia verificados com resposta simulada, sem cobrança real.
- [ ] Publicar e ativar Masterfy na prioridade do painel; pagamento real e recebimento do webhook aguardam publicação e teste autorizado.

# Preços por origem
- [x] Quatro preços editáveis (orgânico, Google, Facebook, TikTok), preservando os valores encontrados no painel; salvamento autenticado e recarga verificados, quatro origens da home ao checkout conferidas, 41 testes passaram incluindo total Pix por origem com gateway simulado. Sem cobranças reais. Publicação pendente.

# Google Ads HTTPS conversion source
- [x] Adicionar pixel Facebook 4833457390311467, preservando os anteriores e a autorização de anúncios.
- [x] Token seguro salvo e CAPI direcionada ao pixel Facebook 4833457390311467, com ID compartilhado entre navegador/API; publicação e recebimento na Meta precisam ser confirmados.
- [x] Código/CPF seguem compras aprovadas; código mantém o pedido exato mesmo com novo Pix pendente. Página exibe código e atualiza automaticamente a sequência a cada 30s, preservando taxa paga e etapas manuais. Avisos/confirmacão por e-mail alinhados; 19 testes passaram e consulta real com registro temporário verificada, registros removidos. Publicação pendente.
- [x] Rastreio único anexado por confirmação de compra; obrigado lê apenas pedido aprovado com identificador da transação, cópia e retorno preservam código. Mensagem copiada no painel autenticado, testes de dias úteis passam; registros temporários removidos, sem pagamento real. Publicação pendente. Dias úteis calculados de segunda a sexta, sem calendário de feriados informado.
- [x] Ajustar cor por escrito, avisos de placa/WhatsApp e checkout em três etapas sem fotos/depoimentos; compra testada no celular, validações e retorno preservam dados, quantidade 1→2→1 verificada; sem cobrança real.
- [x] Verify Google's HTTPS import requirements: protected CSV/TSV with username/password, scheduled imports, and multi-source website conversion beta required to supplement existing Compra without double counting across actions.
- [x] Prepare protected paid-order CSV and regional Google advertising choices with private evidence at collection/payment and withdrawal checks; Compra existing-source confirmed by user. Browser rejection/acceptance persistence and exact-money/payment regression tests passed. Existing tags and checkout kept.
- [x] Restrict public storage reads to catalog-attached product photos and preserve admin previews; live catalog photo 200, unattached path 404, security rescan removed storage critical finding, 13 selective tests passed.
- [x] Securely collect HTTPS credentials and verify authenticated preview CSV 200 / unauthenticated 401 without logging data.
- [ ] Publish consent and HTTPS source, verify live deployment on continuation and guide field mapping to existing Compra; publication requested. Google receipt/attribution remains unverified; no customer data sent or live payment created.

# Google Merchant Center
- [x] Match VenusPay's confirmed minimal Pix request (amount, name, email only) without changing checkout or gateway priority; regression tests added.
- [x] Add VenusPay to existing checkout/gateway selector, exact reais amounts, QR, status polling and signed atomic idempotent webhook; key saved, admin selector verified without changing priority, 133 tests passed and build OK.
- [x] Set VenusPay first with Codefy → Blackcat → Invictus → Umbrella → Asset Pay reserves; updated the database gateway allowlist and read back priority. No layout or price changes.
- [ ] Verify real VenusPay Pix/payment confirmation: documented minimal request retried on 08/11 still returns provider HTTP 500, with message "Não foi possível processar o pagamento agora. Tente novamente em instantes." Requires VenusPay account/provider fix; generation falls back to reserves meanwhile.
- [ ] Publish /api/public/webhooks/venuspay, register https://www.icecar.com.br/api/public/webhooks/venuspay in VenusPay Dashboard → API → Webhooks and collect VENUSPAY_WEBHOOK_SECRET securely afterwards; blocked on publication/provider setup.
- [x] Add admin global cooler and exit-offer pricing: authenticated save/reload, all-model storefront/SEO/feed and stale-cart exit price verified; current R$ 249,90 / R$ 199,90 restored. 122 tests pass, including exact Pix totals with mocked gateways; no live charge generated. Publish once to activate on the live store.
- [x] Prepare live XML feed for all 24 existing models with stable photo URLs; 12 tests passed, XML and all 24 images returned HTTP 200 anonymously, invalid photos 404, build OK; storefront/payment unchanged.
- [ ] Import products into Merchant Center (user chose scheduled file URL; requires publishing and pasting the URL in Merchant Center).

# Current requested price and gateway update
- [x] Change main cooler price to R$ 169,90, retaining reference price and optional offers; pricing and Pix tests pass.
- [x] Return Pix generation to Asset Pay first (Codefy second, Umbrella final reserve); persisted order and code default both updated, customs unchanged on Asset Pay.
- [x] Verify a real Pix through the payment endpoint: generated by Asset Pay on the first attempt with no fallback needed, unpaid R$ 198,09 comprising R$ 169,90 cooler + R$ 28,19 shipping; the test order was removed from the dashboard afterwards.

# Checkout redesign
# E-commerce storefront
- [x] Optimize approved mobile hero incrementally: preserved photo with 5% taller mobile framing, alternative mobile title, quieter price, full-width CTA and secondary link; home search and CTA reach personalization. Verified 360/375/390/393px mobile and desktop, CTA fully visible at 375x667, no overflow; 11 regression tests passed and build OK. Originals saved for per-change rollback; checkout/tracking/customization unchanged.
- [x] Upgrade model product pages with gallery, product navigation, clear purchase area and details; add categories page and shared navigation. Mobile/desktop layout, image zoom, validation, customized checkout and reload verified; 11 tests passed, no live payment generated. Publication pending.
- [x] Improve hero with an optimized product scene and mobile framing, add automatic brand filters, and link custom-model requests directly to manual personalization; 11 tests passed, brand/category combinations and custom fields verified in browser. Preserve payment and additional production lead time.
- [x] Redesign home with an e-commerce header, model search, filterable catalog and clear product pricing; preserve customization, checkout, tracking and removed sections.
- [x] Verify search/filter/show-all/empty state, model purchase reaching checkout and cart surviving reload, plus desktop/mobile layout; nine tests passed and build OK. Existing Utmify script fails against localhost:3001 in local browser tests; tracking behavior unchanged. No live payment generated or publication performed.
# Administrator
- [x] Replace the admin sign-in screen wording with "Aqui você não entra, fraco." (no address or editor mention shown); sign-in button and the preview-host + verified-identity + role guards unchanged; screen verified in browser and access tests pass.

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

# Vídeo de compra removido
- [x] Take the required payment video out of the purchase flow: buy buttons go straight to checkout and the delivery step advances to payment directly; the unused video component, helper module and clips stay in the project for a possible return. Full purchase verified on the model page at 393px (checkout opened in 232ms, no video on open or after "Ir para Pagamento", Pix step reached); 73 tests pass and build OK.

# Aviso de pagamento: Pagar Me
- [x] Trocar "Prime Soluções Corporativas" por "Pagar Me" no aviso exibido antes do Pix e no bloco Beneficiário da tela do Pix; modal e tela verificados no checkout com Pix simulado (nenhuma venda real), 4 testes de gateway passaram, build OK.

# Aviso de pagamento sem nome de beneficiário
- [x] Trocar "Pagar Me" no aviso antes do Pix e no bloco da tela do Pix por "intermediadora de pagamentos", sem citar nome de empresa; modal e tela do Pix verificados no checkout com Pix simulado (nenhuma venda real), 79 testes passaram, build OK.

# Preço do cooler em R$ 197,90
- [x] Mudar o preço do cooler de R$ 169,90 para R$ 197,90, mantendo o preço de referência R$ 319,90; home, produto e catálogo mostram R$ 197,90 e o checkout fecha em R$ 226,09 com frete expresso; 79 testes passam, build OK.

# Aviso de pagamento: beneficiário PAGCRED BRASIL LTDA
- [x] Mostrar "PAGCRED BRASIL LTDA" no aviso antes do Pix e no bloco da tela do Pix, no lugar de "intermediadora de pagamentos"; modal e tela verificados no checkout com Pix simulado (nenhuma venda real), testes e build OK.

# Notificações Pushcut desativadas
- [x] Desligar o envio de notificações Pushcut de venda aprovada nos avisos de pagamento da Blackcat, Invictus Pay, Umbrella e Asset Pay; o registro do status do pedido continua igual e nenhum uso de Pushcut sobra no projeto; 82 testes passam e os avisos respondem 200 sem quebrar.
- [x] Kits 1/2/3 unidades (R$ 197,90 / 369,90 / 529,90) com personalização e placa por unidade

# Home: card do hero removido e preços dos kits
- [x] Tirar o card branco do hero da home (preço, "+600 clientes", itens com ✓, botão laranja e selos); o hero ficou com selo, título, texto e a nota 4,9 · 661 avaliações.
- [x] No "Escolha seu kit e economize", mostrar o valor original riscado acima do valor com desconto em cada opção (1 un ~~R$ 319,90~~ R$ 197,90; 2 un ~~R$ 639,80~~ R$ 369,90; 3 un ~~R$ 959,70~~ R$ 529,90), mantendo o selo de % OFF.
- [x] Mover a seção de kits para a coluna direita do hero no computador (preenche o vazio que ficou) e manter abaixo da foto no celular; 86 testes passam, build OK.

# Preço em R$ 267,00
- [x] Set the cooler to R$ 267,00 (reference R$ 319,90), raise the exit offer to R$ 199,00 and show the real 17% OFF everywhere; 112 tests pass, build OK, home/model/checkout/Pix badge/coupon (R$ 240,00) verified in the preview.
- [x] Unstick the checkout, which was frozen on "Carregando seu carrinho…": a static `@tanstack/react-start/server` import in the admin functions broke the browser bundle; now loaded inside the handler. Checkout and admin panel verified signed in.

# Checkout externo (09/11/2026)
- [x] Todos os botões de compra (home, modelos, kits, carrinho) abrem o checkout externo https://pagamento.icecar.com.br/pay/27d0811f-4bd8-47cc-b587-809cf7d5c746 na mesma aba, com UTMs e click IDs preservados; personalização continua antes do pagamento e aparece no monitor ao vivo; checkout interno permanece no projeto, sem uso pelos botões; testes do fluxo passam, build OK, navegação externa verificada na prévia.
- [x] Oferta de saída removida por completo (09/11/2026): modal de back redirect, preço de saída no carrinho/checkout/Pix e campo no painel eliminados; coluna exit_price no banco fica sem uso; 157 testes passam, build OK.

# Pós-compra direto no obrigado (10/11/2026)
- [x] Compra confirmada leva direto ao /obrigado: etapa /nota-fiscal removida do fluxo e a página excluída; popups deixam de citar a rota; cobrança de NF segue no backend como reserva; 159 testes passam, build OK.

# Filtros na tela de Pedidos (10/11/2026)
- [x] Busca por número do pedido, nome, CPF ou e-mail; CPF via função de servidor (findOrdersByCpf) porque o CPF é guardado como hash; período com Hoje, Ontem, Anteontem, 7, 15, 30 dias e Personalizado (datas inicial/final); 165 testes passam, build OK, filtros verificados na prévia.

## Segurança (11/11/2026)
- Desconto de cartão não pode mais ser pedido direto ao servidor; preços e conteúdo de produtos seguem públicos por serem vitrine.

## Rastreio e datas do frete (02/12/2026)
- [x] Recuperar a apresentação da rota de entrega com datas reais e a previsão no resumo/obrigado; preservar Expresso +3 dias e Grátis +7 dias, sem taxas nem eventos fictícios.

## Beneficiário do Pix (02/12/2026)
- [x] Avisos de pagamento passam a indicar "GM SOLUÇÕES DIGITAIS, intermediadora oficial da nossa plataforma de ecommerce" como beneficiária (modal antes do Pix, tela do Pix, aviso de compra segura e Política de Privacidade); 247 testes passam, build OK.

## Personalização (03/12/2026)
- [x] Retirar a imagem prévia, manter apenas um resumo de total/frete grátis e permitir placas com até 15 caracteres na personalização e pagamento; verificado no celular, computador e até a etapa Pagamento, sem gerar cobrança.

## Facebook Pixel e CAPI (03/12/2026)
- [x] Adicionar pixel 1716654070024141 sem remover anteriores, com consentimento e IDs compartilhados para deduplicação; PageView, AddToCart e InitiateCheckout conferidos no navegador, retirada bloqueia novos envios.
- [x] Guardar token em segredo privado a pedido do dono, validar CAPI (PageView aceito pela Meta) e vincular Compra ao pagamento confirmado, inclusive sem retorno ao site; repetição de webhook, recusa, valor e horário original cobertos por testes.
- [ ] Publicar e conferir uma compra real e a deduplicação no Gerenciador de Eventos; depende de publicação e pagamento real autorizado. Não foi criada venda de teste.
