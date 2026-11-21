import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ create: vi.fn(), insert: vi.fn() }))
vi.mock('./masterfy.server', () => ({ createMasterfyPix: mocks.create }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => ({ insert: mocks.insert }) } }))
import { buildMasterfySplitInputs, createMasterfySplitPix, MasterfyPartialCreationError } from './masterfy-split.server'
import type { MasterfyPixInput } from './masterfy.server'
const input: MasterfyPixInput = { amountCents: 39900, shippingFeeCents: 2800, orderRef: 'ICTEST', ip: '203.0.113.1',
  customer: { name: 'Teste Integração', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725' },
  items: [{ title: 'Cooler', unitPriceCents: 37100, quantity: 1 }], tracking: { utm_source: 'google' },
  address: { zipCode: '01310100', street: 'Avenida Paulista', number: '100', complement: '', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP' } }
beforeEach(() => {
  mocks.insert.mockResolvedValue({ error: null })
  mocks.create.mockImplementation(async (p: MasterfyPixInput) => ({ id: p.orderRef, amount: p.amountCents, status: 'PENDING', data: { copypaste: `test-pix-${p.orderRef}` } }))
})
afterEach(() => vi.resetAllMocks())
it('allocates the original product and freight exactly once across R$ 399 of Pix, largest part first', () => {
  const parts = buildMasterfySplitInputs(input)
  expect(parts.map(p => p.amountCents)).toEqual([25000, 14900])
  expect(parts.reduce((n, p) => n + p.shippingFeeCents, 0)).toBe(2800)
  expect(parts.reduce((n, p) => n + p.items.reduce((s, item) => s + item.quantity * item.unitPriceCents, 0), 0)).toBe(37100)
  for (const part of parts) expect(part.items.reduce((n, p) => n + p.unitPriceCents * p.quantity, 0) + part.shippingFeeCents).toBe(part.amountCents)
  expect(parts.map(p => p.orderRef)).toEqual(['ICTEST-P1', 'ICTEST-P2'])
})
it('saves one parent order and exposes both codes only after both charges are stored', async () => {
  const persist = vi.fn()
  const charge = await createMasterfySplitPix(input, persist)
  expect(persist).toHaveBeenCalledOnce()
  expect(persist).toHaveBeenCalledWith('mfy_ICTEST-P1', 'PENDING', '', 2)
  expect(charge.amount).toBe(399)
  expect(charge.parts.map(p => p.amount)).toEqual([250, 149])
  expect(mocks.insert).toHaveBeenCalledTimes(2)
})
it('prevents full-value fallback when a second charge fails after the first was created', async () => {
  mocks.create.mockResolvedValueOnce({ id: 'first', amount: 25000, data: { copypaste: 'test-only' } }).mockRejectedValueOnce(new Error('provider unavailable'))
  await expect(createMasterfySplitPix(input, vi.fn())).rejects.toBeInstanceOf(MasterfyPartialCreationError)
  expect(mocks.create).toHaveBeenCalledTimes(2)
})