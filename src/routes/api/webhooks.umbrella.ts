import { createFileRoute } from '@tanstack/react-router'
import { getTransaction, isPaidStatus } from '@/lib/umbrella'

async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const transactionId = typeof payload?.objectId === 'string' ? payload.objectId : null
  if (!transactionId) return Response.json({ ok: false }, { status: 400 })

  // The postback is unsigned, so the status is re-read from the gateway instead of trusting the body.
  try {
    const tx = await getTransaction(transactionId)
    console.log('[umbrella] webhook', tx.id, tx.status, isPaidStatus(tx.status) ? 'paid' : 'pending')
  } catch {
    console.error('[umbrella] webhook could not verify transaction', transactionId)
  }

  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/webhooks/umbrella')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
