import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
export const getAdminData = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: allowed, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })
  if (roleError || !allowed) throw new Error('Acesso restrito ao administrador.')
  const [orders, sessions] = await Promise.all([
    context.supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(1000),
    context.supabase.from('store_sessions').select('*').gte('last_seen', new Date(Date.now() - 30 * 86400000).toISOString()).order('last_seen', { ascending: false }).limit(2000),
  ])
  if (orders.error || sessions.error) throw new Error('Não foi possível carregar os dados.')
  return { orders: orders.data ?? [], sessions: sessions.data ?? [], updatedAt: new Date().toISOString() }
})