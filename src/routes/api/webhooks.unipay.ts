import { createFileRoute } from '@tanstack/react-router'
import { getUnipayTransaction, isUnipayPaid } from '@/lib/unipay'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const raw = payload?.data?.id ?? payload?.objectId ?? payload?.id ?? payload?.transactionId
  const id = typeof raw === 'string' && /^[\w-]{6,90}$/.test(raw) ? raw : null
  if (!id) return Response.json({ ok: true })
  // Never trust the body: re-read the status from UniPay.
  // Only look up transactions this store created and that are still unpaid.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `unp_${id}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })

  try {
    const tx = await getUnipayTransaction(id)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`unp_${tx.id}`, tx.status, isUnipayPaid(tx.status), tx.paidAt)
  } catch {
    console.error('[unipay] webhook could not verify transaction', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/unipay')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
