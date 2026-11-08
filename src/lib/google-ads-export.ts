import { validAdPermission } from './google-ad-consent-shared'

export type ExportOrder = { status: string; kind: string; order_ref: string; amount: number; paid_at: string | null; tracking: unknown; ad_collection_permission: unknown; ad_conversion_permission: unknown; consent: unknown }
const columns = ['transaction_id', 'conversion_time', 'value', 'currency', 'gclid', 'gbraid', 'wbraid', 'ad_user_data', 'ad_personalisation']
export function googlePurchaseCsv(orders: ExportOrder[]) {
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`
  const rows = orders.flatMap(order => {
    if (order.status !== 'paid' || order.kind !== 'produto' || !validAdPermission(order.ad_collection_permission) || !validAdPermission(order.ad_conversion_permission) || !validAdPermission(order.consent) || !order.paid_at || !Number.isFinite(Date.parse(order.paid_at)) || !Number.isFinite(order.amount) || order.amount <= 0 || !/^[A-Za-z0-9_-]{1,100}$/.test(order.order_ref)) return []
    const tracking = order.tracking && typeof order.tracking === 'object' ? order.tracking as Record<string, unknown> : {}
    const ids = ['gclid','gbraid','wbraid'].map(key => typeof tracking[key] === 'string' && /^[A-Za-z0-9_-]{1,200}$/.test(tracking[key] as string) ? tracking[key] as string : '')
    if (!ids.some(Boolean)) return []
    return [[order.order_ref, new Date(order.paid_at).toISOString(), order.amount.toFixed(2), 'BRL', ...ids, 'GRANTED', 'GRANTED'].map(escape).join(',')]
  })
  return `${columns.join(',')}\r\n${rows.length ? rows.join('\r\n') + '\r\n' : ''}`
}
export async function basicExportAuthorized(header: string | null, user: string | undefined, password: string | undefined) {
  if (!user || !password || !header?.startsWith('Basic ')) return false
  let given: string
  try { given = atob(header.slice(6)) } catch { return false }
  const digest = async (text: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  const [a, b] = await Promise.all([digest(given), digest(`${user}:${password}`)])
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i]
  return difference === 0
}