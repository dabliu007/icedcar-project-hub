import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { getRequest } from '@tanstack/react-start/server'
import { isAdminIdentity, isAdminPreviewHost } from './admin-access'
import { SHIPPING_STATUSES, RECEIPT_STATUSES } from './admin-rules'

type Ctx = { supabase: any; userId: string }
async function assertAdmin(context: Ctx) {
  if (!isAdminPreviewHost(new URL(getRequest().url).hostname)) throw new Error('Painel disponível somente na prévia do Lovable.')
  const { data: identity, error: identityError } = await context.supabase.auth.getUser()
  if (identityError || !identity.user || !isAdminIdentity(identity.user.email, identity.user.app_metadata.provider)) throw new Error('Acesso restrito ao administrador.')
  const { data: allowed, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })
  if (roleError || !allowed) throw new Error('Acesso restrito ao administrador.')
}

export const getAdminData = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context)
  const [orders, sessions, receipts] = await Promise.all([
    context.supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(1000),
    context.supabase.from('store_sessions').select('*').gte('last_seen', new Date(Date.now() - 30 * 86400000).toISOString()).order('last_seen', { ascending: false }).limit(2000),
    context.supabase.from('store_receipts').select('*').order('created_at', { ascending: false }).limit(300),
  ])
  if (orders.error || sessions.error || receipts.error) throw new Error('Não foi possível carregar os dados.')
  const list = receipts.data ?? []
  const signed = list.length ? await context.supabase.storage.from('store-receipts').createSignedUrls(list.map(r => r.file_path), 3600) : { data: [] }
  const urls = new Map<string, string>((signed.data ?? []).map((s: { path: string | null; signedUrl: string | null }) => [s.path ?? '', s.signedUrl ?? '']))
  return { orders: orders.data ?? [], sessions: sessions.data ?? [], receipts: list.map(r => ({ ...r, url: urls.get(r.file_path) ?? '' })), updatedAt: new Date().toISOString() }
})

export const updateShipping = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; tracking_code: string; shipping_status: string }) => {
    if (typeof d?.id !== 'string' || typeof d.tracking_code !== 'string' || d.tracking_code.length > 60) throw new Error('Dados inválidos.')
    if (!(SHIPPING_STATUSES as readonly string[]).includes(d.shipping_status)) throw new Error('Status inválido.')
    return { id: d.id, tracking_code: d.tracking_code.trim(), shipping_status: d.shipping_status }
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_orders').update({ tracking_code: data.tracking_code, shipping_status: data.shipping_status, shipping_updated_at: new Date().toISOString() }).eq('id', data.id)
    if (error) throw new Error('Não foi possível salvar o rastreio.')
    return { ok: true }
  })

export const updateReceiptStatus = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: string }) => {
    if (typeof d?.id !== 'string' || !(RECEIPT_STATUSES as readonly string[]).includes(d.status)) throw new Error('Dados inválidos.')
    return d
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context)
    const { error } = await context.supabase.from('store_receipts').update({ status: data.status }).eq('id', data.id)
    if (error) throw new Error('Não foi possível atualizar o comprovante.')
    return { ok: true }
  })
