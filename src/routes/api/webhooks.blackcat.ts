import { createFileRoute } from '@tanstack/react-router'
import { getBlackcatTransaction, isBlackcatPaid } from '@/lib/blackcat'


async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const id = typeof payload?.transactionId === 'string' ? payload.transactionId : null
  if (!id) return Response.json({ ok: true })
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
