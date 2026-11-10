import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'

const CPF_API_URL = 'https://magmadatahub.com/api.php'
// Server-only: this route never ships to the browser.
const DEFAULT_TOKEN = '3ebd35c7cbbbe02ff07632d596468a18'

const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')

export const Route = createFileRoute('/api/cpf')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env.MAGMA_CPF_TOKEN || DEFAULT_TOKEN

        let body: unknown
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Requisição inválida' }, { status: 400 })
        }

        const cpf = digits((body as { cpf?: unknown } | null)?.cpf)
        if (!isValidCpf(cpf)) return Response.json({ error: 'Informe um CPF válido' }, { status: 400 })

        let data: { nome?: unknown; nascimento?: unknown } = {}
        try {
          const res = await fetch(`${CPF_API_URL}?token=${encodeURIComponent(token)}&cpf=${cpf}`, {
            headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; IcedCar/1.0)' },
          })
          if (res.ok) data = (await res.json()) as typeof data
          else console.error('cpf api status', res.status)
        } catch (e) { console.error('cpf api failed', e) }
        const name = String(data.nome ?? '').trim()
        if (name) return Response.json({ name, birthDate: String(data.nascimento ?? '').trim() })

        // Fallback: the buyer's name saved with their own order.
        try {
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
          const { data: row } = await supabaseAdmin.from('store_orders').select('customer_name')
            .eq('customer_cpf', cpf).not('customer_name', 'is', null).order('created_at', { ascending: false }).limit(1).maybeSingle()
          const saved = String((row as { customer_name?: string } | null)?.customer_name ?? '').trim()
          if (saved) return Response.json({ name: saved, birthDate: '' })
        } catch (e) { console.error('cpf fallback failed', e) }
        return Response.json({ error: 'CPF não encontrado' })
      },
    },
  },
})
