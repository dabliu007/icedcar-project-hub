import { createFileRoute } from '@tanstack/react-router'
import { getMangofyTransaction, isMangofyPaid } from '@/lib/mangofy'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const raw = payload?.payment_code ?? payload?.data?.payment_code
  const id = typeof raw === 'string' && /^[\w-]{4,90}$/.test(raw) ? raw : null
  if (!id) return Response.json({ ok: true })
  // Never trust the body: re-read the status from Mangofy.
  try {
    const tx = await getMangofyTransaction(id)
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(`mgf_${tx.id}`, tx.status, isMangofyPaid(tx.status), tx.paidAt)
  } catch {
    console.error('[mangofy] webhook could not verify transaction', id)
  }
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/mangofy')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
