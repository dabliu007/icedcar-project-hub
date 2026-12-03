import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AD_NOTICE_VERSION } from '@/lib/google-ad-consent-shared'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const mocks = vi.hoisted(() => ({ allowed: true, purchase: vi.fn() }))
vi.mock('@/lib/google-ad-consent.server', () => ({ readAdConsent: async () => ({ id: 'consent-test', allowed: mocks.allowed, explicit_choice: true, country: 'BR', notice_version: AD_NOTICE_VERSION }) }))
vi.mock('@/lib/meta-events.server', () => ({ sendMetaPurchase: mocks.purchase, captureMetaContext: () => ({ client_user_agent: 'Test browser', client_ip_address: '192.0.2.1' }) }))

beforeEach(() => {
  mocks.allowed = true
  mocks.purchase.mockReset()
  vi.stubEnv('META_ICEDCAR_CAPI_TOKEN', 'synthetic-test-credential')
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ events_received: 1 })))
})

async function send(eventName = 'AddToCart', origin = 'https://icedcar.com.br', gpc = '0') {
  const { Route } = await import('./meta-events')
  const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  return route.server.handlers.POST({ request: new Request('https://icedcar.com.br/api/public/meta-events', { method: 'POST', headers: { origin, 'sec-gpc': gpc }, body: JSON.stringify({ event_name: eventName, event_id: 'event-test', event_source_url: 'https://icedcar.com.br/checkout?email=private', order_ref: 'ICTEST123', custom_data: { value: 197, currency: 'BRL', content_name: 'Placa nome privado' } }) }) })
}

describe('CAPI do novo pixel', () => {
  it('envia evento autorizado com o mesmo ID e sem dados pessoais na URL', async () => {
    expect(await (await send()).json()).toEqual({ ok: true, status: 200, code: null })
    const call = vi.mocked(fetch).mock.calls[0]
    expect(call?.[0]).toBe('https://graph.facebook.com/v21.0/1716654070024141/events')
    const payload = JSON.parse(String(call?.[1]?.body))
    expect(payload.data[0].event_id).toBe('event-test')
    expect(payload.data[0].event_source_url).toBe('https://icedcar.com.br/checkout')
    expect(payload.data[0].custom_data).toEqual({ value: 197, currency: 'BRL' })
    expect(payload.partner_agent).toBe('lovable')
  })
  it('não envia eventos recusados ou com Global Privacy Control', async () => {
    mocks.allowed = false
    expect(await (await send()).json()).toEqual({ skipped: true })
    mocks.allowed = true
    expect(await (await send('AddToCart', 'https://icedcar.com.br', '1')).json()).toEqual({ skipped: true })
    expect(fetch).not.toHaveBeenCalled()
  })
  it('não aceita eventos de outra origem', async () => {
    expect((await send('AddToCart', 'https://other.example')).status).toBe(403)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('Compra usa apenas valor e confirmação do pedido persistido', async () => {
    mocks.purchase.mockResolvedValue({ sent: true, event: { event_id: 'purchase-ICTEST123', custom_data: { value: 399.99, currency: 'BRL' } } })
    const response = await send('Purchase')
    expect(await response.json()).toEqual({ verified: true, event_id: 'purchase-ICTEST123', custom_data: { value: 399.99, currency: 'BRL' }, sent: true })
    expect(mocks.purchase).toHaveBeenCalledWith('ICTEST123', 'consent-test')
    mocks.purchase.mockResolvedValue(null)
    expect(await (await send('Purchase')).json()).toEqual({ skipped: true })
  })
})