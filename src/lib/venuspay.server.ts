import { z } from 'zod'
import type { GatewayCredentials } from './gateway-rules'

const BASE_URL = 'https://mdjmtirsrhqrurkiqffb.supabase.co/functions/v1'
const statuses = z.enum(['pending', 'approved', 'declined', 'failed', 'expired', 'refunded', 'chargeback'])
const transactionSchema = z.object({ transaction_id: z.string().uuid(), status: statuses })
const paymentSchema = transactionSchema.extend({
  pix_copy_paste: z.string().min(1).max(10000),
  qr_code_base64: z.string().max(2000000).optional(),
  pix_qr_code_base64: z.string().max(2000000).optional(),
  expiration_date: z.string().datetime().optional(),
})
const inputSchema = z.object({
  amount: z.number().min(5).max(1000000).refine(v => Math.abs(v * 100 - Math.round(v * 100)) < 0.000001),
  name: z.string().trim().min(2).max(120), email: z.string().email().max(254),
  document: z.string().regex(/^\d{11,14}$/).optional(), phone: z.string().regex(/^\d{10,15}$/).optional(),
  description: z.string().max(250).optional(), metadata: z.record(z.string(), z.string().max(250)).optional(),
})
export type VenusPayInput = z.infer<typeof inputSchema>

export async function createVenusPayPix(input: VenusPayInput, credentials?: GatewayCredentials) {
  const data = inputSchema.parse(input)
  const { resolveCredentials, rememberCredentials } = await import('./gateway-settings.server')
  const selected = credentials ?? await resolveCredentials('venuspay')
  const key = selected?.apiKey ?? process.env.VENUSPAY_SECRET_KEY
  if (!key) throw new Error('VenusPay não configurada.')
  const orderRef = data.metadata?.pedido_interno
  const idempotencyKey = orderRef && /^[A-Za-z0-9_-]{1,100}$/.test(orderRef) ? `venuspay-${orderRef}` : crypto.randomUUID()
  const response = await fetch(`${BASE_URL}/process-payment`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'Idempotency-Key': idempotencyKey },
    // Use the provider's confirmed minimal request; order details remain in our store.
    body: JSON.stringify({ amount: data.amount, name: data.name, email: data.email }), signal: AbortSignal.timeout(20000), cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Não foi possível gerar o Pix pela VenusPay (HTTP ${response.status}).`)
  const tx = paymentSchema.parse(await response.json())
  if (tx.status !== 'pending') throw new Error('Resposta inesperada da VenusPay.')
  await rememberCredentials('venuspay', tx.transaction_id, { apiKey: key })
  const image = tx.qr_code_base64 ?? tx.pix_qr_code_base64
  return { id: tx.transaction_id, status: tx.status, pixCode: tx.pix_copy_paste,
    qrCodeBase64: image?.startsWith('data:image/png;base64,') ? image : undefined,
    expiresAt: tx.expiration_date ?? null }
}

export async function getVenusPayTransaction(id: string) {
  z.string().uuid().parse(id)
  const response = await fetch(`${BASE_URL}/check-payment-status?transaction_id=${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(8000), cache: 'no-store',
  })
  if (!response.ok) throw new Error('Não foi possível consultar a VenusPay.')
  const tx = transactionSchema.parse(await response.json())
  if (tx.transaction_id !== id) throw new Error('Transação inesperada.')
  return tx
}

export const venusPayWebhookSchema = z.object({
  event: z.enum(['sale.approved', 'sale.declined', 'sale.refunded', 'sale.chargeback', 'pix.generated', 'checkout.started']),
  timestamp: z.string().datetime(),
  data: transactionSchema.extend({ amount: z.number().min(5).max(1000000), payment_method: z.literal('pix') }),
}).refine(p => ({ 'sale.approved': 'approved', 'sale.declined': 'declined', 'sale.refunded': 'refunded', 'sale.chargeback': 'chargeback', 'pix.generated': 'pending', 'checkout.started': 'pending' }[p.event]) === p.data.status)

export async function verifyVenusPaySignature(raw: string, signature: string | null, secret: string) {
  if (!signature || !/^sha256=[a-f0-9]{64}$/i.test(signature)) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const bytes = Uint8Array.from(signature.slice(7).match(/../g) ?? [], pair => parseInt(pair, 16))
  return crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(raw))
}

export async function applyVenusPayEvent(payload: z.infer<typeof venusPayWebhookSchema>) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.rpc('apply_venuspay_event', {
    p_transaction_id: payload.data.transaction_id, p_event: payload.event,
    p_status: payload.data.status, p_amount: payload.data.amount, p_occurred_at: payload.timestamp,
  })
  if (error) throw new Error('Não foi possível registrar o evento VenusPay.')
  return data
}

/** Polling reconciles missed webhooks; revoked orders never become paid again. */
export async function reconcileVenusPayTransaction(id: string) {
  const tx = await getVenusPayTransaction(id)
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const prefixedId = `vnp_${id}`
  const { data: order, error } = await supabaseAdmin.from('store_orders').select('provider_status,paid_at').eq('transaction_id', prefixedId).maybeSingle()
  if (error || !order) throw new Error('Pedido não encontrado.')
  const revoked = ['refunded', 'chargeback'].includes(order.provider_status)
  if (!revoked) {
    const { updateStorePayment } = await import('./orders.server')
    if (tx.status === 'refunded' || tx.status === 'chargeback') {
      const { error: revokeError } = await supabaseAdmin.from('store_orders').update({ status: 'cancelled', provider_status: tx.status }).eq('transaction_id', prefixedId)
      if (revokeError) throw new Error('Não foi possível atualizar o pagamento.')
    } else await updateStorePayment(prefixedId, tx.status === 'declined' ? 'failed' : tx.status, tx.status === 'approved', order.paid_at)
  }
  return { status: revoked ? order.provider_status : tx.status, paid: !revoked && tx.status === 'approved', paidAt: order.paid_at }
}