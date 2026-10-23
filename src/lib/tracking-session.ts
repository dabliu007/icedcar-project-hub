import type { OrderLookupResult } from '@/lib/order-lookup'

// Kept in memory only so the CPF never appears in the URL or browser storage.
let current: (OrderLookupResult & { cpf: string }) | null = null

export function setTrackingSession(value: OrderLookupResult & { cpf: string }) {
  current = value
}

export function getTrackingSession() {
  return current
}
