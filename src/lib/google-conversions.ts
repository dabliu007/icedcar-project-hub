// Pure rules for server-side Google Ads offline conversions (shared by server, admin and tests).
export const CLICK_WINDOW_DAYS = 90
export const MAX_ATTEMPTS = 5
export const CONVERSION_NAME = 'Venda paga (Pix)'
export type ClickId = { type: 'gclid' | 'gbraid' | 'wbraid'; value: string }
export type GoogleTarget = { customerId: string; actionId: string }

const ID_RE = /^[A-Za-z0-9_-]{1,200}$/
// Google accepts exactly one click identifier per conversion: gclid, then gbraid, then wbraid.
export function pickClickId(tracking: unknown): ClickId | null {
  const t = tracking && typeof tracking === 'object' ? tracking as Record<string, unknown> : {}
  for (const type of ['gclid', 'gbraid', 'wbraid'] as const) {
    const v = t[type]
    if (typeof v === 'string' && ID_RE.test(v)) return { type, value: v }
  }
  return null
}
// "yyyy-mm-dd hh:mm:ss-03:00" in Brasília time (no DST since 2019).
export function brasiliaDateTime(iso: string) {
  const d = new Date(Date.parse(iso) - 3 * 3600000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}-03:00`
}
export function clickIsFresh(clickAt: string | null | undefined, paidAt: string) {
  const click = clickAt ? Date.parse(clickAt) : NaN
  const paid = Date.parse(paidAt)
  if (!Number.isFinite(paid)) return false
  // Unknown click time: fall back to the payment time, which must itself be within the window.
  const ref = Number.isFinite(click) ? click : paid
  return Date.now() - ref < CLICK_WINDOW_DAYS * 86400000
}
// Retry delay grows: 10, 20, 40, 80 minutes.
export function nextRetryAt(attempts: number, now = Date.now()) {
  return new Date(now + 10 * 60000 * 2 ** Math.max(0, attempts - 1)).toISOString()
}
// GOOGLE_ADS_TARGETS = "customerId:actionId,customerId:actionId" (hyphens allowed and removed).
export function parseTargets(raw: string | undefined): GoogleTarget[] {
  return (raw ?? '').split(',').map(s => s.trim()).filter(Boolean).flatMap(pair => {
    const [c, a] = pair.split(':').map(x => (x ?? '').replace(/\D/g, ''))
    return c && a ? [{ customerId: c, actionId: a }] : []
  })
}
export function clickConversion(target: GoogleTarget, order: { order_ref: string; amount: number; paid_at: string }, click: ClickId) {
  return {
    [click.type]: click.value,
    conversionAction: `customers/${target.customerId}/conversionActions/${target.actionId}`,
    conversionDateTime: brasiliaDateTime(order.paid_at),
    conversionValue: Number(order.amount.toFixed(2)),
    currencyCode: 'BRL',
    orderId: order.order_ref,
    consent: { adUserData: 'GRANTED' },
  }
}
const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
// Google Ads offline import template (one row per click-identified paid order).
export function offlineCsv(rows: { tracking: unknown; paid_at: string | null; amount: number; order_ref: string; status: string }[]) {
  const head = 'Parameters:TimeZone=-0300\r\nGoogle Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency,Order ID\r\n'
  return head + rows.flatMap(r => {
    const click = pickClickId(r.tracking)
    if (r.status !== 'paid' || !r.paid_at || !click) return []
    return [[click.value, CONVERSION_NAME, brasiliaDateTime(r.paid_at).slice(0, 19), r.amount.toFixed(2), 'BRL', r.order_ref].map(esc).join(',')]
  }).map(l => l + '\r\n').join('')
}
