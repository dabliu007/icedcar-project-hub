import { z } from 'zod'
import type { GatewayCredentials } from './gateway-rules'
import { allPixPartsPaid } from './pix-split'

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/udc_masterfy'
export const masterfyPaymentSchema = z.object({
  id: z.string().min(1).max(90).regex(/^[a-zA-Z0-9_-]+$/),
  amount: z.number().int().positive(), currency: z.literal('BRL'), method: z.literal('PIX'),
  status: z.enum(['PENDING', 'PROCESSING', 'PAID', 'REFUSED', 'REFUNDED', 'MED', 'CHARGEDBACK']),
  externalRef: z.string().max(120).nullable(), paidAt: z.string().datetime().nullable(),
  data: z.object({ copypaste: z.string().max(5000).optional() }).optional(),
})
export type MasterfyPayment = z.infer<typeof masterfyPaymentSchema>
export type MasterfyPixInput = {
  amountCents: number; shippingFeeCents: number; orderRef: string; ip: string
  customer: { name: string; email: string; phone: string; cpf: string }
  items: { title: string; unitPriceCents: number; quantity: number }[]
  address: { zipCode: string; street: string; number: string; complement: string; neighborhood: string; city: string; state: string }
  tracking: Record<string, string>
}
export function buildMasterfyPayment(input: MasterfyPixInput) {
  const total = input.items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0) + input.shippingFeeCents
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents <= 0 || total !== input.amountCents) throw new Error('Total Masterfy inválido')
  const a = input.address
  return {
    amount: input.amountCents, currency: 'BRL', method: 'PIX', description: `Pedido ${input.orderRef}`,
    externalRef: input.orderRef, notificationUrl: 'https://www.icecar.com.br/api/public/webhooks/masterfy', ip: input.ip,
    payer: { name: input.customer.name, taxId: input.customer.cpf, email: input.customer.email, phone: `+${input.customer.phone.startsWith('55') && input.customer.phone.length > 11 ? '' : '55'}${input.customer.phone}` },
    items: input.items.map(i => ({ quantity: i.quantity, name: i.title.padEnd(3).slice(0, 256), price: i.unitPriceCents, type: 'PHYSICAL' })),
    delivery: { fee: input.shippingFeeCents, address: { country: 'BR', state: a.state, city: a.city, district: a.neighborhood, street: a.street, number: a.number, zipCode: a.zipCode, ...(a.complement ? { complement: a.complement } : {}) } },
    metadata: { provider: 'icecar', orderId: input.orderRef, sellerTaxId: '41720239000113', sellerEmail: 'sac@icecar.com.br', shopUrl: 'https://www.icecar.com.br', checkoutUrl: 'https://www.icecar.com.br/checkout' },
    utms: Object.fromEntries(Object.entries({ utmSource: 'utm_source', utmMedium: 'utm_medium', utmCampaign: 'utm_campaign', utmContent: 'utm_content', utmTerm: 'utm_term', src: 'src', sck: 'sck' }).filter(([, key]) => input.tracking[key]).map(([key, source]) => [key, input.tracking[source]])),
  }
}
async function masterfyRequest(path: string, init: RequestInit, credentials?: GatewayCredentials, id?: string) {
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('masterfy', id)
  const key = selected?.apiKey ?? process.env.UDC_MASTERFY_API_KEY
  const auth = process.env.LOVABLE_API_KEY
  if (!key || !auth) throw new Error('Conexão Masterfy não configurada')
  const response = await fetch(`${GATEWAY_URL}${path}`, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth}`, 'X-Connection-Api-Key': key }, signal: AbortSignal.timeout(15000) })
  if (!response.ok) {
    const errorBody = await response.text()
    console.error('[masterfy] request failed', response.status, errorBody.slice(0, 500))
    throw Object.assign(new Error(`Masterfy [${response.status}]: ${errorBody}`), { status: response.status })
  }
  const tx = masterfyPaymentSchema.parse(await response.json())
  if (init.method === 'POST') await rememberCredentials('masterfy', tx.id, { apiKey: key })
  return tx
}
export async function createMasterfyPix(input: MasterfyPixInput, credentials?: GatewayCredentials) {
  const tx = await masterfyRequest('/v1/payment', { method: 'POST', body: JSON.stringify(buildMasterfyPayment(input)) }, credentials)
  if (!tx.data?.copypaste || tx.amount !== input.amountCents || tx.externalRef !== input.orderRef) throw new Error('Resposta Pix Masterfy inválida')
  return tx
}
export function masterfyPaymentMatches(tx: MasterfyPayment, order: { amount: number | string; order_ref: string }) {
  return tx.amount === Math.round(Number(order.amount) * 100) && tx.externalRef === order.order_ref && tx.currency === 'BRL' && tx.method === 'PIX'
}
export async function readMasterfyPayment(id: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.from('store_orders').select('status,provider_status,amount,paid_at,pix_parts_count').eq('transaction_id', id).maybeSingle()
  if (error || !data) throw Object.assign(new Error('Transação não encontrada'), { status: 404 })
  const payment = { status: data.provider_status ?? data.status, paid: data.status === 'paid', paidAt: data.paid_at, amount: Number(data.amount) }
  if (data.pix_parts_count > 1) {
    const { data: parts, error: partsError } = await supabaseAdmin.from('store_pix_parts').select('transaction_id,amount_cents,provider_status,part_index').eq('parent_transaction_id', id).order('part_index')
    if (partsError) throw new Error('Não foi possível consultar as partes do Pix')
    return { ...payment, parts: (parts ?? []).map(p => ({ transactionId: p.transaction_id, amount: p.amount_cents / 100, paid: p.provider_status === 'PAID' })) }
  }
  return payment
}
export async function handleMasterfyWebhook(request: Request) {
  const parsed = masterfyPaymentSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 })
  const payload = parsed.data
  if (request.headers.get('x-webhook-event') === 'payment.created') return Response.json({ ok: true })
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const id = `mfy_${payload.id}`
  const { data: part, error: partError } = await supabaseAdmin.from('store_pix_parts').select('*').eq('transaction_id', id).maybeSingle()
  if (partError) return Response.json({ ok: false }, { status: 503 })
  if (part) {
    try {
      const tx = await masterfyRequest(`/v1/payment/${encodeURIComponent(payload.id)}`, {}, undefined, payload.id)
      if (tx.id !== payload.id || tx.amount !== part.amount_cents || tx.externalRef !== part.external_ref) return Response.json({ ok: false }, { status: 409 })
      if (tx.status === 'PAID' && !tx.paidAt) return Response.json({ ok: false }, { status: 503 })
      const { error: recordError } = await supabaseAdmin.rpc('record_masterfy_pix_part', { p_transaction_id: id, p_status: tx.status, ...(tx.paidAt ? { p_paid_at: tx.paidAt } : {}) })
      if (recordError) throw new Error('Falha ao confirmar parte do Pix')
      const [{ data: order, error: orderError }, { data: parts, error: partsError }] = await Promise.all([
        supabaseAdmin.from('store_orders').select('amount,pix_parts_count').eq('transaction_id', part.parent_transaction_id).maybeSingle(),
        supabaseAdmin.from('store_pix_parts').select('amount_cents,provider_status,paid_at').eq('parent_transaction_id', part.parent_transaction_id),
      ])
      if (orderError || partsError || !order || !parts) throw new Error('Pedido incompleto')
      if (allPixPartsPaid(parts.map(p => ({ amountCents: p.amount_cents, paid: p.provider_status === 'PAID' && Boolean(p.paid_at) })), Math.round(Number(order.amount) * 100), order.pix_parts_count)) {
        const paidAt = parts.map(p => p.paid_at).filter((date): date is string => Boolean(date)).sort().at(-1)
        const { updateStorePayment } = await import('./orders.server')
        await updateStorePayment(part.parent_transaction_id, 'PAID', true, paidAt)
      }
      return Response.json({ ok: true })
    } catch { return Response.json({ ok: false }, { status: 503 }) }
  }
  const { data: order, error } = await supabaseAdmin.from('store_orders').select('amount,order_ref,status,pix_parts_count').eq('transaction_id', id).maybeSingle()
  // Allow provider retries when its notification beats order persistence.
  if (error || !order) return Response.json({ ok: false }, { status: 503 })
  if (order.pix_parts_count > 1) return Response.json({ ok: false }, { status: 503 }) // Part persistence may still be in flight; never reconcile the parent as a single Pix.
  if (order.status === 'paid') return Response.json({ ok: true })
  try {
    // One verification per notification, never poll the provider from the payment screen.
    const tx = await masterfyRequest(`/v1/payment/${encodeURIComponent(payload.id)}`, {}, undefined, payload.id)
    if (tx.id !== payload.id || !masterfyPaymentMatches(tx, order)) return Response.json({ ok: false }, { status: 409 })
    if (tx.status === 'PAID' && !tx.paidAt) return Response.json({ ok: false }, { status: 503 })
    const { updateStorePayment } = await import('./orders.server')
    await updateStorePayment(id, tx.status, tx.status === 'PAID', tx.paidAt)
    return Response.json({ ok: true })
  } catch { return Response.json({ ok: false }, { status: 503 }) }
}