import { getTracking, UTM_KEYS, type Tracking } from './utm'

export const CHECKOUT_URL = 'https://pagamento.icecar.com.br/pay/58d94541-9ae3-45d6-9926-51f7737918a5'

export function getCheckoutUrl(tracking: Tracking): string {
  const url = new URL(CHECKOUT_URL)
  for (const key of UTM_KEYS) {
    const value = tracking[key]
    if (value) url.searchParams.set(key, value)
  }
  return url.toString()
}

export function openCheckout() {
  window.location.assign(getCheckoutUrl(getTracking()))
}