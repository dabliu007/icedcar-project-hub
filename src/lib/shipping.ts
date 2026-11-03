export type ShippingOptionId = 'gratis' | 'expresso'

export type ShippingOption = {
  id: ShippingOptionId
  name: string
  carrier: string
  price: number
  businessDays: number
  highlight?: string
}

export const CUSTOM_MODEL_EXTRA_DAYS = 7

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'gratis', name: 'Frete Grátis', carrier: 'Jadlog', price: 0, businessDays: 4 },
  { id: 'expresso', name: 'Expresso', carrier: 'Sedex', price: 28.19, businessDays: 1, highlight: 'Mais rápido' },
]

export const DEFAULT_SHIPPING_ID: ShippingOptionId = 'expresso'

export function getShippingOption(id: ShippingOptionId) {
  return SHIPPING_OPTIONS.find((o) => o.id === id) ?? SHIPPING_OPTIONS[0]
}

/** Data de entrega: hoje + dias do frete (corridos) + dias extras de produção. */
export function deliveryDate(option: ShippingOption, extraDays = 0, today = new Date()) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  d.setDate(d.getDate() + option.businessDays + extraDays)
  return d
}

export function formatEta(option: ShippingOption, extraDays = 0, today = new Date()) {
  const label = deliveryDate(option, extraDays, today).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })
  return `Receba até ${label}`
}

export function formatCep(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}
