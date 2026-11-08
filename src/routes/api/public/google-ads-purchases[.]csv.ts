import { createFileRoute } from '@tanstack/react-router'
import { basicExportAuthorized, googlePurchaseCsv } from '@/lib/google-ads-export'

export const Route = createFileRoute('/api/public/google-ads-purchases.csv')({ server: { handlers: { GET: async ({ request }) => {
  const headers = { 'Cache-Control': 'no-store, private', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff' }
  const user = process.env.GOOGLE_ADS_EXPORT_USER
  const password = process.env.GOOGLE_ADS_EXPORT_PASSWORD
  // Disabled until credentials are configured: this is not a service outage.
  // Do not return an empty successful feed or read private orders in this state.
  if (!user || !password) return new Response('Export not enabled', { status: 404, headers })
  if (!await basicExportAuthorized(request.headers.get('authorization'), user, password)) return new Response('Unauthorized', { status: 401, headers: { ...headers, 'WWW-Authenticate': 'Basic realm="Google Ads purchases"' } })
  try {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const since = new Date(Date.now() - 90 * 86400000).toISOString()
    const collected: Parameters<typeof googlePurchaseCsv>[0] = []
    const ids = new Map<string, string>()
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabaseAdmin.from('store_orders').select('status,kind,order_ref,amount,paid_at,tracking,ad_consent_id,ad_collection_permission,ad_conversion_permission,store_ad_consent!ad_consent_id(allowed,explicit_choice,country,notice_version)').eq('status','paid').eq('kind','produto').gte('paid_at',since).order('paid_at').order('id').range(offset,offset+499)
      if (error) throw error
      for (const order of data ?? []) {
        const c = order.store_ad_consent
        if (order.ad_consent_id) ids.set(order.order_ref, order.ad_consent_id)
        collected.push({ ...order, amount: Number(order.amount), consent: c ? { allowed:c.allowed,explicit:c.explicit_choice,country:c.country,notice_version:c.notice_version } : null })
      }
      if (!data || data.length < 500) break
      // Never silently return a truncated feed.
      if (offset >= 49500) throw new Error('Export exceeds bounded read')
    }
    const current = new Map<string, unknown>()
    const consentIds = [...new Set(ids.values())]
    for (let offset = 0; offset < consentIds.length; offset += 500) {
      const { data, error } = await supabaseAdmin.from('store_ad_consent').select('id,allowed,explicit_choice,country,notice_version').in('id', consentIds.slice(offset, offset + 500))
      if (error) throw error
      for (const c of data ?? []) current.set(c.id, { allowed:c.allowed,explicit:c.explicit_choice,country:c.country,notice_version:c.notice_version })
    }
    for (const order of collected) order.consent = current.get(ids.get(order.order_ref) ?? '') ?? null
    return new Response(googlePurchaseCsv(collected), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8' } })
  } catch { return new Response('Export temporarily unavailable', { status: 503, headers }) }
} } } })