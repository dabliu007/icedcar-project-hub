export const LIVE_WINDOW_MS = 45_000
export const HEARTBEAT_MS = 15_000
export const ABANDONED_WINDOW_MS = 60_000
export function isLive(lastSeen: string, now = Date.now(), visible = true) {
  const elapsed = now - Date.parse(lastSeen)
  return visible && elapsed >= 0 && elapsed < LIVE_WINDOW_MS
}
export function isAbandoned(session: { id: string; cart: unknown; last_seen: string; customer_name?: string | null; phone?: string | null; email?: string | null }, paidSessions: Set<string>, now = Date.now()) {
  return isRecoverable(session) && Array.isArray(session.cart) && session.cart.length > 0 && !paidSessions.has(session.id) && now - Date.parse(session.last_seen) >= ABANDONED_WINDOW_MS
}
export function paymentState(status: string, paid: boolean) {
  if (paid) return 'paid'
  return /cancel|refus|fail|expir|refund|chargeback/i.test(status) ? 'cancelled' : 'pending'
}
export const SHIPPING_STATUSES = ['aguardando', 'producao', 'enviado', 'em_transito', 'entregue'] as const
export const SHIPPING_LABELS: Record<string, string> = { aguardando: 'Aguardando envio', producao: 'Em produção', enviado: 'Enviado', em_transito: 'Em trânsito', entregue: 'Entregue' }
export const RECEIPT_STATUSES = ['novo', 'conferido', 'recusado'] as const
/** A cart is only recoverable when we have name, phone and e-mail. */
export function isRecoverable(s: { customer_name?: string | null; phone?: string | null; email?: string | null }) {
  return Boolean(s.customer_name?.trim() && s.phone?.replace(/\D/g, '').length && s.email?.includes('@'))
}
/** A saved carrier code means the order was posted: earlier stages move to "enviado"; later ones stay. */
export function shippingStatusWithCode(code: string, status: string) {
  return code.trim() && (status === 'aguardando' || status === 'producao') ? 'enviado' : status
}
