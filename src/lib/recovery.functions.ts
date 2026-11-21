import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { canRecover } from './recovery-rules'

export const getRecovery = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ token: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const result = await supabaseAdmin.from('store_recovery_profiles').select('*').eq('token', data.token).maybeSingle()
    if (result.error || !result.data || !canRecover(result.data)) return { available: false as const }
    const p = result.data
    const paid = await supabaseAdmin.from('store_orders').select('id').eq('email', p.email).eq('status', 'paid').gte('created_at', p.consent_at ?? p.updated_at).limit(1)
    if (paid.error || paid.data?.length) return { available: false as const }
    if (p.pix) {
      const pix = p.pix as { transactionId: string; orderRef: string; amount: number; pixCode: string; expiresAt: string }
      const order = await supabaseAdmin.from('store_orders').select('status,pix_parts_count,amount').eq('transaction_id', pix.transactionId).maybeSingle()
      if (!order.data || order.data.status !== 'pending') return { available: false as const }
      if (order.data.pix_parts_count > 1) {
        const { data: parts, error } = await supabaseAdmin.from('store_pix_parts').select('transaction_id,amount_cents,pix_code,provider_status').eq('parent_transaction_id', pix.transactionId).order('part_index')
        if (error || !parts || parts.length !== order.data.pix_parts_count || parts.reduce((n, p) => n + p.amount_cents, 0) !== Math.round(Number(order.data.amount) * 100)) return { available: false as const }
        const first = parts[0]
        if (!first) return { available: false as const }
        return { available: true as const, kind: 'pix' as const, cart: null, shippingId: null, pix: { ...pix, pixCode: first.pix_code,
          parts: parts.map(p => ({ transactionId: p.transaction_id, amount: p.amount_cents / 100, pixCode: p.pix_code, paid: p.provider_status === 'PAID' })) } }
      }
      return { available: true as const, kind: 'pix' as const, pix, cart: null, shippingId: null }
    }
    return { available: true as const, kind: 'cart' as const, pix: null, cart: p.cart, shippingId: p.shipping_id }
  })