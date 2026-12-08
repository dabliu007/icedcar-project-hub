import { createFileRoute } from '@tanstack/react-router'
import { matchesDeclaredType } from '@/lib/receipt-file'

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }
const MAX_BYTES = 8 * 1024 * 1024
const MAX_PER_ORDER = 3
const clean = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.replace(/[<>]/g, '').trim().slice(0, max) : '')
const json = (body: unknown, status = 200) => Response.json(body, { status })

// Public upload: customers send the payment receipt after buying. Only files are accepted, never read back here.
export const Route = createFileRoute('/api/receipts')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let form: FormData
        try { form = await request.formData() } catch { return json({ error: 'Envio inválido.' }, 400) }
        const orderRef = clean(form.get('order_ref'), 40).toUpperCase().replace(/[^A-Z0-9-]/g, '')
        const name = clean(form.get('name'), 120)
        const contact = clean(form.get('contact'), 120)
        const file = form.get('file')
        if (!orderRef || orderRef.length < 4) return json({ error: 'Informe o número do pedido.' }, 400)
        if (!(file instanceof File) || !TYPES[file.type]) return json({ error: 'Envie uma foto (JPG, PNG, WEBP) ou PDF.' }, 400)
        if (file.size === 0 || file.size > MAX_BYTES) return json({ error: 'O arquivo deve ter até 8 MB.' }, 400)
        const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())
        if (!matchesDeclaredType(head, file.type)) return json({ error: 'Envie uma foto (JPG, PNG, WEBP) ou PDF.' }, 400)
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
        // Só aceita comprovante de pedido que existe: impede encher o armazenamento com números inventados.
        const { data: order, error: orderError } = await supabaseAdmin.from('store_orders').select('id').eq('order_ref', orderRef).limit(1).maybeSingle()
        if (orderError) return json({ error: 'Não foi possível enviar agora. Tente novamente.' }, 500)
        if (!order) return json({ error: 'Não encontramos esse pedido. Confira o número no e-mail da compra.' }, 404)
        const { count } = await supabaseAdmin.from('store_receipts').select('id', { count: 'exact', head: true }).eq('order_ref', orderRef)
        if ((count ?? 0) >= MAX_PER_ORDER) return json({ error: 'Já recebemos os comprovantes deste pedido.' }, 429)
        const path = `${orderRef}/${crypto.randomUUID()}.${TYPES[file.type]}`
        const up = await supabaseAdmin.storage.from('store-receipts').upload(path, file, { contentType: file.type })
        if (up.error) return json({ error: 'Não foi possível enviar agora. Tente novamente.' }, 500)
        const { error } = await supabaseAdmin.from('store_receipts').insert({ order_ref: orderRef, customer_name: name, contact, file_path: path, file_type: file.type })
        if (error) { await supabaseAdmin.storage.from('store-receipts').remove([path]); return json({ error: 'Não foi possível enviar agora. Tente novamente.' }, 500) }
        return json({ ok: true })
      },
    },
  },
})
