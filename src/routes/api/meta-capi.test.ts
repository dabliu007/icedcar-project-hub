import { afterEach, expect, it, vi } from 'vitest'
import { AD_NOTICE_VERSION } from '@/lib/google-ad-consent-shared'

vi.mock('@/lib/google-ad-consent.server', () => ({ readAdConsent: async () => ({ id: 'test-consent', allowed: true, explicit_choice: true, country: 'BR', notice_version: AD_NOTICE_VERSION }) }))

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('sends the server event to Facebook pixel 4833457390311467 with its browser event ID', async () => {
  vi.stubEnv('META_CAPI_TOKEN', 'synthetic-test-credential')
  const fetchMock = vi.fn(async () => Response.json({ events_received: 1 }))
  vi.stubGlobal('fetch', fetchMock)
  const { Route } = await import('./meta-capi')
  const config = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  const response = await config.server.handlers.POST({ request: new Request('https://icedcar.com.br/api/meta-capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin: 'https://icedcar.com.br', 'cf-ipcountry': 'BR', 'cf-connecting-ip': '192.0.2.1', 'user-agent': 'CAPI regression test' },
    body: JSON.stringify({ event_name: 'InitiateCheckout', event_id: 'checkout-example', event_source_url: 'https://icedcar.com.br/checkout', custom_data: { value: 197, currency: 'BRL' } }),
  }) })
  expect(await response.json()).toEqual({ events_received: 1 })
  const [url, options] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
  expect(new URL(url).pathname).toBe('/v21.0/4833457390311467/events')
  const payload = JSON.parse(String(options.body))
  expect(payload.data[0].event_id).toBe('checkout-example')
  expect(payload.partner_agent).toBe('lovable')
})