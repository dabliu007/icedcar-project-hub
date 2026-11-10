import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'

// CPF lookups return only tracking dates; a valid tracking code returns its own order's buyer CPF/name so the fee flow can continue.
export const Route = createFileRoute('/api/rastreio')({
  server: { handlers: { POST: async ({ request }) => {
    const body = await request.json().catch(() => null) as { cpf?: string; name?: string; code?: string } | null
    if (body?.code) {
      const { lookupTrackingCode } = await import('@/lib/cpf-hash.server')
      const found = await lookupTrackingCode(String(body.code)).catch(() => null)
      return found ? Response.json(found) : Response.json({ error: 'Código não encontrado' }, { status: 404 })
    }
    const cpf = String(body?.cpf ?? '').replace(/\D/g, '')
    if (!isValidCpf(cpf)) return Response.json({ error: 'CPF inválido' }, { status: 400 })
    try {
      const { lookupCpfTracking } = await import('@/lib/cpf-hash.server')
      return Response.json(await lookupCpfTracking(cpf, String(body?.name ?? '').slice(0, 120)))
    } catch { return Response.json({ purchaseAt: null, feePaidAt: null }) }
  } } },
})
