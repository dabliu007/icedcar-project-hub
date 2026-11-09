import { createFileRoute } from '@tanstack/react-router'
import { getUnipayTransaction, isUnipayPaid } from '@/lib/unipay'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const raw = payload?.data?.id ?? payload?.objectId ?? payload?.id ?? payload?.transactionId
  const id = typeof raw === 'string' && /^[\w-]{6,90}$/.test(raw) ? raw : null
  if (!id) return Response.json({ ok: true })
  // Never trust the body: re-read the status from UniPay.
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
