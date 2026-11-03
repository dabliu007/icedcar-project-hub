import { isValidCpf } from '@/lib/checkout'
import type { OrderLookupResult } from '@/lib/order-lookup'

// Kept in memory only so the CPF never appears in the URL or browser storage.
let current: (OrderLookupResult & { cpf: string }) | null = null

export function setTrackingSession(value: OrderLookupResult & { cpf: string }) {
  current = value
}

export function getTrackingSession() {
  return current
}

export function normalizeTrackingName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

// Returns the message shown to the customer, or undefined when the form is ready.
export function validateTrackingForm(name: string, cpf: string): string | undefined {
  if (normalizeTrackingName(name).split(' ').length < 2) return 'Informe seu nome completo'
  if (!isValidCpf(cpf)) return 'Informe um CPF válido para consultar seu pedido'
  return undefined
}
