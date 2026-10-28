import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { paymentState } from './admin-rules'
import type { Database } from '@/integrations/supabase/types'
type OrderInsert = Database['public']['Tables']['store_orders']['Insert']
export async function saveStoreOrder(order: OrderInsert) {
  const { error } = await supabaseAdmin.from('store_orders').upsert(order, { onConflict: 'transaction_id', ignoreDuplicates: true })
  if (error) console.error('[orders] persistence failed', error.code)
}
export async function updateStorePayment(id: string, status: string, paid: boolean, paidAt?: string | null) {
  const { error } = await supabaseAdmin.from('store_orders').update({ status: paymentState(status, paid), provider_status: status, ...(paid ? { paid_at: paidAt ?? new Date().toISOString() } : {}) }).eq('transaction_id', id).neq('status', 'paid')
  if (error) throw new Error('Não foi possível atualizar o pedido.')
}