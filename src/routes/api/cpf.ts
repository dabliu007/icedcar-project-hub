import { createFileRoute } from '@tanstack/react-router'
import { isValidCpf } from '@/lib/checkout'

const CPF_API_URL = 'https://api.zipcardx.online/api/v1/consult'

const digits = (value: unknown) => String(value ?? '').replace(/\D/g, '')

export const Route = createFileRoute('/api/cpf')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env.CPF_API_TOKEN
        if (!token) return Response.json({ error: 'Consulta não configurada' }, { status: 500 })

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
          res = await fetch(`${CPF_API_URL}/${cpf}`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
          })
        } catch {
          return Response.json({ error: 'Não foi possível consultar o pedido agora' }, { status: 502 })
        }

        if (!res.ok) {
          return Response.json({ error: 'CPF não encontrado' }, { status: res.status === 404 ? 404 : 502 })
        }

        const data = (await res.json()) as { NOME?: unknown; NASC?: unknown }
        const name = String(data.NOME ?? '').trim()
        const birthDate = String(data.NASC ?? '').trim()
        if (!name) return Response.json({ error: 'CPF não encontrado' }, { status: 404 })

        return Response.json({ name, birthDate })
      },
    },
  },
})
