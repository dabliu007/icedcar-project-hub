import { AD_NOTICE, AD_NOTICE_VERSION, regionNeedsAdChoice } from './google-ad-consent-shared'

const COOKIE = 'icecar_ad_permission'
export function adToken(request: Request) {
  const token = request.headers.get('cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null
}
export async function hashAdToken(token: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))).map(n => n.toString(16).padStart(2, '0')).join('')
}
export function serverAdCountry(request: Request) {
  const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? request.headers.get('cf-ipcountry') ?? 'XX'
  return /^[A-Z]{2}$/.test(country) ? country : 'XX'
}
export async function readAdConsent(request: Request) {
  const token = adToken(request)
  if (!token) return null
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.from('store_ad_consent').select('id,allowed,explicit_choice,country,notice_version').eq('token_hash', await hashAdToken(token)).maybeSingle()
  if (error) throw new Error('Consent lookup unavailable')
  return data
}
export async function saveAdConsent(request: Request, choice: 'accept' | 'reject' | 'default', optOut: boolean, regionBlocked = true) {
  const country = serverAdCountry(request)
  const existing = await readAdConsent(request)
  optOut ||= request.headers.get('sec-gpc') === '1'
  const explicit = choice !== 'default' || optOut || existing?.explicit_choice === true
  // A regional default never replaces a refusal or an explicit choice.
  const allowed = optOut || choice === 'reject' ? false : choice === 'accept' ? true : existing?.explicit_choice ? existing.allowed : !regionBlocked && !regionNeedsAdChoice(country)
  const token = adToken(request) ?? Array.from(crypto.getRandomValues(new Uint8Array(32))).map(n => n.toString(16).padStart(2, '0')).join('')
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data, error } = await supabaseAdmin.rpc('record_store_ad_choice', { p_hash: await hashAdToken(token), p_country: country, p_allowed: allowed, p_explicit: explicit, p_version: AD_NOTICE_VERSION, p_notice: AD_NOTICE })
  if (error || !data) throw new Error('Consent save unavailable')
  const row = Array.isArray(data) ? data[0] : data
  if (!row) throw new Error('Consent save unavailable')
  return { state: { allowed: row.allowed, explicit: row.explicit_choice, country: row.country, notice_version: row.notice_version }, cookie: `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}` }
}