import { getTracking, UTM_KEYS, type Tracking } from './utm'

export const CHECKOUT_URL = 'https://pagamento.icecar.com.br/pay/d4d8e957-938e-4808-bbf7-3acedda4c587'

export function getCheckoutUrl(tracking: Tracking): string {
  const url = new URL(CHECKOUT_URL)
  for (const key of UTM_KEYS) {
    const value = tracking[key]
    if (value) url.searchParams.set(key, value)
  }
  return url.toString()
}

/** Checkout externo (mesma aba), com UTMs e click IDs preservados na URL. */
export function openCheckout() {
  window.location.assign(getCheckoutUrl(getTracking()))
}

export const CHECKOUT_NAVIGATE_EVENT = 'icedcar:checkout-navigate'

/** Leva direto ao checkout (navegação interna, sem recarregar o site). */
export function requestCheckout() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(CHECKOUT_NAVIGATE_EVENT))
}
export type CheckoutStep = 'informacoes' | 'envio' | 'pagamento'

export const CHECKOUT_STEPS: { id: CheckoutStep; label: string }[] = [
  { id: 'informacoes', label: 'Informações' },
  { id: 'envio', label: 'Envio' },
  { id: 'pagamento', label: 'Pagamento' },
]

export type CustomerInfo = {
  email: string
  name: string
  phone: string
  cpf: string
  cep: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  state: string
}

export type CustomerErrors = Partial<Record<keyof CustomerInfo, string>>

export const EMPTY_CUSTOMER: CustomerInfo = {
  email: '',
  name: '',
  phone: '',
  cpf: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
}

export type PaymentMethod = 'pix' | 'card'

const onlyDigits = (value: string) => value.replace(/\D/g, '')

/**
 * O campo de telefone já mostra o +55 fixo, então o cliente digita só DDD e número.
 * Quem mesmo assim digita o 55 (ou cola "+55 11 9...") não pode duplicar o país:
 * um número nacional tem no máximo 11 dígitos, então o 55 da frente é descartado.
 * O DDD 55 (Santa Maria/RS) continua intacto: com ele o número fica em 10 ou 11 dígitos.
 */
export function nationalPhoneDigits(value: string) {
  let d = onlyDigits(value)
  while (d.length > 11 && d.startsWith('55')) d = d.slice(2)
  return d.slice(0, 11)
}

export function maskPhone(value: string) {
  const d = nationalPhoneDigits(value)
  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function maskCpf(value: string) {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function maskCardNumber(value: string) {
  return onlyDigits(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function maskExpiry(value: string) {
  const d = onlyDigits(value).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export function isValidCpf(value: string) {
  const d = onlyDigits(value)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const checkDigit = (length: number) => {
    let sum = 0
    for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i)
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return checkDigit(9) === Number(d[9]) && checkDigit(10) === Number(d[10])
}

export function validateCustomer(info: CustomerInfo): CustomerErrors {
  const errors: CustomerErrors = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) errors.email = 'Informe um e-mail válido'
  if (info.name.trim().split(/\s+/).length < 2) errors.name = 'Informe nome e sobrenome'
  if (onlyDigits(info.phone).length < 10) errors.phone = 'Informe um celular válido'
  if (!isValidCpf(info.cpf)) errors.cpf = 'Informe um CPF válido'
  if (onlyDigits(info.cep).length !== 8) errors.cep = 'Informe um CEP válido'
  if (!info.street.trim()) errors.street = 'Informe o endereço'
  if (!info.number.trim()) errors.number = 'Informe o número'
  if (!info.district.trim()) errors.district = 'Informe o bairro'
  if (!info.city.trim()) errors.city = 'Informe a cidade'
  if (!/^[A-Za-z]{2}$/.test(info.state.trim())) errors.state = 'UF'
  return errors
}

export function validateIdentification(info: CustomerInfo): CustomerErrors {
  const all = validateCustomer(info)
  const errors: CustomerErrors = {}
  for (const key of ['email', 'name', 'phone'] as const) {
    if (all[key]) errors[key] = all[key]
  }
  return errors
}

export function validatePayment(info: CustomerInfo): CustomerErrors {
  const all = validateCustomer(info)
  const errors: CustomerErrors = {}
  if (all.cpf) errors.cpf = all.cpf
  return errors
}

export function validateDelivery(info: CustomerInfo): CustomerErrors {
  const all = validateCustomer(info)
  const errors: CustomerErrors = {}
  for (const key of ['cep', 'street', 'number', 'district', 'city', 'state'] as const) {
    if (all[key]) errors[key] = all[key]
  }
  return errors
}

export function formatAddress(info: CustomerInfo) {
  const line = [info.street, info.number, info.complement].filter((p) => p.trim()).join(', ')
  return `${line} – ${info.district}, ${info.city}/${info.state.toUpperCase()} · ${info.cep}`
}
