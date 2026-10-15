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
  { id: 'gratis', name: 'Frete Grátis', carrier: 'Jadlog', price: 0, businessDays: 7 },
  { id: 'expresso', name: 'Expresso', carrier: 'Sedex', price: 28.19, businessDays: 3, highlight: 'Mais rápido' },
]

export const DEFAULT_SHIPPING_ID: ShippingOptionId = 'expresso'

export function getShippingOption(id: ShippingOptionId) {
  return SHIPPING_OPTIONS.find((o) => o.id === id) ?? SHIPPING_OPTIONS[0]
}

export function formatEta(option: ShippingOption, extraDays = 0) {
  return `Receba em até ${option.businessDays + extraDays} dias úteis`
}

export function formatCep(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}
