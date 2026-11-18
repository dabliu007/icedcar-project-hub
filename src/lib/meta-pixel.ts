import { trackMappedTikTok } from './tiktok'
import { googleAdsAllowed, initializeAdConsent } from './google-ad-consent'

export const META_PIXEL_ID = '2188923898708414'
/** Segundo pixel, com API de Conversões (CAPI) via /api/meta-capi. */
export const META_CAPI_PIXEL_ID = '1056002727497708'
export const META_ADDITIONAL_PIXEL_ID = '4833457390311467'
let additionalPixelInitialized = false

export async function initializeAdditionalMetaPixel() {
  await initializeAdConsent()
  if (!googleAdsAllowed() || !(await capiRegionAllowed()) || !googleAdsAllowed() || !window.fbq) return false
  if (!additionalPixelInitialized) {
    window.fbq('init', META_ADDITIONAL_PIXEL_ID, {}, { agent: 'lovable' })
    additionalPixelInitialized = true
  }
  return true
}

function sendAdditionalPixel(event: string, params: PixelParams, eventId: string, custom = false) {
  void initializeAdditionalMetaPixel().then(allowed => {
    if (!allowed || !googleAdsAllowed()) return
    window.fbq?.(custom ? 'trackSingleCustom' : 'trackSingle', META_ADDITIONAL_PIXEL_ID, event, params, { eventID: eventId })
  })
}

export const CONTENT_ID = 'icedcar-personalizado'

type Fbq = (...args: unknown[]) => void

declare global {
  interface Window {
    fbq?: Fbq
  }
}

type PixelParams = Record<string, unknown>

export type PixelItem = { price: number; quantity: number }

// Regiões que exigem consentimento prévio para anúncios: o pixel CAPI não roda nelas.
const CONSENT_REGIONS = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'])
let capiAllowed: Promise<boolean> | null = null
export function capiRegionAllowed(): Promise<boolean> {
  if (capiAllowed) return capiAllowed
  capiAllowed = (async () => {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 2000)
      const res = await fetch('/cdn-cgi/trace', { signal: ctrl.signal })
      clearTimeout(timer)
      if (!res.ok) return false
      const loc = (await res.text()).match(/^loc=(\w+)$/m)?.[1] ?? 'XX'
      return loc !== 'XX' && loc !== 'T1' && !CONSENT_REGIONS.has(loc)
    } catch {
      return false
    }
  })()
  return capiAllowed
}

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

const newEventId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`

const readCookie = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1]

function sendCapi(event: string, params: PixelParams, eventId: string) {
  void capiRegionAllowed().then((ok) => {
    if (!ok || !googleAdsAllowed()) return
    void fetch('/api/meta-capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        event_name: event,
        event_id: eventId,
        event_source_url: window.location.href,
        custom_data: params,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
      }),
    }).catch(() => {})
  })
}

export function trackEvent(event: string, params?: PixelParams, eventId?: string) {
  if (typeof window === 'undefined') return
  const id = eventId ?? newEventId()
  trackMappedTikTok(event, params ?? {}, id)
  window.fbq?.('trackSingle', META_PIXEL_ID, event, params ?? {}, { eventID: id })
  window.fbq?.('trackSingle', META_CAPI_PIXEL_ID, event, params ?? {}, { eventID: id })
  sendAdditionalPixel(event, params ?? {}, id)
  sendCapi(event, params ?? {}, id)
}

export function trackCustomEvent(event: string, params?: PixelParams) {
  if (typeof window === 'undefined') return
  const id = newEventId()
  window.fbq?.('trackSingleCustom', META_PIXEL_ID, event, params ?? {}, { eventID: id })
  window.fbq?.('trackSingleCustom', META_CAPI_PIXEL_ID, event, params ?? {}, { eventID: id })
  sendAdditionalPixel(event, params ?? {}, id, true)
  sendCapi(event, params ?? {}, id)
}

type MatchingData = { email?: string; phone?: string; name?: string; cep?: string; city?: string; state?: string }

/** Advanced Matching (pixel original): o Pixel faz o hash SHA-256 dos dados antes de enviar. */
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
