// Captures UTMs / ad click IDs on every page and keeps them for 30 days,
// so the visitor's origin survives navigation, reloads and coming back later.
import { googleAdsAllowed } from './google-ad-consent'
import { priceOriginForVisit } from './pricing'
const KEY = 'icedcar-utm'
const TTL = 30 * 24 * 60 * 60 * 1000
let memory: { at: number; data: Tracking } | null = null
let capturedUrl = ''
const googleKeys = ['gclid', 'gbraid', 'wbraid'] as const
function permittedTracking(data: Tracking): Tracking {
  if (googleAdsAllowed()) return data
  const copy = { ...data }
  for (const key of googleKeys) delete copy[key]
  return copy
}
export function updateTrackingPermission() {
  const saved = read()
  if (saved) {
    memory = { ...saved, data: permittedTracking(saved.data) }
    try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch { /* in-memory fallback */ }
  }
  capturedUrl = ''
  captureUtms()
}

export const UTM_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
  'src', 'sck', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid',
] as const

export type Tracking = Partial<Record<(typeof UTM_KEYS)[number] | 'landing_page' | 'referrer' | 'origem' | 'price_origin', string>>

function detectOrigin(t: Tracking): string {
  const s = `${t.utm_source ?? ''} ${t.utm_medium ?? ''} ${t.referrer ?? ''}`.toLowerCase()
  if (t.ttclid || /tiktok/.test(s)) return 'tiktok'
  if (/youtube|youtu\.be|\byt\b/.test(s)) return 'youtube'
  if (t.fbclid || /facebook|\bfb\b|instagram|\big\b|meta/.test(s)) return 'facebook'
  if (t.gclid || t.gbraid || t.wbraid || /google/.test(s)) return 'google'
  if (t.utm_source) return t.utm_source.toLowerCase()
  if (t.referrer) return 'outro_site'
  return 'direto'
}

function read(): { at: number; data: Tracking } | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (typeof parsed.at === 'number' && parsed.data && typeof parsed.data === 'object' && Date.now() - parsed.at <= TTL && (!memory || parsed.at > memory.at)) {
        memory = { ...parsed, data: permittedTracking(parsed.data) }
      }
    }
  } catch {
    // Keep attribution during this visit even when browser storage is blocked.
  }
  return memory && Date.now() - memory.at <= TTL ? memory : null
}

export function captureUtms() {
  if (typeof window === 'undefined') return
  if (capturedUrl === window.location.href) return
  capturedUrl = window.location.href
  try {
    const params = new URLSearchParams(window.location.search)
    const fresh: Tracking = {}
    const priceSignals: Tracking = {}
    for (const k of UTM_KEYS) {
      const v = params.get(k)
      if (v) priceSignals[k] = v.slice(0, 300)
      if (v && (!googleKeys.includes(k as typeof googleKeys[number]) || googleAdsAllowed())) fresh[k] = v.slice(0, 300)
    }
    const ref = document.referrer && new URL(document.referrer).origin !== window.location.origin ? document.referrer : ''
    const saved = read()
    // Explicit campaigns replace older campaigns; click IDs alone must not erase UTMs.
    if (Object.keys(priceSignals).length > 0) {
      const hasCampaign = Object.keys(fresh).some((key) => key.startsWith('utm_'))
      const data: Tracking = { ...(!hasCampaign ? saved?.data : {}), ...fresh, landing_page: window.location.pathname, referrer: ref.slice(0, 300) }
      data.origem = detectOrigin(data)
      data.price_origin = priceOriginForVisit(priceSignals)
      memory = { at: Date.now(), data }
      localStorage.setItem(KEY, JSON.stringify(memory))
    } else if (!saved) {
      const data: Tracking = { landing_page: window.location.pathname, referrer: ref.slice(0, 300) }
      data.origem = detectOrigin(data)
      memory = { at: Date.now(), data }
      localStorage.setItem(KEY, JSON.stringify(memory))
    }
  } catch {
    /* Attribution remains in memory when storage is blocked. */
  }
}

export function getTracking(): Tracking {
  if (typeof window === 'undefined') return {}
  captureUtms()
  const saved = read()?.data
  if (saved) return permittedTracking(saved)
  const data: Tracking = {}
  const params = new URLSearchParams(window.location.search)
  for (const k of UTM_KEYS) {
    const v = params.get(k)
    if (v && (!googleKeys.includes(k as typeof googleKeys[number]) || googleAdsAllowed())) data[k] = v
  }
  data.origem = detectOrigin(data)
  return data
}
