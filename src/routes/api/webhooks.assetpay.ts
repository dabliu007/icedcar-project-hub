import { createFileRoute } from '@tanstack/react-router'
import { getAssetPayTransaction, isAssetPayPaid } from '@/lib/assetpay'


async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const id = typeof payload?.transaction?.id === 'string' ? payload.transaction.id : typeof payload?.id === 'string' ? payload.id : null
  if (!id || !/^[\w-]{4,90}$/.test(id)) return Response.json({ ok: false }, { status: 400 })

  // The webhook is unsigned, so the status is re-read from Asset Pay with our keys.
  // Only look up transactions this store created and that are still unpaid.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: known } = await supabaseAdmin.from('store_orders').select('id').eq('transaction_id', `asp_${id}`).neq('status', 'paid').limit(1).maybeSingle()
  if (!known) return Response.json({ ok: true })

  try {
    const tx = await getAssetPayTransaction(id)
    const paid = isAssetPayPaid(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`asp_${tx.id}`, tx.status, paid)
    console.log('[assetpay] webhook', tx.id, tx.status)
  } catch {
    console.error('[assetpay] webhook could not verify', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/assetpay')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
