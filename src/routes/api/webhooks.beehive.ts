import { createFileRoute } from '@tanstack/react-router'
import { getBeehiveTransaction, isBeehivePaid } from '@/lib/beehive'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const raw = payload?.objectId ?? payload?.data?.id
  const transactionId = typeof raw === 'string' || typeof raw === 'number' ? String(raw) : null
  if (!transactionId) return Response.json({ ok: false }, { status: 400 })

  // Unsigned postback: only known unpaid orders are re-read from the gateway; the body is never trusted.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `bhv_${transactionId}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })
  try {
    const tx = await getBeehiveTransaction(transactionId)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`bhv_${tx.id}`, tx.status, isBeehivePaid(tx.status), tx.paidAt)
  } catch {
    console.error('[beehive] webhook could not verify transaction', transactionId)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/beehive')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
