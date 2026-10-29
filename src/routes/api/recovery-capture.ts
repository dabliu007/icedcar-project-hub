import { createFileRoute } from '@tanstack/react-router'
import { recoveryCaptureSchema } from '@/lib/recovery-rules'

export const Route = createFileRoute('/api/recovery-capture')({ server: { handlers: { POST: async ({ request }) => {
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 })
  const result = recoveryCaptureSchema.safeParse(await request.json().catch(() => null))
  if (!result.success) return Response.json({ error: 'Dados inválidos.' }, { status: 400 })
  const input = result.data
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const previous = await supabaseAdmin.from('store_recovery_profiles').select('*').eq('session_id', input.sessionId).maybeSingle()
  if (previous.error) return new Response(null, { status: 503 })
  if (previous.data && ['paid', 'pix'].includes(previous.data.state)) {
    if (!input.consent && previous.data.consent) {
      const { data } = await supabaseAdmin.from('store_recovery_profiles').update({ consent: false, state: 'optout', updated_at: new Date().toISOString() }).eq('id', previous.data.id).select('*').single()
      if (data) { const { syncRecoveryProfile } = await import('@/lib/brevo.server'); await syncRecoveryProfile(data) }
    }
    return Response.json({ ok: true })
  }
  const { data, error } = await supabaseAdmin.from('store_recovery_profiles').upsert({ session_id: input.sessionId,
    email: input.email, customer_name: input.name, phone: input.phone, consent: input.consent,
    consent_at: input.consent ? previous.data?.consent_at ?? new Date().toISOString() : null,
    state: input.consent ? 'cart' : 'optout', cart: input.cart, shipping_id: input.shippingId,
    updated_at: new Date().toISOString(), expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
  }, { onConflict: 'session_id' }).select('*').single()
  if (error) return new Response(null, { status: 503 })
  const { syncRecoveryProfile } = await import('@/lib/brevo.server')
  const synced = await syncRecoveryProfile(data)
  return Response.json({ ok: true, synced: synced.synced })
} } } })