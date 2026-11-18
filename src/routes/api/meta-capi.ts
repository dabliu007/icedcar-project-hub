import { createFileRoute } from '@tanstack/react-router'

// Pixel que recebe eventos pela API de Conversões (CAPI).
const CAPI_PIXEL_ID = '4833457390311467'
const ALLOWED_EVENTS = new Set([
  'PageView', 'ViewContent', 'CustomizeProduct', 'AddToCart', 'InitiateCheckout',
  'AddPaymentInfo', 'Lead', 'Purchase', 'PixGerado', 'AddShippingInfo',
])
// Regiões que exigem consentimento prévio para anúncios (UE/EEE, Reino Unido, Suíça).
const CONSENT_REGIONS = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'])

function cleanParams(input: unknown) {
  if (!input || typeof input !== 'object') return {}
  const p = input as Record<string, unknown>
  const out: Record<string, unknown> = {}
  if (typeof p.value === 'number' && Number.isFinite(p.value)) out.value = p.value
  if (p.currency === 'BRL') out.currency = 'BRL'
  for (const key of ['content_type', 'content_name', 'order_id', 'payment_method', 'shipping_tier']) {
    if (typeof p[key] === 'string') out[key] = (p[key] as string).slice(0, 200)
  }
  if (Array.isArray(p.content_ids)) out.content_ids = p.content_ids.filter((x) => typeof x === 'string').slice(0, 20)
  if (Array.isArray(p.contents)) out.contents = p.contents.slice(0, 20)
  if (typeof p.num_items === 'number') out.num_items = p.num_items
  return out
}

export const Route = createFileRoute('/api/meta-capi')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env.META_CAPI_TOKEN
        if (!token) return Response.json({ error: 'not configured' }, { status: 500 })

        const country = request.headers.get('cf-ipcountry') ?? ''
        if (CONSENT_REGIONS.has(country) || country === 'T1') return Response.json({ skipped: true })

        let body: Record<string, unknown>
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'invalid json' }, { status: 400 })
        }
        const eventName = String(body.event_name ?? '')
        const eventId = String(body.event_id ?? '').slice(0, 100)
        if (!ALLOWED_EVENTS.has(eventName) || !eventId) return Response.json({ error: 'invalid event' }, { status: 400 })

        const sourceUrl = typeof body.event_source_url === 'string' ? body.event_source_url.split('?')[0].slice(0, 500) : undefined
        const userData: Record<string, string> = {
          client_user_agent: request.headers.get('user-agent') ?? '',
        }
        const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        if (ip) userData.client_ip_address = ip
        if (typeof body.fbp === 'string' && body.fbp) userData.fbp = body.fbp.slice(0, 200)
        if (typeof body.fbc === 'string' && body.fbc) userData.fbc = body.fbc.slice(0, 300)
        // Sem IP e sem cookie do Facebook a Meta recusa o evento; não há o que enviar.
        if (!userData.client_ip_address || !userData.client_user_agent) return Response.json({ skipped: true })

        const event = {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          action_source: 'website',
          event_source_url: sourceUrl,
          user_data: userData,
          custom_data: cleanParams(body.custom_data),
        }

        const res = await fetch(`https://graph.facebook.com/v21.0/${CAPI_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: [event], partner_agent: 'lovable' }),
        })
        const text = await res.text()
        if (!res.ok) {
          console.error(`Meta CAPI failed [${res.status}]: ${text}`)
          // Falha da Meta não deve quebrar a navegação do cliente: registra e responde sem erro.
          return Response.json({ ok: false, error: `Meta CAPI ${res.status}`, details: text })
        }
        return new Response(text, { headers: { 'Content-Type': 'application/json' } })
      },
    },
  },
})
