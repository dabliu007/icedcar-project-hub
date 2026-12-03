import { AD_NOTICE_VERSION, regionNeedsAdChoice, type AdPermission } from './google-ad-consent-shared'

let state: AdPermission | null = null
let initialization: Promise<AdPermission | null> | null = null
let regionLookup: Promise<string> | null = null
const changed = () => window.dispatchEvent(new Event('icecar-ad-consent-change'))
export function adOptOut() { return typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true }
export function googleAdsAllowed() { return !adOptOut() && state?.allowed === true && state.notice_version === AD_NOTICE_VERSION }
export function currentAdConsent() { return state }
export function openAdSettings() { window.dispatchEvent(new Event('icecar-ad-settings')) }
async function readTraceCountry() {
  try {
    const response = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(2000), cache: 'no-store' })
    if (!response.ok) return 'XX'
    const fields = Object.fromEntries((await response.text()).split('\n').map(line => line.split('=')))
    return fields.h === location.host && /^[A-Z]{2}$/.test(fields.loc ?? '') ? fields.loc : 'XX'
  } catch { return 'XX' }
}
export function traceAdCountry() { regionLookup ??= readTraceCountry(); return regionLookup }
export async function chooseAdConsent(choice: 'accept' | 'reject' | 'default') {
  // Stop browser reporting before a withdrawal's network request completes.
  const previouslyAllowed = googleAdsAllowed()
  if (choice === 'reject' || adOptOut()) { state = state ? { ...state, allowed: false } : null; changed() }
  const response = await fetch('/api/public/ad-consent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ choice, optOut: adOptOut(), regionBlocked: regionNeedsAdChoice(await traceAdCountry()) }) })
  if (!response.ok) throw new Error('Não foi possível salvar. Tente novamente.')
  state = await response.json() as AdPermission
  changed()
  try { localStorage.setItem('icecar-ad-choice-change', String(Date.now())) } catch { /* current tab remains protected */ }
  if (previouslyAllowed && !googleAdsAllowed()) location.reload()
  return state
}
export function initializeAdConsent() {
  initialization ??= (async () => {
    try {
      const country = await traceAdCountry()
      const response = await fetch('/api/public/ad-consent', { cache: 'no-store' })
      if (!response.ok) return null
      const saved = await response.json() as AdPermission
      if (adOptOut()) return await chooseAdConsent('reject')
      // A new notice never invalidates an earlier refusal.
      if (saved.explicit && !saved.allowed) return await chooseAdConsent('reject')
      if (saved.explicit && saved.notice_version === AD_NOTICE_VERSION) { state = { ...saved, country }; changed(); return state }
      // Unknown trace means deny even when a server-side country was available.
      if (regionNeedsAdChoice(country)) {
        // Persist the regional block so delayed exports cannot rely on an older default.
        await chooseAdConsent('default')
        state = { ...saved, country, allowed: false, explicit: false }; changed(); return state
      }
      const result = await chooseAdConsent('default')
      state = { ...result, country }; changed(); return state
    } catch { state = null; changed(); return null }
  })()
  return initialization
}
export async function refreshAdConsent() {
  const wasAllowed = googleAdsAllowed()
  initialization = null
  state = null
  changed()
  const result = await initializeAdConsent()
  if (wasAllowed && !googleAdsAllowed()) location.reload()
  return result
}