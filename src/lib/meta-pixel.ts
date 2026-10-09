export const META_PIXEL_ID = '2188923898708414'

export const CONTENT_ID = 'icedcar-personalizado'

type Fbq = (...args: unknown[]) => void

declare global {
  interface Window {
    fbq?: Fbq
  }
}

type PixelParams = Record<string, unknown>

export type PixelItem = { price: number; quantity: number }

export function productParams(items: PixelItem[], value: number): PixelParams {
  return {
    content_ids: [CONTENT_ID],
    content_type: 'product',
    contents: items.map((item) => ({ id: CONTENT_ID, quantity: item.quantity, item_price: item.price })),
    num_items: items.reduce((sum, item) => sum + item.quantity, 0),
    value: Number(value.toFixed(2)),
    currency: 'BRL',
  }
}

export function trackEvent(event: string, params?: PixelParams, eventId?: string) {
  if (typeof window === 'undefined' || !window.fbq) return
  window.fbq('track', event, params ?? {}, eventId ? { eventID: eventId } : undefined)
}

export function trackCustomEvent(event: string, params?: PixelParams) {
  if (typeof window === 'undefined' || !window.fbq) return
  window.fbq('trackCustom', event, params ?? {})
}

type MatchingData = { email?: string; phone?: string; name?: string; cep?: string; city?: string; state?: string }

/** Advanced Matching: o Pixel faz o hash SHA-256 dos dados antes de enviar. */
export function setUserData(data: MatchingData) {
  if (typeof window === 'undefined' || !window.fbq) return
  const [firstName, ...rest] = (data.name ?? '').trim().toLowerCase().split(/\s+/)
  const digits = (value?: string) => (value ?? '').replace(/\D/g, '')
  const phone = digits(data.phone)
  const userData = Object.fromEntries(
    Object.entries({
      em: data.email?.trim().toLowerCase(),
      ph: phone ? `55${phone}` : undefined,
      fn: firstName,
      ln: rest.join(' ') || undefined,
      zp: digits(data.cep) || undefined,
      ct: data.city?.trim().toLowerCase().replace(/\s+/g, ''),
      st: data.state?.trim().toLowerCase(),
      country: 'br',
    }).filter(([, value]) => value),
  )
  window.fbq('init', META_PIXEL_ID, userData)
}
