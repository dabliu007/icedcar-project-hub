import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { recoveryEvent } from './recovery-rules'
import type { Database } from '@/integrations/supabase/types'

type Profile = Database['public']['Tables']['store_recovery_profiles']['Row']
const LIST_ID = 3
export async function brevoRequest(path: string, method = 'GET', body?: unknown) {
  const key = process.env.BREVO_API_KEY
  const lovableKey = process.env.LOVABLE_API_KEY
  if (!key || !lovableKey) throw new Error('Brevo não configurada.')
  const response = await fetch(`https://connector-gateway.lovable.dev/brevo/v3${path}`, {
    method, headers: { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': key, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(8000),
  })
  const text = await response.text()
  if (!response.ok) {
    console.error(`[Brevo ${response.status}]`, text)
    throw new Error(`Brevo [${response.status}]: ${text}`)
  }
  return text ? JSON.parse(text) : null
}

export async function syncRecoveryProfile(profile: Profile) {
  // Store only explicit opt-ins; never subscribe old panel leads implicitly.
  if (!profile.consent && !profile.synced_at) return { synced: false }
  const fingerprint = JSON.stringify([profile.email, profile.consent, profile.state, profile.cart, profile.pix])
  if (profile.synced_fingerprint === fingerprint) return { synced: true }
  try {
    const attributes = { NOME: profile.customer_name.split(' ')[0], ICEDCAR_STATE: profile.state,
      ICEDCAR_CONSENT: profile.consent, ICEDCAR_LINK: `https://www.icecar.com.br/recuperar?token=${profile.token}` }
    await brevoRequest('/contacts', 'POST', { email: profile.email, attributes, listIds: [LIST_ID], updateEnabled: true })
    // updateEnabled preserves provider blocklists: never send emailBlacklisted:false.
    const pix = profile.pix as { orderRef?: string; amount?: number; expiresAt?: string } | null
    await brevoRequest('/events', 'POST', { event_name: recoveryEvent(profile.state),
      event_date: profile.updated_at, identifiers: { email_id: profile.email },
      event_properties: { recovery_link: attributes.ICEDCAR_LINK, consent: profile.consent, state: profile.state,
        cart: profile.cart, pix: pix ? { orderRef: pix.orderRef, amount: pix.amount, expiresAt: pix.expiresAt } : null, expires_at: profile.expires_at },
    })
    const { error } = await supabaseAdmin.from('store_recovery_profiles').update({ synced_at: new Date().toISOString(), synced_fingerprint: fingerprint, sync_error: null }).eq('id', profile.id).eq('updated_at', profile.updated_at)
    if (error) throw error
    return { synced: true }
  } catch (error) {
    await supabaseAdmin.from('store_recovery_profiles').update({ sync_error: error instanceof Error ? error.message.slice(0, 500) : 'Falha Brevo' }).eq('id', profile.id)
    return { synced: false }
  }
}

export async function markRecoveryPaid(email: string) {
  const { data } = await supabaseAdmin.from('store_recovery_profiles').update({ state: 'paid', updated_at: new Date().toISOString() }).eq('email', email.toLowerCase()).neq('state', 'paid').select('*')
  for (const profile of data ?? []) await syncRecoveryProfile(profile)
}