// Conversions API do ChatGPT Ads. Falhas nunca interrompem o pagamento.
const PIXEL_ID = 'Vz4UcRgFLucDDCnNSxDF9e'

export async function sendOpenAiOrderCreated(eventId: string, sourceUrl: string) {
  const key = process.env.OPENAI_CAPI_KEY
  if (!key) return
  try {
    const res = await fetch(`https://bzr.openai.com/v1/events?pid=${PIXEL_ID}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        validate_only: false,
        events: [{ id: eventId, type: 'order_created', timestamp_ms: Date.now(), source_url: sourceUrl, action_source: 'web', data: { type: 'contents' } }],
      }),
    })
    if (!res.ok) console.error('[openai-capi] status', res.status)
  } catch {
    console.error('[openai-capi] request failed')
  }
}
