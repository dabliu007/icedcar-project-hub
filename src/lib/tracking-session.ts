import { isValidCpf } from '@/lib/checkout'
import type { OrderLookupResult } from '@/lib/order-lookup'

// Kept in memory only so the CPF never appears in the URL or browser storage.
let current: (OrderLookupResult & { cpf: string; trackingCode?: string }) | null = null

export function setTrackingSession(value: OrderLookupResult & { cpf: string; trackingCode?: string }) {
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

// Buyer data for the post-purchase NF upsell; memory only, like the tracking session.
let upsell: { name: string; cpf: string } | null = null
export function setUpsellSession(value: { name: string; cpf: string }) { upsell = value }
export function getUpsellSession() { return upsell }
