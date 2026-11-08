import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/public/webhooks/venuspay')({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env.VENUSPAY_WEBHOOK_SECRET
    if (!secret) return Response.json({ error: 'Webhook não configurado' }, { status: 503 })
    const raw = await request.text()
    if (raw.length > 100000) return new Response(null, { status: 413 })
    const { verifyVenusPaySignature, venusPayWebhookSchema, applyVenusPayEvent } = await import('@/lib/venuspay.server')
    if (!await verifyVenusPaySignature(raw, request.headers.get('X-Venuspay-Signature'), secret)) return new Response(null, { status: 401 })
    let parsed: unknown
    try { parsed = JSON.parse(raw) } catch { return new Response(null, { status: 400 }) }
    const payload = venusPayWebhookSchema.safeParse(parsed)
    if (!payload.success) return new Response(null, { status: 400 })
    try {
      // Persist idempotency and payment state atomically before acknowledging; no external calls awaited.
      const result = await applyVenusPayEvent(payload.data)
      if (result === 'not_found') return Response.json({ received: false }, { status: 409 })
      return Response.json({ received: true })
    } catch { return Response.json({ received: false }, { status: 503 }) }
  } } },
})