import { sendTemplateEmail } from './email-templates/send-email'
import type { Database } from '@/integrations/supabase/types'
type Order = Database['public']['Tables']['store_orders']['Row']
export type OrderEmailEvent = 'order-created' | 'order-confirmed' | 'order-shipped' | 'order-completed'
export async function notifyOrder(event: OrderEmailEvent, order: Order) {
  if (!order.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return { sent: false, reason: 'missing_email' }
  if (event !== 'order-created' && order.status !== 'paid') return { sent: false, reason: 'unpaid' }
  if (event === 'order-shipped' && !['enviado', 'em_transito'].includes(order.shipping_status)) return { sent: false, reason: 'not_shipped' }
  if (event === 'order-completed' && order.shipping_status !== 'entregue') return { sent: false, reason: 'not_delivered' }
  const items = Array.isArray(order.items) ? order.items.flatMap(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item) || typeof item.title !== 'string') return []
    return [{ title: item.title, quantity: Number(item.quantity) || 1 }]
  }) : []
  try {
    return await sendTemplateEmail(event, order.email, { idempotencyKey: `${event}:${order.transaction_id}`, templateData: { name: order.customer_name, orderRef: order.order_ref, amount: Number(order.amount), items, trackingCode: order.tracking_code ?? '' } })
  } catch (error) {
    // Payment/order writes must remain successful when DNS, delivery or rate limits reject a send.
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'send_failed'
    console.error('[order-email]', event, code)
    return { sent: false, reason: code }
  }
}