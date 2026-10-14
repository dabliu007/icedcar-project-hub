// Captures UTMs / ad click IDs on every page and keeps them for 30 days,
// so the visitor's origin survives navigation, reloads and coming back later.
const KEY = 'icedcar-utm'
const TTL = 30 * 24 * 60 * 60 * 1000

export const UTM_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
  'src', 'sck', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid',
] as const

export type Tracking = Partial<Record<(typeof UTM_KEYS)[number] | 'landing_page' | 'referrer' | 'origem', string>>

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
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Date.now() - parsed.at > TTL) return null
    return parsed
  } catch {
    return null
  }
}

export function captureUtms() {
  if (typeof window === 'undefined') return
  try {
    const params = new URLSearchParams(window.location.search)
    const fresh: Tracking = {}
    for (const k of UTM_KEYS) {
      const v = params.get(k)
      if (v) fresh[k] = v.slice(0, 300)
    }
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : ''
    const saved = read()
    // New campaign params replace old ones (last click wins); otherwise keep what we have.
    if (Object.keys(fresh).length > 0) {
      const data: Tracking = { ...fresh, landing_page: window.location.pathname, referrer: ref.slice(0, 300) }
      data.origem = detectOrigin(data)
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }))
    } else if (!saved && ref) {
      const data: Tracking = { landing_page: window.location.pathname, referrer: ref.slice(0, 300) }
      data.origem = detectOrigin(data)
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }))
    }
  } catch {
    /* storage blocked: getTracking falls back to the current URL */
  }
}

export function getTracking(): Tracking {
  if (typeof window === 'undefined') return {}
  captureUtms()
  const saved = read()?.data
  if (saved) return saved
  const data: Tracking = {}
  const params = new URLSearchParams(window.location.search)
  for (const k of UTM_KEYS) {
    const v = params.get(k)
    if (v) data[k] = v
  }
  data.origem = detectOrigin(data)
  return data
}
