import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'

// Real order status by CPF or carrier tracking code. Responds with shipping data only, never buyer data.
export const Route = createFileRoute('/api/rastreio')({
  server: { handlers: { POST: async ({ request }) => {
    const body = await request.json().catch(() => null) as { cpf?: string; code?: string } | null
    const { lookupOrderStatus } = await import('@/lib/cpf-hash.server')
    if (body?.code) {
      const found = await lookupOrderStatus({ code: String(body.code) }).catch(() => null)
      return found ? Response.json(found) : Response.json({ error: 'Código não encontrado' }, { status: 404 })
    }
    const cpf = String(body?.cpf ?? '').replace(/\D/g, '')
    if (!isValidCpf(cpf)) return Response.json({ error: 'CPF inválido' }, { status: 400 })
    const found = await lookupOrderStatus({ cpf }).catch(() => null)
    return found ? Response.json(found) : Response.json({ error: 'Pedido não encontrado' }, { status: 404 })
  } } },
})
