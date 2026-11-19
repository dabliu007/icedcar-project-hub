import { createFileRoute } from '@tanstack/react-router'
import { getSyncPayTransaction, isSyncPayPaid } from '@/lib/syncpay'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const raw = payload?.data?.id ?? payload?.id ?? payload?.identifier ?? payload?.data?.identifier
  const transactionId = typeof raw === 'string' && /^[\w-]{6,80}$/.test(raw) ? raw : null
  if (!transactionId) return Response.json({ ok: false }, { status: 400 })
  // Unsigned webhook: the body is never trusted; only known unpaid orders are re-read from SyncPay.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `syp_${transactionId}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })
  const status = String(payload?.data?.status ?? payload?.status ?? '').toLowerCase()
  if (status && status !== 'completed') return Response.json({ ok: true })
  try {
    const tx = await getSyncPayTransaction(transactionId)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`syp_${transactionId}`, tx.status, isSyncPayPaid(tx.status), isSyncPayPaid(tx.status) ? new Date().toISOString() : null)
  } catch {
    console.error('[syncpay] webhook could not verify transaction', transactionId)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/syncpay')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
