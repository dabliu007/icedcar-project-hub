import { beforeEach, describe, expect, it, vi } from 'vitest'
const state = vi.hoisted(() => ({ queries: [] as { filters: Record<string, unknown>; rows: unknown[] }[], responses: [] as unknown[] }))
vi.mock('@tanstack/react-start', () => ({ createServerOnlyFn: (fn: unknown) => fn }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => {
  const entry = { filters: {} as Record<string, unknown>, rows: [] as unknown[] }
  state.queries.push(entry)
  const query = {
    select: () => query,
    eq: (key: string, value: unknown) => { entry.filters[key] = value; return query },
    ilike: (key: string, value: unknown) => { entry.filters[key] = value; return query },
    is: (key: string, value: unknown) => { entry.filters[key] = value; return query },
    order: () => query, limit: () => query,
    maybeSingle: async () => ({ data: state.responses.shift() ?? null }),
  }
  return query
} } }))
import { lookupCpfTracking, lookupTrackingCode } from './cpf-hash.server'

beforeEach(() => { state.queries.length = 0; state.responses.length = 0 })
describe('rastreio vinculado a compras aprovadas', () => {
  it('código segue o próprio pedido mesmo se o comprador tiver outro pedido mais recente', async () => {
    state.responses.push({ created_at: '2026-11-10T15:00:00Z', paid_at: '2026-11-10T15:00:00Z', tracking_stage: null, tracking_stage_at: null, tracking_code: 'BR3719314001A' }, { paid_at: '2026-11-13T18:00:00Z' })
    const result = await lookupCpfTracking('52998224725', 'Maria Souza', 'BR3719314001A')
    expect(state.queries[0].filters).toEqual({ kind: 'produto', status: 'paid', tracking_code: 'BR3719314001A' })
    expect(result.purchaseAt).toBe(Date.parse('2026-11-10T15:00:00Z'))
    expect(result.feePaidAt).toBe(Date.parse('2026-11-13T18:00:00Z'))
    expect(result.trackingCode).toBe('BR3719314001A')
  })
  it('CPF só considera compras aprovadas e preserva etapa manual', async () => {
    state.responses.push({ paid_at: '2026-11-10T15:00:00Z', tracking_stage: 4, tracking_stage_at: '2026-11-15T03:00:00Z', tracking_code: 'BR3719314002A' }, null)
    const result = await lookupCpfTracking('52998224725')
    expect(state.queries[0].filters.status).toBe('paid')
    expect(state.queries[0].filters.kind).toBe('produto')
    expect(result.stage).toBe(4)
  })
  it('código de pedido antigo funciona mesmo sem CPF salvo', async () => {
    state.responses.push({ customer_cpf: null, customer_name: 'Maria Souza', tracking_code: 'BR3719314001A' })
    expect(await lookupTrackingCode('br3719314001a')).toEqual({ cpf: '', name: 'Maria Souza', trackingCode: 'BR3719314001A' })
    expect(state.queries[0].filters.status).toBe('paid')
  })
})