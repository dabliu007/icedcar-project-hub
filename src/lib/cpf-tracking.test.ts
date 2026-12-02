import { beforeEach, describe, expect, it, vi } from 'vitest'
const state = vi.hoisted(() => ({ queries: [] as { filters: Record<string, unknown> }[], responses: [] as unknown[] }))
vi.mock('@tanstack/react-start', () => ({ createServerOnlyFn: (fn: unknown) => fn }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => {
  const entry = { filters: {} as Record<string, unknown> }
  state.queries.push(entry)
  const query = {
    select: () => query,
    eq: (key: string, value: unknown) => { entry.filters[key] = value; return query },
    ilike: (key: string, value: unknown) => { entry.filters[key] = value; return query },
    order: () => query, limit: () => query,
    maybeSingle: async () => ({ data: state.responses.shift() ?? null }),
  }
  return query
} } }))
import { lookupOrderStatus } from './cpf-hash.server'

const row = { order_ref: 'IC123', created_at: '2026-11-10T15:00:00Z', paid_at: '2026-11-10T15:00:00Z', shipping_status: 'enviado', shipping_updated_at: '2026-11-12T12:00:00Z', tracking_code: 'AB123456789BR' }

beforeEach(() => { state.queries.length = 0; state.responses.length = 0 })
describe('rastreio pelo status real do pedido', () => {
  it('código busca só compras aprovadas e não devolve dados do comprador', async () => {
    state.responses.push(row)
    const result = await lookupOrderStatus({ code: 'ab123456789br' })
    expect(state.queries[0].filters).toEqual({ kind: 'produto', status: 'paid', tracking_code: 'AB123456789BR' })
    expect(result).toEqual({ orderRef: 'IC123', purchaseAt: Date.parse(row.paid_at), shippingStatus: 'enviado', shippingUpdatedAt: Date.parse(row.shipping_updated_at), trackingCode: 'AB123456789BR' })
  })
  it('referência gerada automaticamente não é consultada nem exibida', async () => {
    expect(await lookupOrderStatus({ code: 'BR3719314001A' })).toBeNull()
    expect(state.queries).toHaveLength(0)
    state.responses.push({ ...row, shipping_status: '', tracking_code: 'BR3719314001A' })
    const result = await lookupOrderStatus({ cpf: '52998224725' })
    expect(result?.trackingCode).toBe('')
    expect(result?.shippingStatus).toBe('aguardando')
  })
  it('CPF usa o hash e só compras aprovadas', async () => {
    state.responses.push(row)
    await lookupOrderStatus({ cpf: '529.982.247-25' })
    expect(state.queries[0].filters.status).toBe('paid')
    expect(typeof state.queries[0].filters.cpf_hash).toBe('string')
  })
})
