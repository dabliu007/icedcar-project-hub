import { createServerFn } from '@tanstack/react-start'
import { isCarrierTrackingCode } from './order-tracking'

// A transaction ID is the same unguessable capability used by the Pix status screen.
// Never disclose customer data or allow the browser to mark a payment approved.
// Returns null until the payment is confirmed; the tracking code stays empty until the team posts the order.
export const getConfirmedOrderTracking = createServerFn({ method: 'POST' })
  .inputValidator((input: { transactionId: string; orderRef: string }) => {
    if (!/^[\w-]{6,90}$/.test(input?.transactionId) || !/^[A-Za-z0-9_-]{4,100}$/.test(input?.orderRef)) throw new Error('Pedido inválido.')
    return input
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const result = await supabaseAdmin.from('store_orders').select('tracking_code').eq('transaction_id', data.transactionId).eq('order_ref', data.orderRef).eq('status', 'paid').eq('kind', 'produto').maybeSingle()
    if (result.error) throw new Error('Não foi possível consultar o pedido.')
    if (!result.data) return null
    const code = (result.data.tracking_code ?? '').trim().toUpperCase()
    return { code: isCarrierTrackingCode(code) ? code : '' }
  })
