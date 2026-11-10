import { createServerOnlyFn } from '@tanstack/react-start'

// Keyed hash so orders can be matched by CPF without storing the CPF itself.
export const hashCpf = createServerOnlyFn(async (cpf: string) => {
  const digits = cpf.replace(/\D/g, '')
  const secret = process.env.PIX_CREDENTIALS_ENCRYPTION_KEY ?? 'icecar'
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`cpf:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(digits))
  return Array.from(new Uint8Array(sig)).map((n) => n.toString(16).padStart(2, '0')).join('')
})

// Purchase date (latest product order) and first paid customs fee for this CPF.
export async function lookupCpfTracking(cpf: string) {
  const hash = await hashCpf(cpf)
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const [buy, fee] = await Promise.all([
    supabaseAdmin.from('store_orders').select('created_at, paid_at').eq('cpf_hash', hash).neq('kind', 'taxa').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabaseAdmin.from('store_orders').select('paid_at').eq('cpf_hash', hash).eq('kind', 'taxa').eq('status', 'paid').order('paid_at', { ascending: true }).limit(1).maybeSingle(),
  ])
  const purchase = buy.data?.paid_at ?? buy.data?.created_at ?? null
  return { purchaseAt: purchase ? Date.parse(purchase) : null, feePaidAt: fee.data?.paid_at ? Date.parse(fee.data.paid_at) : null }
}
