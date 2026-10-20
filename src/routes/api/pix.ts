import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'
import { SHIPPING_OPTIONS } from '@/lib/shipping'
import { CodefyError, createCodefyPix, isCodefyConfigured } from '@/lib/codefy'
import { UmbrellaError, createPixTransaction, extractPixCode } from '@/lib/umbrella'
import { CARD_PIX_DISCOUNT, VALID_PRODUCT_PRICES } from '@/lib/pricing'
import { ORDER_BUMPS } from '@/lib/order-bumps'
import { AssetPayError, createAssetPayPix, isAssetPayConfigured } from '@/lib/assetpay'

const TRACKING_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
  'src', 'sck', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid',
  'landing_page', 'referrer', 'origem',
]

const MAX_TOTAL_QUANTITY = 10

const toCents = (value: number) => Math.round(value * 100)
const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')
const text = (value: unknown, max = 120) => String(value ?? '').trim().slice(0, max)

type IncomingItem = { title?: unknown; price?: unknown; quantity?: unknown; productId?: unknown }

async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body) return Response.json({ error: 'Requisição inválida' }, { status: 400 })

  const info = body.info ?? {}
  const rawItems: IncomingItem[] = Array.isArray(body.items) ? body.items : []
  const shipping = SHIPPING_OPTIONS.find((o) => o.id === body.shippingId)

  const items = rawItems.map((item, index) => {
    const price = Number(item.price)
    const quantity = Number(item.quantity)
    const bump = ORDER_BUMPS.find((product) => product.id === item.productId)
    const validProduct = item.productId == null ? VALID_PRODUCT_PRICES.includes(price) : Boolean(bump && price === bump.price && quantity === 1)
    return {
      title: text(item.title, 200) || 'IcedCar personalizado',
      price,
      quantity,
      externalRef: `item-${index + 1}`,
      valid: validProduct && Number.isInteger(quantity) && quantity > 0,
    }
  })
  const totalQuantity = items.reduce((sum, i) => sum + (i.valid ? i.quantity : 0), 0)

  if (
    !shipping ||
    items.length === 0 ||
    items.some((i) => !i.valid) ||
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

  const fullItemsCents = items.reduce((sum, i) => sum + toCents(i.price) * i.quantity, 0)
  // Desconto de 5% apenas quando o cliente tentou pagar no cartão; Pix direto = valor cheio.
  const cardAttempted = body.cardAttempted === true
  const itemsCents = cardAttempted ? Math.round(fullItemsCents * (1 - CARD_PIX_DISCOUNT)) : fullItemsCents
  const shippingFeeCents = toCents(shipping.price)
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

  // Asset Pay é o gateway Pix principal; Codefy e Umbrella ficam como reserva.
  if (isAssetPayConfigured()) {
    try {
      const assetItems = items.map((i) => ({
        title: i.title,
        unitPriceCents: cardAttempted ? Math.round(toCents(i.price) * (1 - CARD_PIX_DISCOUNT)) : toCents(i.price),
        quantity: i.quantity,
        externalRef: i.externalRef,
      }))
      if (shippingFeeCents > 0) {
        assetItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1, externalRef: 'frete' })
      }
      const tx = await createAssetPayPix({
        amountCents: itemsCents + shippingFeeCents,
        customer: { name, email, phone, cpf },
        address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state },
        items: assetItems,
        postbackUrl: `${origin}/api/webhooks/assetpay`,
        ip,
        orderRef,
        tracking: trackingParameters,
      })
      if (tx.pix?.qrcode) {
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
      console.error('[assetpay] falling back to codefy', error instanceof AssetPayError ? error.message : error)
    }
  }

  if (isCodefyConfigured()) {
    try {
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
      })
      if (tx.pix_code) {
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
      console.error('[codefy] falling back to assetpay', error instanceof CodefyError ? error.message : error)
    }
  }

  if (isAssetPayConfigured()) {
    try {
      const assetItems = items.map((i) => ({
        title: i.title,
        unitPriceCents: cardAttempted ? Math.round(toCents(i.price) * (1 - CARD_PIX_DISCOUNT)) : toCents(i.price),
        quantity: i.quantity,
        externalRef: i.externalRef,
      }))
      if (shippingFeeCents > 0) {
        assetItems.push({ title: `Frete ${shipping.name}`, unitPriceCents: shippingFeeCents, quantity: 1, externalRef: 'frete' })
      }
      const tx = await createAssetPayPix({
        amountCents: itemsCents + shippingFeeCents,
        customer: { name, email, phone, cpf },
        address: { zipCode, street, number: streetNumber, complement, neighborhood, city, state },
        items: assetItems,
        postbackUrl: `${origin}/api/webhooks/assetpay`,
        ip,
        orderRef,
        tracking: trackingParameters,
      })
      if (tx.pix?.qrcode) {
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
      console.error('[assetpay] falling back to umbrella', error instanceof AssetPayError ? error.message : error)
    }
  }





  try {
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
        unitPriceCents: cardAttempted
          ? Math.round(toCents(i.price) * (1 - CARD_PIX_DISCOUNT))
          : toCents(i.price),
        quantity: i.quantity,
        externalRef: i.externalRef,
      })),
      postbackUrl: `${origin}/api/webhooks/umbrella`,
      ip,
      orderRef,
      tracking: trackingParameters,
    })

    const pixCode = extractPixCode(tx)
    if (!pixCode) {
      console.error('[umbrella] transaction without pix code', tx.id, tx.status)
      return Response.json({ error: 'O gateway não retornou o código Pix' }, { status: 502 })
    }

    return Response.json({
      transactionId: `umb_${tx.id}`,
      orderRef,
      status: tx.status,
      amount: (itemsCents + shippingFeeCents) / 100,
      pixCode,
      expiresAt: tx.pix?.expirationDate ?? null,
    })
  } catch (error) {
    const status = error instanceof UmbrellaError ? error.status : 502
    return Response.json(
      { error: 'Não foi possível gerar o Pix agora. Tente novamente.' },
      { status: status >= 500 ? 502 : 400 },
    )
  }
}

export const Route = createFileRoute('/api/pix')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
