import { afterEach, expect, it, vi } from 'vitest'
const send = vi.hoisted(() => vi.fn())
vi.mock('./email-templates/send-email', () => ({ sendTemplateEmail: send }))
import { notifyOrder } from './order-email.server'
import type { Database } from '@/integrations/supabase/types'
type Order = Database['public']['Tables']['store_orders']['Row']
const order: Order = { meta_context: null, pix_parts_count: 1, click_captured_at: null, google_conversion_status: 'pending', google_conversion_sent_at: null, google_conversion_error: null, google_conversion_attempts: 0, google_conversion_next_at: null, google_conversion_results: {}, ad_collection_permission: null, ad_consent_id: null, cpf_hash: null, customer_cpf: null, tracking_stage: null, tracking_stage_at: null, ad_conversion_permission: null, kind: 'produto', pix_code: null, pix_copied_at: null, pix_copy_count: 0, id: 'test', transaction_id: 'asp_test', order_ref: 'ICTEST', customer_name: 'Cliente Teste', email: 'test@example.com', phone: '11999999999', amount: 198.09, status: 'paid', provider_status: 'paid', paid_at: '2026-10-29T01:00:00Z', created_at: '2026-10-29T00:00:00Z', shipping_status: 'enviado', shipping_updated_at: null, tracking_code: 'TEST123', session_id: null, address: {}, tracking: {}, items: [{ title: 'Cooler', quantity: 1 }] }
afterEach(() => vi.resetAllMocks())
it('uses persisted customer and real amount with a transaction-stable send key', async () => {
  send.mockResolvedValue({ sent: true })
  await notifyOrder('order-confirmed', order)
  await notifyOrder('order-confirmed', order)
  expect(send).toHaveBeenNthCalledWith(1, 'order-confirmed', 'test@example.com', { idempotencyKey: 'order-confirmed:asp_test', templateData: { name: 'Cliente Teste', orderRef: 'ICTEST', amount: 198.09, trackingCode: 'TEST123', items: [{ title: 'Cooler', quantity: 1 }] } })
  expect(send.mock.calls[1]?.[2].idempotencyKey).toBe('order-confirmed:asp_test')
})
it('does not send confirmed or shipping notices for unpaid orders', async () => {
  for (const event of ['order-confirmed', 'order-shipped', 'order-completed'] as const) await notifyOrder(event, { ...order, status: 'pending' })
  expect(send).not.toHaveBeenCalled()
})
it('sends shipped only in shipping stages and completed only when delivered', async () => {
  await notifyOrder('order-shipped', { ...order, shipping_status: 'producao' })
  await notifyOrder('order-completed', order)
  expect(send).not.toHaveBeenCalled()
  send.mockResolvedValue({ sent: true })
  await notifyOrder('order-completed', { ...order, shipping_status: 'entregue' })
  expect(send).toHaveBeenCalledOnce()
})
it('does not retry suppressed recipients and contains delivery failures', async () => {
  send.mockResolvedValueOnce({ sent: false, reason: 'recipient_suppressed' })
  expect(await notifyOrder('order-created', order)).toEqual({ sent: false, reason: 'recipient_suppressed' })
  send.mockRejectedValueOnce({ code: 'domain_not_verified' })
  expect(await notifyOrder('order-confirmed', order)).toEqual({ sent: false, reason: 'domain_not_verified' })
  expect(send).toHaveBeenCalledTimes(2)
})