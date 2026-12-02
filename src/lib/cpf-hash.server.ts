import { createServerOnlyFn } from '@tanstack/react-start'
import { isCarrierTrackingCode } from './order-tracking'

// Keyed hash so orders can be matched by CPF without storing the CPF itself.
export const hashCpf = createServerOnlyFn(async (cpf: string) => {
  const digits = cpf.replace(/\D/g, '')
  const secret = process.env.PIX_CREDENTIALS_ENCRYPTION_KEY ?? 'icecar'
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`cpf:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(digits))
  return Array.from(new Uint8Array(sig)).map((n) => n.toString(16).padStart(2, '0')).join('')
})

export type OrderStatus = {
  orderRef: string
  purchaseAt: number | null
  shippingStatus: string
  shippingUpdatedAt: number | null
  /** Only a code registered by the team after posting; never an auto-generated reference. */
  trackingCode: string
}

const COLS = 'order_ref, created_at, paid_at, shipping_status, shipping_updated_at, tracking_code'
type Row = { order_ref: string; created_at: string; paid_at: string | null; shipping_status: string | null; shipping_updated_at: string | null; tracking_code: string | null }

function toStatus(row: Row): OrderStatus {
  const code = (row.tracking_code ?? '').trim().toUpperCase()
  const purchase = row.paid_at ?? row.created_at
  return {
    orderRef: row.order_ref,
    purchaseAt: purchase ? Date.parse(purchase) : null,
    shippingStatus: row.shipping_status || 'aguardando',
    shippingUpdatedAt: row.shipping_updated_at ? Date.parse(row.shipping_updated_at) : null,
    trackingCode: isCarrierTrackingCode(code) ? code : '',
  }
}

// Real status of the latest paid product order, found by CPF or by a carrier tracking code.
// Returns no buyer data (name, CPF), so a code alone never reveals who bought it.
export async function lookupOrderStatus(query: { cpf?: string; code?: string }): Promise<OrderStatus | null> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const paid = () => supabaseAdmin.from('store_orders').select(COLS).eq('kind', 'produto').eq('status', 'paid')
  if (query.code) {
    const clean = query.code.trim().toUpperCase()
    if (!isCarrierTrackingCode(clean)) return null
    const { data } = await paid().ilike('tracking_code', clean).order('created_at', { ascending: false }).limit(1).maybeSingle()
    return data ? toStatus(data as Row) : null
  }
  if (!query.cpf) return null
  const hash = await hashCpf(query.cpf)
  const { data } = await paid().eq('cpf_hash', hash).order('created_at', { ascending: false }).limit(1).maybeSingle()
  return data ? toStatus(data as Row) : null
}
