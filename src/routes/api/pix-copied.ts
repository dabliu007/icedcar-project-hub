import { createFileRoute } from '@tanstack/react-router'

/** Registra que o cliente copiou o código Pix copia e cola (só data e contagem; nada sensível). */
async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const id = typeof body?.transactionId === 'string' ? body.transactionId : ''
  if (!/^[a-z]{3}_[\w-]{4,80}$/i.test(id)) return Response.json({ ok: false }, { status: 400 })
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data } = await supabaseAdmin.from('store_orders').select('id,pix_copied_at,pix_copy_count').eq('transaction_id', id).maybeSingle()
  if (!data) return Response.json({ ok: false }, { status: 404 })
  if (data.pix_copy_count >= 50) return Response.json({ ok: true })
  await supabaseAdmin.from('store_orders').update({ pix_copied_at: data.pix_copied_at ?? new Date().toISOString(), pix_copy_count: data.pix_copy_count + 1 }).eq('id', data.id)
  return Response.json({ ok: true })
}

export const Route = createFileRoute('/api/pix-copied')({
  server: { handlers: { POST: ({ request }) => POST(request) } },
})
