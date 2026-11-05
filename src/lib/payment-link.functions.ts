import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

// Public payment link: returns only the pending Pix (no personal data) for an order reference.
export const getPaymentLink = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ ref: z.string().trim().regex(/^[A-Z0-9]{6,20}$/) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const r = await supabaseAdmin.from('store_orders').select('order_ref,status,amount,transaction_id,pix_code').eq('order_ref', data.ref).maybeSingle()
    const o = r.data as { order_ref: string; status: string; amount: number | string; transaction_id: string | null; pix_code: string | null } | null
    if (r.error || !o) return { state: 'missing' as const }
    if (o.status === 'paid') return { state: 'paid' as const }
    if (o.status !== 'pending' || !o.pix_code || !o.transaction_id) return { state: 'missing' as const }
    return { state: 'pending' as const, charge: { transactionId: o.transaction_id, orderRef: o.order_ref, amount: Number(o.amount), pixCode: o.pix_code } }
  })
