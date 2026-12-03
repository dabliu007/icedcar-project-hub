export const ICEDCAR_META_PIXEL_ID = '1716654070024141'
export const META_EVENTS = new Set(['PageView', 'ViewContent', 'CustomizeProduct', 'AddToCart', 'InitiateCheckout', 'AddPaymentInfo', 'Lead', 'Purchase', 'PixGerado', 'AddShippingInfo'])
export const purchaseEventId = (orderRef: string) => `purchase-${orderRef}`

export function metaParams(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object') return {}
  const p = input as Record<string, unknown>
  const result: Record<string, unknown> = {}
  if (typeof p.value === 'number' && Number.isFinite(p.value) && p.value >= 0) result.value = p.value
  if (p.currency === 'BRL') result.currency = 'BRL'
  for (const key of ['content_type', 'order_id', 'payment_method', 'shipping_tier']) {
    if (typeof p[key] === 'string') result[key] = p[key].slice(0, 100)
  }
  if (Array.isArray(p.content_ids)) result.content_ids = p.content_ids.filter(x => typeof x === 'string').slice(0, 20)
  if (typeof p.num_items === 'number' && Number.isInteger(p.num_items)) result.num_items = p.num_items
  // Product customizations may contain a customer's name; never forward free-form titles.
  return result
}

export function confirmedMetaPurchase(order: { order_ref: string; status: string; kind: string; paid_at: string | null; amount: number }, now = Date.now()) {
  const time = order.paid_at ? Date.parse(order.paid_at) : NaN
  if (order.status !== 'paid' || order.kind !== 'produto' || !Number.isFinite(time) || time > now || time < now - 7 * 86400000 || !Number.isFinite(order.amount) || order.amount <= 0) return null
  return { event_name: 'Purchase', event_time: Math.floor(time / 1000), event_id: purchaseEventId(order.order_ref), custom_data: { value: order.amount, currency: 'BRL', order_id: order.order_ref } }
}