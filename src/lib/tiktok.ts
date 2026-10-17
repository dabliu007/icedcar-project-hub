import { mappedTikTokEvent, regionPermitsTikTok, TIKTOK_PIXEL_ID } from './tiktok-shared'

type Queue = unknown[][] & Record<string, any>
declare global { interface Window { ttq?: Queue; TiktokAnalyticsObject?: string } }
let region: Promise<boolean> | undefined
export function tikTokRefused() { return document.cookie.split('; ').some(c => c === 'icedcar_tiktok_optout=1') || navigator.globalPrivacyControl === true }
export async function tikTokAllowed() {
  if (typeof window === 'undefined' || tikTokRefused()) return false
  region ??= fetch('/api/tiktok-events', {signal: AbortSignal.timeout(2000)}).then(r => r.ok ? r.json() : null).then(data => regionPermitsTikTok(data?.country ?? '')).catch(() => false)
  return await region && !tikTokRefused()
}
function initialize() {
  if (window.ttq) return
  const q = [] as unknown as Queue
  window.ttq = q
  window.TiktokAnalyticsObject = 'ttq'
  const methods = ['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent']
  q.methods = methods
  q.setAndDefer = (target: Queue, method: string) => { target[method] = (...args: unknown[]) => target.push([method, ...args]) }
  methods.forEach(m => q.setAndDefer(q, m))
  q._i = { [TIKTOK_PIXEL_ID]: [] }; q._t = {[TIKTOK_PIXEL_ID]: Date.now()}; q._o = {[TIKTOK_PIXEL_ID]: { autoConfig: false }}
  q._i[TIKTOK_PIXEL_ID]._u = 'https://analytics.tiktok.com/i18n/pixel/events.js'
  q.instance = (id: string) => { const instance = q._i[id] ?? []; methods.forEach(m => q.setAndDefer(instance, m)); return instance }
  const script = document.createElement('script')
  script.async = true
  script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${TIKTOK_PIXEL_ID}&lib=ttq`
  document.head.appendChild(script)
}
export function trackTikTok(event: string, params: Record<string, unknown> = {}, eventId = crypto.randomUUID(), transactionId?: string) {
  void tikTokAllowed().then(allowed => {
    if (!allowed) return
    // Never expose checkout names, emails or query parameters to ad tags.
    const url = `${location.origin}${location.pathname}`
    const original = location.href
    if (location.search) history.replaceState(history.state, '', url)
    initialize()
    const properties = {
      ...(typeof params.value === 'number' ? {value: params.value, currency: 'BRL'} : {}),
      ...(Array.isArray(params.contents) ? {contents: params.contents.map((item: any) => ({content_id: String(item.id ?? 'icedcar-personalizado'), content_type: 'product', price: item.item_price, quantity: item.quantity}))} : {}),
    }
    if (event === 'PageView') window.ttq?.page({}, {event_id: eventId})
    else window.ttq?.track(event, properties, {event_id: eventId})
    if (location.href !== original) history.replaceState(history.state, '', original)
    void fetch('/api/tiktok-events', {method:'POST', headers:{'Content-Type':'application/json'}, keepalive:true, body:JSON.stringify({event,event_id:eventId,url,properties,transactionId})})
      .then(async response => { const result = await response.json(); if (!response.ok || result.ok === false) console.warn('TikTok event not received', response.status, result.code ?? result.error) }).catch(() => {})
  })
}
export function trackMappedTikTok(event: string, params: Record<string, unknown>, eventId: string) {
  const mapped = mappedTikTokEvent(event)
  if (mapped) trackTikTok(mapped, params, eventId)
}
