import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const schema = z.object({ choice: z.enum(['accept', 'reject', 'default']), optOut: z.boolean().default(false), regionBlocked: z.boolean().default(true) }).strict()
export const Route = createFileRoute('/api/public/ad-consent')({
  server: { handlers: {
    GET: async ({ request }) => {
      const { readAdConsent, serverAdCountry } = await import('@/lib/google-ad-consent.server')
      try {
        const row = await readAdConsent(request)
        return Response.json({ allowed: row?.allowed ?? false, explicit: row?.explicit_choice ?? false, country: serverAdCountry(request), notice_version: row?.notice_version ?? null }, { headers: { 'Cache-Control': 'no-store' } })
      } catch { return Response.json({ error: 'Não foi possível consultar sua escolha.' }, { status: 503 }) }
    },
    POST: async ({ request }) => {
      if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 })
      const parsed = schema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) return new Response('Invalid choice', { status: 400 })
      try {
        const { saveAdConsent } = await import('@/lib/google-ad-consent.server')
        const result = await saveAdConsent(request, parsed.data.choice, parsed.data.optOut, parsed.data.regionBlocked)
        return Response.json(result.state, { headers: { 'Set-Cookie': result.cookie, 'Cache-Control': 'no-store' } })
      } catch { return Response.json({ error: 'Não foi possível salvar sua escolha.' }, { status: 503 }) }
    },
  } },
})