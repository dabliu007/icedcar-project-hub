import { couponRate } from '@/lib/coupons'
import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { SHIPPING_OPTIONS } from '@/lib/shipping'
import { createCodefyPix, isCodefyConfigured } from '@/lib/codefy'
import { UmbrellaError, createPixTransaction, extractPixCode } from '@/lib/umbrella'
import { CARD_PIX_DISCOUNT, priceOriginForVisit, kitTotal, pricingForVisit, validMainPrices } from '@/lib/pricing'
import { ORDER_BUMPS } from '@/lib/order-bumps'
import { createAssetPayPix, isAssetPayConfigured } from '@/lib/assetpay'
import { createInvictusPix, isInvictusConfigured } from '@/lib/invictus'
import { createBlackcatPix, isBlackcatConfigured } from '@/lib/blackcat'
import { masterfySplitAmounts } from '@/lib/pix-split'

const TRACKING_KEYS = [
  'click_at',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
  'src', 'sck', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid',
  'landing_page', 'referrer', 'origem', 'price_origin',
]

const MAX_TOTAL_QUANTITY = 10

const toCents = (value: number) => Math.round(value * 100)
const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')
const text = (value: unknown, max = 120) => String(value ?? '').trim().slice(0, max)

type IncomingItem = { title?: unknown; price?: unknown; quantity?: unknown; productId?: unknown }

async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body) return Response.json({ error: 'Requisição inválida' }, { status: 400 })
  const { readStorePricing } = await import('@/lib/pricing-settings.server')
  let pricing: Awaited<ReturnType<typeof readStorePricing>>
  try { pricing = await readStorePricing() } catch {
    return Response.json({ error: 'Não foi possível consultar o preço. Tente novamente.' }, { status: 503 })
  }
  pricing = pricingForVisit(pricing, priceOriginForVisit(body.tracking && typeof body.tracking === 'object' ? body.tracking : null))

  const info = body.info ?? {}
  const rawItems: IncomingItem[] = Array.isArray(body.items) ? body.items : []
  const shipping = SHIPPING_OPTIONS.find((o) => o.id === body.shippingId)

  // A oferta de saída de R$ 199,00 vale somente para 1 cooler.
  const mainUnits = rawItems
    .filter((raw) => raw.productId == null)
    .reduce((sum, raw) => sum + (Number.isInteger(Number(raw.quantity)) ? Number(raw.quantity) : 0), 0)
  const allowedMainPrices = validMainPrices(mainUnits, pricing)

  const items = rawItems.map((item, index) => {
    const price = Number(item.price)
    const quantity = Number(item.quantity)
    const bump = ORDER_BUMPS.find((product) => product.id === item.productId)
    const validProduct = item.productId == null ? allowedMainPrices.includes(price) : Boolean(bump && price === bump.price && quantity === 1)
    return {
      title: text(item.title, 200) || 'IcedCar personalizado',
      price,
      quantity,
      externalRef: `item-${index + 1}`,
      valid: validProduct && Number.isInteger(quantity) && quantity > 0,
    }
  })
  // Kits: unidades abaixo do preço cheio só valem se o total do produto principal fechar com o kit.
  const mainItems = rawItems.map((raw, i) => ({ raw, item: items[i] })).filter(({ raw }) => raw.productId == null).map(({ item }) => item)
  const mainCents = mainItems.reduce((sum, i) => sum + toCents(i.price) * i.quantity, 0)
  const kitOk = mainItems.every((i) => allowedMainPrices.includes(i.price)) || mainCents === toCents(kitTotal(mainUnits, pricing.price))
  const totalQuantity = items.reduce((sum, i) => sum + (i.valid ? i.quantity : 0), 0)

  if (
    !shipping ||
    items.length === 0 ||
    items.some((i) => !i.valid) ||
    !kitOk ||
    !rawItems.some((item) => item.productId == null) ||
    ORDER_BUMPS.some((bump) => rawItems.filter((item) => item.productId === bump.id).length > 1) ||
    totalQuantity > MAX_TOTAL_QUANTITY
  ) {
    return Response.json({ error: 'Itens ou frete inválidos' }, { status: 400 })
  }

  const cpf = digits(info.cpf)
  const zipCode = digits(info.cep)
  const phone = digits(info.phone)
  const email = text(info.email)
  const name = text(info.name)
  const state = text(info.state, 2).toUpperCase()
  if (
    !isValidCpf(cpf) ||
    zipCode.length !== 8 ||
    phone.length < 10 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    name.split(/\s+/).length < 2 ||
    !/^[A-Z]{2}$/.test(state)
  ) {
    return Response.json({ error: 'Dados do cliente inválidos' }, { status: 400 })
  }

  // Limite contra robôs: muitas cobranças Pix com o mesmo CPF em pouco tempo. Folgado para quem
  // tenta pagar de novo; se a consulta falhar, o pagamento segue (nunca bloqueia uma venda real).
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const since = new Date(Date.now() - PIX_WINDOW_MS).toISOString()
    const { count, error } = await supabaseAdmin.from('store_orders').select('id', { count: 'exact', head: true }).eq('customer_cpf', cpf).gte('created_at', since)
    if (!error && (count ?? 0) >= PIX_MAX_PER_CPF) {
      return Response.json({ error: 'Muitas tentativas de pagamento. Aguarde alguns minutos ou use o Pix já gerado.' }, { status: 429 })
    }
  } catch { /* consulta indisponível: segue sem limite */ }

  const fullItemsCents = items.reduce((sum, i) => sum + toCents(i.price) * i.quantity, 0)
  // Desconto de 5% apenas quando o cliente tentou pagar no cartão; Pix direto = valor cheio.
  // Card attempts are no longer offered, so the client flag is never trusted.
  const cardAttempted = false
  const couponFactor = 1 - couponRate(body.coupon)
  // Cada valor é descontado item a item para que a soma enviada ao gateway feche com o total.
  const unitCents = (price: number) => Math.round((cardAttempted ? Math.round(toCents(price) * (1 - CARD_PIX_DISCOUNT)) : toCents(price)) * couponFactor)
  void fullItemsCents
  const itemsCents = items.reduce((sum, i) => sum + unitCents(i.price) * i.quantity, 0)
  const shippingFeeCents = Math.round(toCents(shipping.price) * couponFactor)
  const orderRef = `IC${Date.now().toString(36).toUpperCase()}`
  const origin = request.headers.get('origin') ?? new URL(request.url).origin
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1'

  const amount = (itemsCents + shippingFeeCents) / 100
  const street = text(info.street)
  const streetNumber = text(info.number, 20)
  const complement = text(info.complement)
  const neighborhood = text(info.district)
  const city = text(info.city)

  const rawTracking = body.tracking && typeof body.tracking === 'object' ? body.tracking : {}
  const trackingParameters = Object.fromEntries(
    TRACKING_KEYS.filter((key) => typeof rawTracking[key] === 'string' && rawTracking[key]).map(
      (key) => [key, text(rawTracking[key], 200)],
    ),
  )
  console.log('[tracking]', orderRef, JSON.stringify(trackingParameters))

  const persistOrder = async (transactionId: string, providerStatus: string, pixCode: string, expiresAt: string | null, partsCount = 1) => {
    const { saveStoreOrder } = await import('@/lib/orders.server')
    void import('@/lib/openai-capi.server').then(m => m.sendOpenAiOrderCreated(orderRef, `${origin}/checkout`)).catch(() => {})
    let permission: { ad_consent_id: string | null; ad_collection_permission: { allowed: boolean; explicit: boolean; country: string; notice_version: string } | null } = { ad_consent_id: null, ad_collection_permission: null }
    try {
      const { readAdConsent } = await import('@/lib/google-ad-consent.server')
      const c = await readAdConsent(request)
      if (c) permission = { ad_consent_id: c.id, ad_collection_permission: { allowed: c.allowed && body.adPermissionAllowed === true && request.headers.get('sec-gpc') !== '1', explicit: c.explicit_choice, country: c.country, notice_version: c.notice_version } }
    } catch { /* Consent failure must never interrupt a payment; exclude it from export. */ }
    let cpf_hash: string | null = null
    try { const { hashCpf } = await import('@/lib/cpf-hash.server'); cpf_hash = await hashCpf(cpf) } catch { /* tracking match only */ }
    const { captureMetaContext } = await import('@/lib/meta-events.server')
    const metaContext = permission.ad_collection_permission?.allowed ? captureMetaContext(request) : null
    await saveStoreOrder({ ...permission, meta_context: metaContext, pix_parts_count: partsCount, cpf_hash, customer_cpf: cpf, transaction_id: transactionId, order_ref: orderRef, amount, customer_name: name, email, phone, provider_status: providerStatus, pix_code: pixCode, items: items.map(({ title, price, quantity }) => ({ title, price, quantity })), address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state }, tracking: trackingParameters, click_captured_at: typeof trackingParameters.click_at === 'string' && Number.isFinite(Date.parse(trackingParameters.click_at)) ? new Date(trackingParameters.click_at).toISOString() : null, session_id: typeof body.sessionId === 'string' && /^[0-9a-f-]{36}$/i.test(body.sessionId) ? body.sessionId : null })
    try {
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
      if (typeof body.sessionId === 'string' && /^[0-9a-f-]{36}$/i.test(body.sessionId)) {
        const { data } = await supabaseAdmin.from('store_recovery_profiles').update({ state: 'pix', pix: { transactionId, orderRef, amount, pixCode, expiresAt },
          expires_at: expiresAt && Number.isFinite(Date.parse(expiresAt)) ? expiresAt : new Date().toISOString(), updated_at: new Date().toISOString(),
        }).eq('session_id', body.sessionId).eq('email', email.toLowerCase()).select('*').maybeSingle()
        if (data) { const { syncRecoveryProfile } = await import('@/lib/brevo.server'); await syncRecoveryProfile(data) }
      }
    } catch { console.error('[Brevo] Pix sync failed') }
  }

  const { getGatewayPriority, resolveCredentials } = await import('@/lib/gateway-settings.server')
  let priority: Awaited<ReturnType<typeof getGatewayPriority>>
  try { priority = await getGatewayPriority() } catch {
    return Response.json({ error: 'Pagamento indisponível no momento.' }, { status: 503 })
  }
  for (const gateway of priority) {
  if (gateway === 'masterfy') {
    try {
      if (!process.env.MASTERFY_API_KEY) continue
      const splitAmounts = masterfySplitAmounts(itemsCents + shippingFeeCents)
      if (!splitAmounts) continue // Above three parts, retain the configured full-value reserves.
      const { createMasterfyPix } = await import('@/lib/masterfy.server')
      const input = { amountCents: itemsCents + shippingFeeCents, shippingFeeCents, customer: { name, email, phone, cpf },
        items: items.map(i => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity })),
        address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state }, ip, orderRef, tracking: trackingParameters }
      if (splitAmounts.length > 1) {
        const { createMasterfySplitPix, MasterfyPartialCreationError } = await import('@/lib/masterfy-split.server')
        try {
          return Response.json(await createMasterfySplitPix(input, (id, status, code, count) => persistOrder(id, status, code, null, count)))
        } catch (error) {
          if (error instanceof MasterfyPartialCreationError) return Response.json({ error: error.message }, { status: 503 })
          throw error
        }
      }
      const tx = await createMasterfyPix(input)
      const pixCode = tx.data?.copypaste
      if (!pixCode) throw new Error('Masterfy não retornou código Pix')
      await persistOrder(`mfy_${tx.id}`, tx.status, pixCode, null)
      return Response.json({ transactionId: `mfy_${tx.id}`, orderRef, status: tx.status, amount, pixCode, expiresAt: null })
    } catch { console.error('[pix] gateway failed: masterfy') }
  }
  if (gateway === 'syncpay') {
    try {
      const credentials = await resolveCredentials('syncpay')
      if (!credentials && !(process.env.SYNCPAY_CLIENT_ID && process.env.SYNCPAY_CLIENT_SECRET)) continue
      const { createSyncPayPix } = await import('@/lib/syncpay')
      const totalCents = itemsCents + shippingFeeCents
      const tx = await createSyncPayPix({ amountCents: totalCents, customer: { name, email, phone, cpf }, webhookUrl: `${origin}/api/webhooks/syncpay`, description: `Pedido ${orderRef}` }, credentials)
      const expiresAt = new Date(Date.now() + 86400000).toISOString()
      await persistOrder(`syp_${tx.identifier}`, 'pending', tx.pixCode, expiresAt)
      return Response.json({ transactionId: `syp_${tx.identifier}`, orderRef, status: 'pending', amount: totalCents / 100, pixCode: tx.pixCode, expiresAt })
    } catch { console.error('[pix] gateway failed: syncpay') }
  }
  if (gateway === 'beehive') {
    try {
      const credentials = await resolveCredentials('beehive')
      if (!credentials && !process.env.BEEHIVE_SECRET_KEY) continue
      const { createBeehivePix, extractBeehivePixCode } = await import('@/lib/beehive')
      const bhItems = items.map((i) => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity }))
      const totalCents = itemsCents + shippingFeeCents
      const tx = await createBeehivePix({ amountCents: totalCents, customer: { name, email, phone, cpf }, items: bhItems, shippingFeeCents, postbackUrl: `${origin}/api/webhooks/beehive`, ip, orderRef, shopUrl: 'https://icedcar.com.br' }, credentials)
      const pixCode = extractBeehivePixCode(tx)
      if (pixCode) {
        const expiresAt = tx.pix?.expirationDate ?? tx.pix?.expiresAt ?? null
        await persistOrder(`bhv_${tx.id}`, tx.status, pixCode, expiresAt)
        return Response.json({ transactionId: `bhv_${tx.id}`, orderRef, status: tx.status, amount: totalCents / 100, pixCode, expiresAt })
      }
      console.error('[beehive] transaction without pix code', tx.id, tx.status)
    } catch { console.error('[pix] gateway failed: beehive') }
  }
  if (gateway === 'mangofy') {
    try {
      const credentials = await resolveCredentials('mangofy')
      const { createMangofyPix, isMangofyConfigured } = await import('@/lib/mangofy')
      if (!credentials && !isMangofyConfigured()) continue
      const mgItems = items.map((i) => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity }))
      const tx = await createMangofyPix({ customer: { name, email, phone, cpf }, items: mgItems, shippingCents: shippingFeeCents, postbackUrl: `${origin}/api/webhooks/mangofy`, externalRef: orderRef, ip,
        metadata: Object.fromEntries(Object.entries(trackingParameters ?? {}).map(([k, v]) => [k, String(v).slice(0, 200)])) }, credentials)
      if (tx.pixCode) {
        const total = (mgItems.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0) + shippingFeeCents) / 100
        await persistOrder(`mgf_${tx.id}`, tx.status, tx.pixCode, tx.expiresAt)
        return Response.json({ transactionId: `mgf_${tx.id}`, orderRef, status: tx.status, amount: total, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
      }
      console.error('[mangofy] transaction without pix code', tx.id, tx.status)
    } catch { console.error('[pix] gateway failed: mangofy') }
  }
  if (gateway === 'unipay') {
    try {
      const credentials = await resolveCredentials('unipay')
      const { createUnipayPix, isUnipayConfigured } = await import('@/lib/unipay')
      if (!credentials && !isUnipayConfigured()) continue
      const upItems = items.map((i) => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity }))
      if (shippingFeeCents > 0) upItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1 })
      const tx = await createUnipayPix({ customer: { name, email, phone, cpf }, items: upItems, postbackUrl: `${origin}/api/webhooks/unipay`, externalRef: orderRef, ip,
        address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state },
        metadata: Object.fromEntries(Object.entries(trackingParameters ?? {}).map(([k, v]) => [k, String(v).slice(0, 200)])) }, credentials)
      if (tx.pixCode) {
        const total = upItems.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0) / 100
        await persistOrder(`unp_${tx.id}`, tx.status, tx.pixCode, tx.expiresAt)
        return Response.json({ transactionId: `unp_${tx.id}`, orderRef, status: tx.status, amount: total, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
      }
      console.error('[unipay] transaction without pix code', tx.id, tx.status)
    } catch { console.error('[pix] gateway failed: unipay') }
  }
  if (gateway === 'venuspay') {
    try {
      const credentials = await resolveCredentials('venuspay')
      if (!credentials && !process.env.VENUSPAY_SECRET_KEY) continue
      const { createVenusPayPix } = await import('@/lib/venuspay.server')
      const tx = await createVenusPayPix({ amount, name, email, document: cpf, phone,
        description: items.map(i => `${i.quantity}x ${i.title}`).join(', ').slice(0, 250),
        metadata: { ...trackingParameters, pedido_interno: orderRef } }, credentials)
      await persistOrder(`vnp_${tx.id}`, tx.status, tx.pixCode, tx.expiresAt)
      return Response.json({ transactionId: `vnp_${tx.id}`, orderRef, amount, status: tx.status,
        pixCode: tx.pixCode, qrCodeBase64: tx.qrCodeBase64, expiresAt: tx.expiresAt })
    } catch { console.error('[pix] gateway failed: venuspay') }
  }
  if (gateway === 'assetpay') {
    try {
      const assetItems = items.map((i) => ({
        title: i.title,
        unitPriceCents: unitCents(i.price),
        quantity: i.quantity,
        externalRef: i.externalRef,
      }))
      if (shippingFeeCents > 0) {
        assetItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1, externalRef: 'frete' })
      }
      const credentials = await resolveCredentials('assetpay')
      if (!credentials && !isAssetPayConfigured()) continue
      const tx = await createAssetPayPix({
        amountCents: itemsCents + shippingFeeCents,
        customer: { name, email, phone, cpf },
        address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state },
        items: assetItems,
        postbackUrl: `${origin}/api/webhooks/assetpay`,
        ip,
        orderRef,
        tracking: trackingParameters,
      }, credentials)
      if (tx.pix?.qrcode) {
        await persistOrder(`asp_${tx.id}`, tx.status, tx.pix.qrcode, tx.pix.expirationDate ?? null)
        return Response.json({
          transactionId: `asp_${tx.id}`,
          orderRef,
          status: tx.status,
          amount,
          pixCode: tx.pix.qrcode,
          expiresAt: tx.pix.expirationDate ?? null,
        })
      }
      console.error('[assetpay] transaction without pix code', tx.id, tx.status)
    } catch (error) {
      console.error('[pix] gateway failed: assetpay')
    }
  }

  if (gateway === 'blackcat') {
    try {
      const credentials = await resolveCredentials('blackcat')
      if (!credentials && !isBlackcatConfigured()) continue
      const bkItems = items.map((i) => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity }))
      if (shippingFeeCents > 0) bkItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1 })
      const tx = await createBlackcatPix({ amountCents: itemsCents + shippingFeeCents, customer: { name, email, phone, cpf }, items: bkItems, postbackUrl: `${origin}/api/webhooks/blackcat`, externalRef: orderRef, utm: trackingParameters as Record<string, string>, originToken: typeof body.originToken === 'string' ? body.originToken.slice(0, 2000) : undefined }, credentials)
      if (tx.pixCode) {
        const total = bkItems.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0) / 100
        await persistOrder(`bkc_${tx.id}`, tx.status, tx.pixCode, tx.expiresAt)
        return Response.json({ transactionId: `bkc_${tx.id}`, orderRef, status: tx.status, amount: total, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
      }
      console.error('[blackcat] transaction without pix code', tx.id, tx.status)
    } catch {
      console.error('[pix] gateway failed: blackcat')
    }
  }

  if (gateway === 'invictus') {
    try {
      const credentials = await resolveCredentials('invictus')
      if (!credentials && !isInvictusConfigured()) continue
      const invItems = items.map((i) => ({ title: i.title, unitPriceCents: unitCents(i.price), quantity: i.quantity, externalRef: i.externalRef }))
      if (shippingFeeCents > 0) invItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1, externalRef: 'frete' })
      const tx = await createInvictusPix({ amountCents: itemsCents + shippingFeeCents, customer: { name, email, phone, cpf }, items: invItems, postbackUrl: `${origin}/api/webhooks/invictus` }, credentials)
      if (tx.pixCode) {
        const total = invItems.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0) / 100
        await persistOrder(`inv_${tx.id}`, tx.status, tx.pixCode, tx.expiresAt)
        return Response.json({ transactionId: `inv_${tx.id}`, orderRef, status: tx.status, amount: total, pixCode: tx.pixCode, expiresAt: tx.expiresAt })
      }
      console.error('[invictus] transaction without pix code', tx.id, tx.status)
    } catch {
      console.error('[pix] gateway failed: invictus')
    }
  }

  if (gateway === 'codefy') {
    try {
      const credentials = await resolveCredentials('codefy')
      if (!credentials && !isCodefyConfigured()) continue
      const tx = await createCodefyPix({
        amount,
        description: items.map((i) => `${i.quantity}x ${i.title}`).join(', ').slice(0, 250),
        originUrl: origin,
        externalId: orderRef,
        callbackUrl: `${origin}/api/webhooks/codefy`,
        customer: {
          name,
          email,
          phone,
          cpf,
          address: { street, number: streetNumber, complement, neighborhood, city, state, zip: zipCode },
        },
        trackingParameters,
      }, credentials)
      if (tx.pix_code) {
        await persistOrder(`cfy_${tx.id}`, tx.status, tx.pix_code, tx.expires_at ?? null)
        return Response.json({
          transactionId: `cfy_${tx.id}`,
          orderRef,
          status: tx.status,
          amount,
          pixCode: tx.pix_code,
          expiresAt: tx.expires_at ?? null,
        })
      }
      console.error('[codefy] transaction without pix code', tx.id, tx.status)
    } catch (error) {
      console.error('[pix] gateway failed: codefy')
    }
  }

  if (gateway === 'umbrella') {
  try {
    const credentials = await resolveCredentials('umbrella')
    if (!credentials && !process.env.UMBRELLA_API_KEY) continue
    const tx = await createPixTransaction({
      amountCents: itemsCents + shippingFeeCents,
      shippingFeeCents,
      customer: {
        name,
        email,
        phone,
        cpf,
        address: {
          street: text(info.street),
          streetNumber: text(info.number, 20),
          complement: text(info.complement),
          zipCode,
          neighborhood: text(info.district),
          city: text(info.city),
          state,
        },
      },
      items: items.map((i) => ({
        title: i.title,
        unitPriceCents: unitCents(i.price),
        quantity: i.quantity,
        externalRef: i.externalRef,
      })),
      postbackUrl: `${origin}/api/webhooks/umbrella`,
      ip,
      orderRef,
      tracking: trackingParameters,
    }, credentials)

    const pixCode = extractPixCode(tx)
    if (!pixCode) {
      console.error('[umbrella] transaction without pix code', tx.id, tx.status)
      throw new UmbrellaError('O gateway não retornou o código Pix', 502)
    }

    await persistOrder(`umb_${tx.id}`, tx.status, pixCode, tx.pix?.expirationDate ?? null)
    return Response.json({
      transactionId: `umb_${tx.id}`,
      orderRef,
      status: tx.status,
      amount: (itemsCents + shippingFeeCents) / 100,
      pixCode,
      expiresAt: tx.pix?.expirationDate ?? null,
    })
  } catch (error) {
    console.error('[pix] gateway failed: umbrella')
  }

  }
  }

  return Response.json(
    { error: 'Não foi possível gerar o Pix agora. Tente novamente.' },
    { status: 502 },
  )
}

/** No máximo 8 cobranças Pix por CPF a cada 30 minutos. */
const PIX_MAX_PER_CPF = 8
const PIX_WINDOW_MS = 30 * 60 * 1000

export const Route = createFileRoute('/api/pix')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
