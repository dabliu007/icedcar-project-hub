import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { paymentState } from './admin-rules'
import type { Database } from '@/integrations/supabase/types'
import { notifyOrder } from './order-email.server'
type OrderInsert = Database['public']['Tables']['store_orders']['Insert']
export async function saveStoreOrder(order: OrderInsert) {
  const { data, error } = await supabaseAdmin.from('store_orders').upsert(order, { onConflict: 'transaction_id', ignoreDuplicates: true }).select('*').maybeSingle()
  if (error) { console.error('[orders] persistence failed', error.code); throw new Error('Não foi possível salvar o pedido.') }
  if (data && !error && data.kind !== 'taxa') await notifyOrder('order-created', data)
}
export async function updateStorePayment(id: string, status: string, paid: boolean, paidAt?: string | null) {
  const { data: changed, error } = await supabaseAdmin.from('store_orders').update({ status: paymentState(status, paid), provider_status: status, ...(paid ? { paid_at: paidAt ?? new Date().toISOString() } : {}) }).eq('transaction_id', id).neq('status', 'paid').select('amount, kind')
  if (error) throw new Error('Não foi possível atualizar o pedido.')
  // Only the update that turns an order paid notifies, so replayed webhooks never duplicate the alert.
  if (paid && changed?.length && !pushcutMuted(id)) await notifyPushcut(Number(changed[0].amount), changed[0].kind === 'taxa')
  if (paid) {
    const result = await supabaseAdmin.from('store_orders').select('*').eq('transaction_id', id).eq('status', 'paid').maybeSingle()
    // Replayed verified notifications retry a failed send; the stable API key deduplicates successful sends.
    if (result.data && !result.error && result.data.kind !== 'taxa') {
      try { const { sendMetaPurchase } = await import('./meta-events.server'); await sendMetaPurchase(result.data.order_ref) } catch { console.error('[meta] confirmed purchase delivery unavailable') }
      await notifyOrder('order-confirmed', result.data)
      try { const { sendGoogleConversion } = await import('./google-conversions.server'); await sendGoogleConversion(result.data.id) } catch { console.error('[google-conversions] immediate send failed') }
      try { const { markRecoveryPaid } = await import('./brevo.server'); await markRecoveryPaid(result.data.email) } catch { console.error('[Brevo] payment sync failed') }
    }
  }
}
// Mangofy and Codefy already send their own sale alerts, so their paid Pix skip Pushcut.
// Transaction ids carry the gateway prefix (mgf_ = Mangofy, cfy_ = Codefy).
const PUSHCUT_MUTED_PREFIXES = ['mgf_', 'cfy_']
function pushcutMuted(id: string) {
  return PUSHCUT_MUTED_PREFIXES.some((prefix) => id.startsWith(prefix))
}
const PUSHCUT_URL = 'https://api.pushcut.io/Q55plQFuQOwtrkMVnP75n/notifications/CLT%20-%20Castro'
async function notifyPushcut(amount: number, taxa: boolean) {
  const valor = amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  try {
    await fetch(PUSHCUT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Venda Aprovada! 🔥', text: `Valor: ${valor}${taxa ? ' (Taxa alfandegária)' : ''}` }) })
  } catch { console.error('[pushcut] notification failed') }
}
