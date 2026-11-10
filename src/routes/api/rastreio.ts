import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'

// Returns only dates for the fixed tracking script; never personal data.
export const Route = createFileRoute('/api/rastreio')({
  server: { handlers: { POST: async ({ request }) => {
    const body = await request.json().catch(() => null) as { cpf?: string; name?: string } | null
    const cpf = String(body?.cpf ?? '').replace(/\D/g, '')
    if (!isValidCpf(cpf)) return Response.json({ error: 'CPF inválido' }, { status: 400 })
    try {
      const { lookupCpfTracking } = await import('@/lib/cpf-hash.server')
      return Response.json(await lookupCpfTracking(cpf, String(body?.name ?? '').slice(0, 120)))
    } catch { return Response.json({ purchaseAt: null, feePaidAt: null }) }
  } } },
})
