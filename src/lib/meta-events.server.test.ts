import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AD_NOTICE_VERSION } from './google-ad-consent-shared'

vi.mock('@tanstack/react-start', () => ({ createServerOnlyFn: (fn: unknown) => fn }))
const db = vi.hoisted(() => ({ order: {} as Record<string, unknown>, consent: {} as Record<string, unknown>, ledger: null as Record<string, unknown> | null }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: (table: string) => {
  let patch: Record<string, unknown> | null = null
  let insertion: Record<string, unknown> | null = null
  const excluded: unknown[] = []
  const chain: Record<string, unknown> = {}
  const finish = () => {
    if (table === 'store_orders') return { data: db.order }
    if (table === 'store_ad_consent') return { data: db.consent }
    if (insertion && !db.ledger) db.ledger = { status: 'pending', attempts: 0, first_attempt_at: null, ...insertion }
    if (patch) {
      if (excluded.includes(db.ledger?.['status'])) return { data: null }
      if (patch['status'] === 'sending' && db.ledger?.['status'] === 'sending') return { data: null }
      db.ledger = { ...db.ledger, ...patch }
    }
    return { data: db.ledger }
  }
  for (const method of ['select', 'eq', 'match', 'or']) chain[method] = () => chain
  chain['neq'] = (_key: string, value: unknown) => { excluded.push(value); return chain }
  chain['upsert'] = (value: Record<string, unknown>) => { insertion = value; return chain }
  chain['update'] = (value: Record<string, unknown>) => { patch = value; return chain }
  chain['maybeSingle'] = async () => finish()
  chain['then'] = (resolve: (value: unknown) => unknown) => Promise.resolve(finish()).then(resolve)
  return chain
} } }))

beforeEach(() => {
  vi.stubEnv('META_ICEDCAR_CAPI_TOKEN', 'synthetic-test-credential')
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ events_received: 1 })))
  const permission = { allowed: true, explicit: true, country: 'BR', notice_version: AD_NOTICE_VERSION }
  db.order = { id: 'test-order', order_ref: 'ICTEST123', status: 'paid', kind: 'produto', amount: 399.99, paid_at: new Date(Date.now() - 10000).toISOString(), ad_consent_id: 'test-consent', ad_collection_permission: permission, ad_conversion_permission: permission, meta_context: { client_user_agent: 'Test browser', client_ip_address: '192.0.2.1' } }
  db.consent = { allowed: true, explicit_choice: true, country: 'BR', notice_version: AD_NOTICE_VERSION }
  db.ledger = null
})

describe('CAPI Compra confirmada', () => {
  it('reenvio de webhook e retorno ao site enviam uma única Compra', async () => {
    const { sendMetaPurchase } = await import('./meta-events.server')
    await sendMetaPurchase('ICTEST123')
    await sendMetaPurchase('ICTEST123', 'test-consent')
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(db.ledger?.['status']).toBe('sent')
    const options = vi.mocked(fetch).mock.calls[0]?.[1]
    const payload = JSON.parse(String(options?.body))
    expect(payload.data[0].event_id).toBe('purchase-ICTEST123')
    expect(payload.data[0].custom_data.value).toBe(399.99)
  })
  it('bloqueia a venda após retirada e não a reproduz após nova aceitação', async () => {
    const { sendMetaPurchase } = await import('./meta-events.server')
    db.consent['allowed'] = false
    await sendMetaPurchase('ICTEST123')
    db.consent['allowed'] = true
    await sendMetaPurchase('ICTEST123')
    expect(fetch).not.toHaveBeenCalled()
    expect(db.ledger?.['status']).toBe('skipped')
  })
  it('não envia pedidos pendentes nem entrega confirmação para outro visitante', async () => {
    const { sendMetaPurchase } = await import('./meta-events.server')
    expect(await sendMetaPurchase('ICTEST123', 'other-consent')).toBeNull()
    db.order['status'] = 'pending'
    expect(await sendMetaPurchase('ICTEST123')).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })
  it('mantém o ID e horário original ao repetir uma falha de envio', async () => {
    const { sendMetaPurchase } = await import('./meta-events.server')
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ error: { code: 2 } }, { status: 500 }))
    await sendMetaPurchase('ICTEST123')
    await sendMetaPurchase('ICTEST123')
    const first = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body))
    const second = JSON.parse(String(vi.mocked(fetch).mock.calls[1]?.[1]?.body))
    expect(second.data[0].event_id).toBe(first.data[0].event_id)
    expect(second.data[0].event_time).toBe(first.data[0].event_time)
    expect(db.ledger?.['status']).toBe('sent')
  })
})