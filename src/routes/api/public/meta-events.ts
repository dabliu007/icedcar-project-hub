import { createFileRoute } from '@tanstack/react-router'
import { ICEDCAR_META_PIXEL_ID, META_EVENTS, metaParams } from '@/lib/meta-events'
import { validAdPermission } from '@/lib/google-ad-consent-shared'

export const Route = createFileRoute('/api/public/meta-events')({ server: { handlers: {
  POST: async ({ request }) => {
    const origin = new URL(request.url).origin
    if (request.headers.get('origin') !== origin) return Response.json({ error: 'Invalid origin' }, { status: 403 })
    if (request.headers.get('sec-gpc') === '1') return Response.json({ skipped: true })
    const { readAdConsent } = await import('@/lib/google-ad-consent.server')
    let consent: Awaited<ReturnType<typeof readAdConsent>>
    try { consent = await readAdConsent(request) } catch { return Response.json({ skipped: true }) }
    if (!consent || !validAdPermission({ ...consent, explicit: consent.explicit_choice })) return Response.json({ skipped: true })
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    if (!body || typeof body.event_name !== 'string' || !META_EVENTS.has(body.event_name) || typeof body.event_id !== 'string' || !/^[\w-]{1,100}$/.test(body.event_id)) return Response.json({ error: 'Invalid event' }, { status: 400 })
    let page: URL
    try { page = new URL(String(body.event_source_url)) } catch { return Response.json({ error: 'Invalid page' }, { status: 400 }) }
    if (page.origin !== origin) return Response.json({ error: 'Invalid page' }, { status: 400 })
    if (body.event_name === 'Purchase') {
      const orderRef = typeof body.order_ref === 'string' && /^IC[A-Z0-9-]{1,60}$/.test(body.order_ref) ? body.order_ref : null
      if (!orderRef) return Response.json({ error: 'Invalid order' }, { status: 400 })
      const { sendMetaPurchase } = await import('@/lib/meta-events.server')
      const result = await sendMetaPurchase(orderRef, consent.id)
      return Response.json(result ? { verified: true, event_id: result.event.event_id, custom_data: result.event.custom_data, sent: result.sent } : { skipped: true })
    }
    const token = process.env['META_ICEDCAR_CAPI_TOKEN']
    if (!token) return Response.json({ error: 'Not configured' }, { status: 503 })
    const { captureMetaContext } = await import('@/lib/meta-events.server')
    const context = captureMetaContext(request)
    if (!context) return Response.json({ skipped: true })
    try {
      const response = await fetch(`https://graph.facebook.com/v21.0/${ICEDCAR_META_PIXEL_ID}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000), body: JSON.stringify({ data: [{ event_name: body.event_name, event_id: body.event_id, event_time: Math.floor(Date.now() / 1000), action_source: 'website', event_source_url: `${page.origin}${page.pathname}`, user_data: context, custom_data: metaParams(body.custom_data) }], partner_agent: 'lovable' }) })
      const result = await response.json().catch(() => null) as { events_received?: number; error?: { code?: number } } | null
      return Response.json({ ok: response.ok && result?.events_received === 1, status: response.status, code: result?.error?.code ?? null })
    } catch { return Response.json({ ok: false, error: 'Delivery unavailable' }, { status: 502 }) }
  },
} } })