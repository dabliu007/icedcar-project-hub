import { createFileRoute } from '@tanstack/react-router'
import { getCodefyTransaction } from '@/lib/codefy'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const transactionId =
    typeof payload?.id === 'string'
      ? payload.id
      : typeof payload?.transaction?.id === 'string'
        ? payload.transaction.id
        : null
  if (!transactionId) return Response.json({ received: false }, { status: 400 })

  // The body is not trusted on its own: the status is re-read from Codefy with our secret key.
  try {
    const tx = await getCodefyTransaction(transactionId)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`cfy_${tx.id}`, tx.status, String(tx.status).toLowerCase() === 'paid', tx.paid_at)
    console.log('[codefy] webhook', tx.id, tx.external_id, tx.status)
  } catch {
    console.error('[codefy] webhook could not verify transaction', transactionId)
  }

  return Response.json({ received: true })
}

export const Route = createFileRoute('/api/webhooks/codefy')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
