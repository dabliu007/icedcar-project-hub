import { createServerFn } from '@tanstack/react-start'
import { nextDispatchDate } from './order-tracking'

// A transaction ID is the same unguessable capability used by the Pix status screen.
// Never disclose customer data or allow the browser to mark a payment approved.
export const getConfirmedOrderTracking = createServerFn({ method: 'POST' })
  .inputValidator((input: { transactionId: string; orderRef: string }) => {
    if (!/^[\w-]{6,90}$/.test(input?.transactionId) || !/^[A-Za-z0-9_-]{4,100}$/.test(input?.orderRef)) throw new Error('Pedido inválido.')
    return input
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const query = () => supabaseAdmin.from('store_orders').select('tracking_code,paid_at').eq('transaction_id', data.transactionId).eq('order_ref', data.orderRef).eq('status', 'paid').eq('kind', 'produto')
    let result = await query().maybeSingle()
    if (result.error) throw new Error('Não foi possível consultar o rastreio.')
    if (!result.data) return null
    if (!result.data.tracking_code.trim()) {
      // Older paid orders are repaired by the same atomic database trigger.
      const updated = await supabaseAdmin.from('store_orders').update({ tracking_code: '' }).eq('transaction_id', data.transactionId).eq('order_ref', data.orderRef).eq('status', 'paid').eq('kind', 'produto').eq('tracking_code', '').select('tracking_code,paid_at').maybeSingle()
      if (updated.error) throw new Error('Não foi possível preparar o rastreio.')
      result = await query().maybeSingle()
    }
    if (result.error || !result.data?.tracking_code) throw new Error('Rastreio indisponível. Tente novamente.')
    return { code: result.data.tracking_code, dispatchDate: result.data.paid_at ? nextDispatchDate(result.data.paid_at) : null }
  })