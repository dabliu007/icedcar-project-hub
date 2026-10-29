import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { UTM_KEYS } from '@/lib/utm'
const schema = z.object({ visible: z.boolean().default(true), eventAt: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(), id: z.string().uuid(), page: z.string().max(180).regex(/^\/[a-zA-Z0-9_\-/]*$/), device: z.enum(['mobile', 'desktop']), cart: z.array(z.object({ title: z.string().max(200), description: z.string().max(500), price: z.number().min(0).max(10000), quantity: z.number().int().min(1).max(10) })).max(10).optional(), cartTotal: z.number().min(0).max(100000).optional(), step: z.number().int().min(0).max(3).optional(), tracking: z.record(z.string().max(300)).refine(t => Object.keys(t).length <= 20).optional(), customer: z.object({ name: z.string().max(120), email: z.string().max(120), phone: z.string().max(25), step: z.number().int().min(0).max(3) }).optional() })
export const Route = createFileRoute('/api/store-presence')({ server: { handlers: { POST: async ({ request }) => {
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 })
  const input = schema.safeParse(await request.json().catch(() => null))
  if (!input.success) return new Response('Invalid input', { status: 400 })
  const { data } = input
  if (data.page.startsWith('/admin') || data.page.startsWith('/auth')) return new Response(null, { status: 204 })
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  if (!data.visible) {
    const { error } = await supabaseAdmin.from('store_sessions').update({ is_visible: false, presence_event_at: data.eventAt ?? Date.now() }).eq('id', data.id).eq('page', data.page)
    return new Response(null, { status: error ? 503 : 204 })
  }
  const tracking = data.tracking ? Object.fromEntries(Object.entries(data.tracking).filter(([key]) => [...UTM_KEYS, 'landing_page', 'referrer', 'origem'].includes(key))) : undefined
  const { error } = await supabaseAdmin.from('store_sessions').upsert({ id: data.id, is_visible: true, presence_event_at: data.eventAt ?? Date.now(), page: data.page, device: data.device, ...(data.cart ? { cart: data.cart } : {}), ...(data.cartTotal !== undefined ? { cart_total: data.cartTotal } : {}), ...(tracking ? { tracking } : {}), ...(data.step !== undefined ? { checkout_step: data.step } : {}), last_seen: new Date().toISOString(), city: request.headers.get('cf-ipcity')?.slice(0,80) ?? '', country: request.headers.get('cf-ipcountry')?.slice(0,2) ?? '', ...(data.customer ? { customer_name: data.customer.name, email: data.customer.email, phone: data.customer.phone, checkout_step: data.customer.step } : {}) })
  return new Response(null, { status: error ? 503 : 204 })
} } } })