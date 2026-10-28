import { createFileRoute } from '@tanstack/react-router'
import { getTransaction, isPaidStatus } from '@/lib/umbrella'

const PUSHCUT_URL = 'https://api.pushcut.io/Q55plQFuQOwtrkMVnP75n/notifications/CLT%20-%20Castro'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const transactionId = typeof payload?.objectId === 'string' ? payload.objectId : null
  if (!transactionId) return Response.json({ ok: false }, { status: 400 })

  // The postback is unsigned, so the status is re-read from the gateway instead of trusting the body.
  try {
    const tx = await getTransaction(transactionId)
    const paid = isPaidStatus(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`umb_${tx.id}`, tx.status, paid, tx.paidAt)
    console.log('[umbrella] webhook', tx.id, tx.status, paid ? 'paid' : 'pending')
    if (paid) {
      const valor = (tx.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      await fetch(PUSHCUT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Venda Aprovada! 🔥', text: `Valor: ${valor}` }),
      }).catch(() => console.error('[umbrella] pushcut notification failed', tx.id))
    }
  } catch {
    console.error('[umbrella] webhook could not verify transaction', transactionId)
  }

  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/umbrella')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
