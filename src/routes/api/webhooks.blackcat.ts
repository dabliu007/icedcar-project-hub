import { createFileRoute } from '@tanstack/react-router'
import { getBlackcatTransaction, isBlackcatPaid } from '@/lib/blackcat'


async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  // The v3 notice may wrap the sale in data/transaction/sale; accept every known shape.
  const nodes = [payload, payload?.data, payload?.transaction, payload?.sale, payload?.data?.transaction, payload?.data?.sale].filter((n) => n && typeof n === 'object')
  const pick = (...keys: string[]) => {
    for (const n of nodes) for (const k of keys) if (typeof n[k] === 'string' && n[k]) return n[k] as string
    return null
  }
  let id = pick('transactionId', 'transaction_id', 'saleId')
  const ref = pick('externalRef', 'external_ref', 'externalReference')
  if (!id) { const raw = pick('id'); if (raw?.startsWith('TRX')) id = raw }
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server')
  if (!id && ref) {
    const { data } = await db.from('store_orders').select('transaction_id').eq('order_ref', ref).like('transaction_id', 'bkc_%').limit(1).maybeSingle()
    if (data?.transaction_id) id = data.transaction_id.slice(4)
  }
  if (!id) { console.error('[blackcat] webhook without transaction id', Object.keys(payload ?? {})); return Response.json({ ok: true }) }
  // Webhooks are unsigned: re-read the status from the gateway instead of trusting the body.
  // Only look up transactions this store created and that are still unpaid.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `bkc_${id}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })

  try {
    const tx = await getBlackcatTransaction(id)
    const paid = isBlackcatPaid(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`bkc_${tx.id}`, tx.status, paid, tx.paidAt)
  } catch {
    console.error('[blackcat] webhook could not verify transaction', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/blackcat')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
