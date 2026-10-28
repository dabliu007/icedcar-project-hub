import { createFileRoute } from '@tanstack/react-router'
import { getAssetPayTransaction, isAssetPayPaid } from '@/lib/assetpay'

const PUSHCUT_URL = 'https://api.pushcut.io/Q55plQFuQOwtrkMVnP75n/notifications/CLT%20-%20Castro'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const id = typeof payload?.transaction?.id === 'string' ? payload.transaction.id : typeof payload?.id === 'string' ? payload.id : null
  if (!id || !/^[\w-]{4,90}$/.test(id)) return Response.json({ ok: false }, { status: 400 })

  // The webhook is unsigned, so the status is re-read from Asset Pay with our keys.
  try {
    const tx = await getAssetPayTransaction(id)
    const paid = isAssetPayPaid(tx.status)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`asp_${tx.id}`, tx.status, paid)
    console.log('[assetpay] webhook', tx.id, tx.status)
    if (paid) {
      const valor = (tx.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      await fetch(PUSHCUT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Venda Aprovada! 🔥', text: `Valor: ${valor}` }),
      }).catch(() => console.error('[assetpay] pushcut failed', tx.id))
    }
  } catch {
    console.error('[assetpay] webhook could not verify', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/assetpay')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
