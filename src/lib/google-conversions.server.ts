import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { validAdPermission } from './google-ad-consent-shared'
import { pickClickId, clickIsFresh, clickConversion, parseTargets, nextRetryAt, MAX_ATTEMPTS, type GoogleTarget } from './google-conversions'

type Cfg = { dev: string; clientId: string; secret: string; refresh: string; login?: string; version: string; validateOnly: boolean; targets: GoogleTarget[] }
function config(): Cfg | null {
  const e = process.env
  const targets = parseTargets(e['GOOGLE_ADS_TARGETS'])
  if (!e['GOOGLE_ADS_DEVELOPER_TOKEN'] || !e['GOOGLE_ADS_CLIENT_ID'] || !e['GOOGLE_ADS_CLIENT_SECRET'] || !e['GOOGLE_ADS_REFRESH_TOKEN'] || !targets.length) return null
  return { dev: e['GOOGLE_ADS_DEVELOPER_TOKEN']!, clientId: e['GOOGLE_ADS_CLIENT_ID']!, secret: e['GOOGLE_ADS_CLIENT_SECRET']!, refresh: e['GOOGLE_ADS_REFRESH_TOKEN']!,
    login: e['GOOGLE_ADS_LOGIN_CUSTOMER_ID']?.replace(/\D/g, '') || undefined, version: e['GOOGLE_ADS_API_VERSION'] || 'v22', validateOnly: e['GOOGLE_ADS_VALIDATE_ONLY'] === 'true', targets }
}
async function accessToken(c: Cfg) {
  const res = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: c.clientId, client_secret: c.secret, refresh_token: c.refresh, grant_type: 'refresh_token' }) })
  if (!res.ok) throw new Error(`OAuth ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return (await res.json() as { access_token: string }).access_token
}
async function call(c: Cfg, token: string, customerId: string, method: string, body: object) {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}`, 'developer-token': c.dev, 'Content-Type': 'application/json' }
  if (c.login) headers['login-customer-id'] = c.login
  const res = await fetch(`https://googleads.googleapis.com/${c.version}/customers/${customerId}:${method}`, { method: 'POST', headers, body: JSON.stringify({ ...body, partialFailure: true, validateOnly: c.validateOnly }) })
  const text = await res.text()
  if (!res.ok) throw new Error(`Google ${res.status}: ${text.slice(0, 400)}`)
  const json = JSON.parse(text || '{}') as { partialFailureError?: { message?: string } }
  if (json.partialFailureError?.message) throw new Error(json.partialFailureError.message.slice(0, 400))
}

type Row = { id: string; order_ref: string; amount: number; paid_at: string | null; status: string; kind: string; tracking: unknown; click_captured_at: string | null; ad_conversion_permission: unknown; google_conversion_status: string; google_conversion_attempts: number; google_conversion_results: unknown }
const COLS = 'id,order_ref,amount,paid_at,status,kind,tracking,click_captured_at,ad_conversion_permission,google_conversion_status,google_conversion_attempts,google_conversion_results'

// Sends one paid order to every configured account. Idempotent: already-sent accounts are skipped,
// and Google also deduplicates by orderId.
export async function sendGoogleConversion(orderId: string, force = false): Promise<string> {
  const { data: o } = await supabaseAdmin.from('store_orders').select(COLS).eq('id', orderId).maybeSingle() as { data: Row | null }
  if (!o || o.status !== 'paid' || o.kind !== 'produto' || !o.paid_at) return 'skipped'
  if (o.google_conversion_status === 'sent' || (!force && o.google_conversion_status === 'legacy')) return o.google_conversion_status
  const set = (patch: Record<string, unknown>) => supabaseAdmin.from('store_orders').update(patch as never).eq('id', o.id)
  const click = pickClickId(o.tracking)
  // Customers who declined ad measurement are never sent (matches the cookie notice).
  if (!click || !validAdPermission(o.ad_conversion_permission)) { await set({ google_conversion_status: 'no_click_id', google_conversion_error: click ? 'Sem permissão de anúncios' : null }); return 'no_click_id' }
  if (!clickIsFresh(o.click_captured_at, o.paid_at)) { await set({ google_conversion_status: 'no_click_id', google_conversion_error: 'Clique com mais de 90 dias' }); return 'no_click_id' }
  const c = config()
  if (!c) { await set({ google_conversion_error: 'Credenciais do Google Ads não configuradas' }); return 'pending' }
  const results = { ...(o.google_conversion_results as Record<string, string> ?? {}) }
  const errors: string[] = []
  try {
    const token = await accessToken(c)
    for (const t of c.targets) {
      if (results[t.customerId] === 'sent') continue
      try { await call(c, token, t.customerId, 'uploadClickConversions', { conversions: [clickConversion(t, { ...o, amount: Number(o.amount), paid_at: o.paid_at }, click)] }); results[t.customerId] = c.validateOnly ? 'validated' : 'sent' }
      catch (e) { results[t.customerId] = 'failed'; errors.push(`${t.customerId}: ${(e as Error).message}`) }
    }
  } catch (e) { errors.push((e as Error).message) }
  const attempts = o.google_conversion_attempts + 1
  if (c.validateOnly && !errors.length) { await set({ google_conversion_results: results, google_conversion_error: 'Modo teste: validado sem registrar', google_conversion_attempts: attempts }); return 'validated' }
  if (!errors.length) { await set({ google_conversion_status: 'sent', google_conversion_sent_at: new Date().toISOString(), google_conversion_error: null, google_conversion_results: results, google_conversion_attempts: attempts }); return 'sent' }
  console.error('[google-conversions] upload failed', o.order_ref, attempts)
  await set({ google_conversion_status: 'failed', google_conversion_error: errors.join(' | ').slice(0, 1000), google_conversion_results: results, google_conversion_attempts: attempts, google_conversion_next_at: attempts < MAX_ATTEMPTS ? nextRetryAt(attempts) : null })
  return 'failed'
}

async function retract(o: Row) {
  const c = config(); if (!c) return
  const token = await accessToken(c)
  for (const t of c.targets) await call(c, token, t.customerId, 'uploadConversionAdjustments', { conversionAdjustments: [{ conversionAction: `customers/${t.customerId}/conversionActions/${t.actionId}`, adjustmentType: 'RETRACTION', orderId: o.order_ref, adjustmentDateTime: new Date(Date.now() - 3 * 3600000).toISOString().replace('T', ' ').slice(0, 19) + '-03:00' }] })
  await supabaseAdmin.from('store_orders').update({ google_conversion_status: 'retracted' } as never).eq('id', o.id)
}

// Cron sweep: retries pending/failed paid orders (max 5 attempts, growing delay) and retracts refunded ones.
export async function processGoogleConversions() {
  const since = new Date(Date.now() - 90 * 86400000).toISOString()
  const now = new Date().toISOString()
  const { data } = await supabaseAdmin.from('store_orders').select('id,google_conversion_next_at').eq('status', 'paid').eq('kind', 'produto').in('google_conversion_status', ['pending', 'failed']).lt('google_conversion_attempts', MAX_ATTEMPTS).gte('paid_at', since).limit(50)
  let processed = 0
  for (const r of data ?? []) { if (r.google_conversion_next_at && r.google_conversion_next_at > now) continue; await sendGoogleConversion(r.id); processed++ }
  const { data: refunded } = await supabaseAdmin.from('store_orders').select(COLS).eq('status', 'cancelled').eq('google_conversion_status', 'sent').limit(20) as { data: Row[] | null }
  for (const o of refunded ?? []) { try { await retract(o) } catch { console.error('[google-conversions] retraction failed', o.order_ref) } }
  return { processed, retracted: refunded?.length ?? 0 }
}
