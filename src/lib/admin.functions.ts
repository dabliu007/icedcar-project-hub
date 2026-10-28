import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { getRequest } from '@tanstack/react-start/server'
import { isAdminIdentity, isAdminPreviewHost } from './admin-access'
export const getAdminData = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  if (!isAdminPreviewHost(new URL(getRequest().url).hostname)) throw new Error('Painel disponível somente na prévia do Lovable.')
  const { data: identity, error: identityError } = await context.supabase.auth.getUser()
  if (identityError || !identity.user || !isAdminIdentity(identity.user.email, identity.user.app_metadata.provider)) throw new Error('Acesso restrito ao administrador.')
  const { data: allowed, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })
  if (roleError || !allowed) throw new Error('Acesso restrito ao administrador.')
  const [orders, sessions] = await Promise.all([
    context.supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(1000),
    context.supabase.from('store_sessions').select('*').gte('last_seen', new Date(Date.now() - 30 * 86400000).toISOString()).order('last_seen', { ascending: false }).limit(2000),
  ])
  if (orders.error || sessions.error) throw new Error('Não foi possível carregar os dados.')
  return { orders: orders.data ?? [], sessions: sessions.data ?? [], updatedAt: new Date().toISOString() }
})