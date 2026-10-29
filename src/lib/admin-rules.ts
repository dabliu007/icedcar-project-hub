export const LIVE_WINDOW_MS = 45_000
export const HEARTBEAT_MS = 15_000
export const ABANDONED_WINDOW_MS = 30 * 60_000
export function isLive(lastSeen: string, now = Date.now(), visible = true) {
  const elapsed = now - Date.parse(lastSeen)
  return visible && elapsed >= 0 && elapsed < LIVE_WINDOW_MS
}
export function isAbandoned(session: { id: string; cart: unknown; last_seen: string }, paidSessions: Set<string>, now = Date.now()) {
  return Array.isArray(session.cart) && session.cart.length > 0 && !paidSessions.has(session.id) && now - Date.parse(session.last_seen) >= ABANDONED_WINDOW_MS
}
export function paymentState(status: string, paid: boolean) {
  if (paid) return 'paid'
  return /cancel|refus|fail|expir|refund|chargeback/i.test(status) ? 'cancelled' : 'pending'
}