import { createServerOnlyFn } from '@tanstack/react-start'

// Keyed hash so orders can be matched by CPF without storing the CPF itself.
export const hashCpf = createServerOnlyFn(async (cpf: string) => {
  const digits = cpf.replace(/\D/g, '')
  const secret = process.env.PIX_CREDENTIALS_ENCRYPTION_KEY ?? 'icecar'
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`cpf:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(digits))
  return Array.from(new Uint8Array(sig)).map((n) => n.toString(16).padStart(2, '0')).join('')
})

// Midnight 10/11/2026 in São Paulo: tracking start for fees paid before CPF matching existed.
export const LEGACY_FEE_START = Date.parse('2026-11-10T03:00:00Z')

// Purchase date, admin-pinned stage (latest product order, by CPF or else by exact name) and first paid fee.
export async function lookupCpfTracking(cpf: string, name = '', trackingCode = '') {
  const hash = await hashCpf(cpf)
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const cols = 'created_at, paid_at, tracking_stage, tracking_stage_at, tracking_code'
  const purchases = () => supabaseAdmin.from('store_orders').select(cols).eq('kind', 'produto').eq('status', 'paid')
  // A tracking code always follows its exact order, not the buyer's latest checkout attempt.
  let buy = trackingCode
    ? await purchases().ilike('tracking_code', trackingCode.trim().toUpperCase()).limit(1).maybeSingle()
    : await purchases().eq('cpf_hash', hash).order('created_at', { ascending: false }).limit(1).maybeSingle()
  const clean = name.trim().replace(/\s+/g, ' ')
  if (!trackingCode && !buy.data && clean.split(' ').length >= 2) {
    buy = await purchases().ilike('customer_name', clean.replace(/[%_]/g, '')).order('created_at', { ascending: false }).limit(1).maybeSingle()
  }
  const fee = await supabaseAdmin.from('store_orders').select('paid_at').eq('cpf_hash', hash).eq('kind', 'taxa').eq('status', 'paid').order('paid_at', { ascending: true }).limit(1).maybeSingle()
  let feePaidAt = fee.data?.paid_at ? Date.parse(fee.data.paid_at) : null
  // Fees paid before CPFs were stored are matched by exact name; their route counts from LEGACY_FEE_START.
  if (feePaidAt === null && clean.split(' ').length >= 2) {
    const old = await supabaseAdmin.from('store_orders').select('paid_at').is('cpf_hash', null).ilike('customer_name', clean.replace(/[%_]/g, '')).eq('kind', 'taxa').eq('status', 'paid').limit(1).maybeSingle()
    if (old.data) feePaidAt = LEGACY_FEE_START
  }
  const purchase = buy.data?.paid_at ?? buy.data?.created_at ?? null
  return {
    purchaseAt: purchase ? Date.parse(purchase) : null,
    feePaidAt,
    stage: buy.data?.tracking_stage ?? null,
    stageAt: buy.data?.tracking_stage_at ? Date.parse(buy.data.tracking_stage_at) : null,
    trackingCode: buy.data?.tracking_code ?? '',
  }
}

// Resolves a tracking code to the stored buyer CPF and name, so the customer can continue with either.
export async function lookupTrackingCode(code: string) {
  const clean = code.trim().toUpperCase()
  if (!/^[A-Z0-9-]{4,60}$/.test(clean)) return null
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data } = await supabaseAdmin.from('store_orders').select('customer_cpf, customer_name, tracking_code').ilike('tracking_code', clean).eq('kind', 'produto').eq('status', 'paid').order('created_at', { ascending: false }).limit(1).maybeSingle()
  return data ? { cpf: data.customer_cpf ?? '', name: data.customer_name, trackingCode: data.tracking_code } : null
}
