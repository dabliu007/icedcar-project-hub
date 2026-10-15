import { createFileRoute } from '@tanstack/react-router'
import { getCodefyTransaction } from '@/lib/codefy'
import { getTransaction, isPaidStatus } from '@/lib/umbrella'
import { getAssetPayTransaction, isAssetPayPaid } from '@/lib/assetpay'

async function GET(_request: Request, params: { id: string }) {
  const { id } = params
  if (!/^[\w-]{6,90}$/.test(id)) return Response.json({ error: 'ID inválido' }, { status: 400 })

  try {
    if (id.startsWith('asp_')) {
      const tx = await getAssetPayTransaction(id.slice(4))
      return Response.json({ status: tx.status, paid: isAssetPayPaid(tx.status), paidAt: null })
    }
    if (id.startsWith('umb_')) {
      const tx = await getTransaction(id.slice(4))
      return Response.json({ status: tx.status, paid: isPaidStatus(tx.status), paidAt: tx.paidAt })
    }
    const tx = await getCodefyTransaction(id.replace(/^cfy_/, ''))
    return Response.json({
      status: tx.status,
      paid: String(tx.status).toLowerCase() === 'paid',
      paidAt: tx.paid_at ?? null,
    })
  } catch {
    return Response.json({ error: 'Não foi possível consultar o pagamento' }, { status: 502 })
  }
}

export const Route = createFileRoute('/api/pix/$id')({
  server: { handlers: { GET: ({ request, params }) => GET(request, params) } },
})
