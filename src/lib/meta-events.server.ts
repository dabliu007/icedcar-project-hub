import { createServerOnlyFn } from '@tanstack/react-start'
import { ICEDCAR_META_PIXEL_ID, confirmedMetaPurchase } from './meta-events'
import { validAdPermission } from './google-ad-consent-shared'

type MetaContext = { client_user_agent: string; client_ip_address: string; fbp?: string; fbc?: string }

export function captureMetaContext(request: Request): MetaContext | null {
  const ua = request.headers.get('user-agent')?.slice(0, 500)
  const ip = request.headers.get('cf-connecting-ip')
  if (!ua || !ip || request.headers.get('sec-gpc') === '1') return null
  const cookie = (name: string) => request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(`${name}=`))?.slice(name.length + 1)
  const fbp = cookie('_fbp')
  const fbc = cookie('_fbc')
  return { client_user_agent: ua, client_ip_address: ip, ...(fbp && /^fb\.\d\.\d+\.[\w.-]+$/.test(fbp) ? { fbp: fbp.slice(0, 200) } : {}), ...(fbc && /^fb\.\d\.\d+\.[\w.-]+$/.test(fbc) ? { fbc: fbc.slice(0, 300) } : {}) }
}

// Sends only persisted gateway-confirmed purchases; webhook repeats and browser returns share one ledger.
export const sendMetaPurchase = createServerOnlyFn(async (orderRef: string, callerConsentId?: string) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: order, error } = await supabaseAdmin.from('store_orders').select('id,order_ref,status,kind,paid_at,amount,ad_consent_id,ad_collection_permission,ad_conversion_permission,meta_context').eq('order_ref', orderRef).maybeSingle()
  if (error || !order || (callerConsentId && order.ad_consent_id !== callerConsentId)) return null
  const event = confirmedMetaPurchase({ ...order, amount: Number(order.amount) })
  if (!event) return null
  const key = { order_id: order.id, pixel_id: ICEDCAR_META_PIXEL_ID }
  await supabaseAdmin.from('store_meta_deliveries').upsert({ ...key, event_id: event.event_id }, { onConflict: 'order_id,pixel_id', ignoreDuplicates: true })
  const skip = async () => { await supabaseAdmin.from('store_meta_deliveries').update({ status: 'skipped', error_code: 'permission_or_context_unavailable' }).match(key).neq('status', 'sent'); return null }
  if (!validAdPermission(order.ad_collection_permission) || !validAdPermission(order.ad_conversion_permission) || !order.ad_consent_id || !order.meta_context) return await skip()
  const { data: consent } = await supabaseAdmin.from('store_ad_consent').select('allowed,explicit_choice,country,notice_version').eq('id', order.ad_consent_id).maybeSingle()
  if (!consent || !validAdPermission({ ...consent, explicit: consent.explicit_choice })) return await skip()
  const context = order.meta_context as unknown as MetaContext
  if (!context.client_user_agent || !context.client_ip_address) return null
  const token = process.env['META_ICEDCAR_CAPI_TOKEN']
  if (!token) return { event, sent: false }
  const { data: prior } = await supabaseAdmin.from('store_meta_deliveries').select('status,attempts,first_attempt_at').match(key).maybeSingle()
  if (!prior || prior.status === 'skipped') return null
  if (prior.status === 'sent') return prior.first_attempt_at && Date.parse(prior.first_attempt_at) < Date.now() - 47 * 3600000 ? null : { event, sent: true }
  // Never replay uncertain deliveries outside Meta's deduplication window.
  if (prior.first_attempt_at && Date.parse(prior.first_attempt_at) < Date.now() - 47 * 3600000) { await skip(); return null }
  const now = new Date().toISOString()
  const { data: claimed } = await supabaseAdmin.from('store_meta_deliveries').update({ status: 'sending', attempts: prior.attempts + 1, first_attempt_at: prior.first_attempt_at ?? now, lease_until: new Date(Date.now() + 300000).toISOString() }).match(key).neq('status', 'sent').neq('status', 'skipped').or(`status.in.(pending,failed),and(status.eq.sending,lease_until.lt.${now})`).select('event_id').maybeSingle()
  if (!claimed) return { event, sent: false }
  const { data: latest } = await supabaseAdmin.from('store_ad_consent').select('allowed,explicit_choice,country,notice_version').eq('id', order.ad_consent_id).maybeSingle()
  if (!latest || !validAdPermission({ ...latest, explicit: latest.explicit_choice })) return await skip()
  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${ICEDCAR_META_PIXEL_ID}/events`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ data: [{ ...event, action_source: 'website', event_source_url: 'https://icedcar.com.br/checkout', user_data: context }], partner_agent: 'lovable' }),
    })
    const result = await response.json().catch(() => null) as { events_received?: number; error?: { code?: number } } | null
    const sent = response.ok && result?.events_received === 1
    await supabaseAdmin.from('store_meta_deliveries').update({ status: sent ? 'sent' : 'failed', sent_at: sent ? new Date().toISOString() : null, lease_until: null, error_code: sent ? null : `http_${response.status}_code_${result?.error?.code ?? 'unknown'}` }).match(key)
    return { event, sent }
  } catch {
    await supabaseAdmin.from('store_meta_deliveries').update({ status: 'failed', lease_until: null, error_code: 'transport_error' }).match(key)
    return { event, sent: false }
  }
})

export const processMetaPurchases = createServerOnlyFn(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const now = new Date().toISOString()
  const { data } = await supabaseAdmin.from('store_meta_deliveries').select('store_orders!inner(order_ref)').or(`status.in.(pending,failed),and(status.eq.sending,lease_until.lt.${now})`).order('first_attempt_at', { ascending: true, nullsFirst: true }).limit(30)
  let sent = 0
  for (const row of data ?? []) {
    const result = await sendMetaPurchase(row.store_orders.order_ref)
    if (result?.sent) sent++
  }
  return { processed: data?.length ?? 0, sent }
})