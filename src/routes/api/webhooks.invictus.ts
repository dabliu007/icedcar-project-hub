import { createFileRoute } from '@tanstack/react-router'
import { getInvictusTransaction, isInvictusPaid } from '@/lib/invictus'

const PUSHCUT_URL = 'https://api.pushcut.io/Q55plQFuQOwtrkMVnP75n/notifications/CLT%20-%20Castro'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const id = typeof payload?.transaction?.id === 'string' ? payload.transaction.id : null
  if (!id) return Response.json({ ok: true })
  // Webhooks are unsigned: re-read the status from the gateway instead of trusting the body.
  try {
    const tx = await getInvictusTransaction(id)
    const paid = isInvictusPaid(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`inv_${tx.id}`, tx.status, paid, tx.paidAt)
    if (paid) {
      const valor = (tx.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      await fetch(PUSHCUT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Venda Aprovada! 🔥', text: `Valor: ${valor}` }) }).catch(() => {})
    }
  } catch {
    console.error('[invictus] webhook could not verify transaction', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/invictus')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
