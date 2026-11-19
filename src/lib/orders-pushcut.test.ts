import { afterEach, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  notify: vi.fn(),
  fetch: vi.fn(async (_url: string, _init: { body?: string }) => ({ ok: true })),
  changed: [] as unknown,
  row: null as unknown,
}))
vi.mock('./order-email.server', () => ({ notifyOrder: state.notify }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => {
  const query = {
    select: (...args: unknown[]) => args[0] === 'amount, kind'
      ? { then: (resolve: (v: unknown) => void) => resolve({ data: state.changed, error: null }) }
      : query,
    eq: () => query,
    neq: () => query,
    maybeSingle: async () => ({ data: state.row, error: null }),
    then: (resolve: (v: unknown) => void) => resolve({ error: null }),
  }
  return { ...query, update: () => query, upsert: () => query }
} } }))

import { updateStorePayment } from './orders.server'

const PUSHCUT_URL = 'https://api.pushcut.io/Q55plQFuQOwtrkMVnP75n/notifications/CLT%20-%20Castro'

vi.stubGlobal('fetch', state.fetch)

afterEach(() => {
  state.fetch.mockClear()
  state.notify.mockClear()
  state.changed = []
  state.row = null
})

const pushcutBody = () => JSON.parse(String(state.fetch.mock.calls[0][1].body))
const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

it('notifies Pushcut once when a sale is approved', async () => {
  state.changed = [{ amount: 147, kind: 'compra' }]
  await updateStorePayment('umb_test', 'paid', true)
  expect(state.fetch).toHaveBeenCalledTimes(1)
  expect(state.fetch.mock.calls[0][0]).toBe(PUSHCUT_URL)
  expect(pushcutBody()).toEqual({ title: 'Venda Aprovada! 🔥', text: `Valor: ${brl(147)}` })
})

it('marks the customs fee in the alert', async () => {
  state.changed = [{ amount: 98, kind: 'taxa' }]
  await updateStorePayment('umb_taxa', 'paid', true)
  expect(pushcutBody()).toEqual({ title: 'Venda Aprovada! 🔥', text: `Valor: ${brl(98)} (Taxa alfandegária)` })
})

it('does not notify when a replayed webhook changes no order', async () => {
  state.changed = []
  await updateStorePayment('umb_test', 'paid', true)
  expect(state.fetch).not.toHaveBeenCalled()
})

it('does not notify while the sale is still unpaid', async () => {
  state.changed = [{ amount: 147, kind: 'compra' }]
  await updateStorePayment('umb_test', 'pending', false)
  expect(state.fetch).not.toHaveBeenCalled()
})

it('keeps Pushcut silent for Mangofy sales', async () => {
  state.changed = [{ amount: 197, kind: 'compra' }]
  await updateStorePayment('mgf_test', 'paid', true)
  expect(state.fetch).not.toHaveBeenCalled()
})

it('keeps Pushcut silent for Codefy sales', async () => {
  state.changed = [{ amount: 197, kind: 'compra' }]
  await updateStorePayment('cfy_test', 'paid', true)
  expect(state.fetch).not.toHaveBeenCalled()
})

it('still notifies for every other gateway', async () => {
  state.changed = [{ amount: 197, kind: 'compra' }]
  await updateStorePayment('unp_test', 'paid', true)
  expect(state.fetch).toHaveBeenCalledTimes(1)
  expect(state.fetch.mock.calls[0][0]).toBe(PUSHCUT_URL)
})
