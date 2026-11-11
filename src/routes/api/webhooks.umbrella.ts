import { createFileRoute } from '@tanstack/react-router'
import { getTransaction, isPaidStatus } from '@/lib/umbrella'


async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const transactionId = typeof payload?.objectId === 'string' ? payload.objectId : null
  if (!transactionId) return Response.json({ ok: false }, { status: 400 })

  // The postback is unsigned, so the status is re-read from the gateway instead of trusting the body.
  // Only look up transactions this store created and that are still unpaid.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `umb_${transactionId}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })

  try {
    const tx = await getTransaction(transactionId)
    const paid = isPaidStatus(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`umb_${tx.id}`, tx.status, paid, tx.paidAt)
    console.log('[umbrella] webhook', tx.id, tx.status, paid ? 'paid' : 'pending')
  } catch {
    console.error('[umbrella] webhook could not verify transaction', transactionId)
  }

  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/umbrella')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
