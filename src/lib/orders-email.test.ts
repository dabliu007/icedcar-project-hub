import { expect, it, vi } from 'vitest'
const state = vi.hoisted(() => ({ notify: vi.fn(), row: { transaction_id: 'asp_event', status: 'paid', email: 'test@example.com' }, upsert: vi.fn(), update: vi.fn() }))
vi.mock('./order-email.server', () => ({ notifyOrder: state.notify }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => {
  const query = { select: () => query, eq: () => query, neq: () => query, maybeSingle: async () => ({ data: state.row, error: null }), then: (resolve: (v: unknown) => void) => resolve({ error: null }) }
  return { ...query, upsert: (...args: unknown[]) => { state.upsert(...args); return query }, update: (...args: unknown[]) => { state.update(...args); return query } }
} } }))
import { saveStoreOrder, updateStorePayment } from './orders.server'
it('sends order-created only from persisted order data and confirms only after verified payment', async () => {
  await saveStoreOrder({ transaction_id: 'asp_event', order_ref: 'ICTEST', customer_name: 'Teste', email: 'test@example.com', phone: '11999999999', amount: 198.09 })
  expect(state.notify).toHaveBeenCalledWith('order-created', state.row)
  state.notify.mockClear()
  await updateStorePayment('asp_event', 'pending', false)
  expect(state.notify).not.toHaveBeenCalled()
  await updateStorePayment('asp_event', 'paid', true)
  expect(state.notify).toHaveBeenCalledWith('order-confirmed', state.row)
})