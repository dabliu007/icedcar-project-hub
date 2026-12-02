import { shippingLabel } from './order-tracking'

export type TrackingEvent = { label: string; at: number | null }

/** Only recorded milestones; elapsed time never changes an order's status. */
export function buildRecordedTimeline(purchaseAt: number | null, status: string, updatedAt: number | null): TrackingEvent[] {
  const events: TrackingEvent[] = []
  if (purchaseAt !== null && Number.isFinite(purchaseAt)) events.push({ label: 'Pagamento confirmado', at: purchaseAt })
  events.push({ label: shippingLabel(status), at: updatedAt !== null && Number.isFinite(updatedAt) ? updatedAt : null })
  return events.reverse()
}