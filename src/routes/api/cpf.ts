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

        let res: Response
        try {
          res = await fetch(`${CPF_API_URL}?token=${encodeURIComponent(token)}&cpf=${cpf}`)
        } catch {
          return Response.json({ error: 'Não foi possível consultar o pedido agora' })
        }
        if (!res.ok) {
          return Response.json({ error: 'Não foi possível consultar seu pedido agora. Tente novamente em instantes.' })
        }

        let data: { nome?: unknown; nascimento?: unknown } = {}
        try {
          data = (await res.json()) as typeof data
        } catch {
          return Response.json({ error: 'CPF não encontrado' })
        }
        const name = String(data.nome ?? '').trim()
        const birthDate = String(data.nascimento ?? '').trim()
        if (!name) return Response.json({ error: 'CPF não encontrado' })

        return Response.json({ name, birthDate })
      },
    },
  },
})
