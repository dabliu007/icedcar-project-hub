import { afterEach, expect, it, vi } from 'vitest'
import { createCodefyPix } from './codefy'
vi.mock('./gateway-settings.server', () => ({ resolveCredentials: vi.fn().mockResolvedValue(undefined), rememberCredentials: vi.fn() }))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('sends validated tracking as top-level fields without allowing payment overrides', async () => {
  vi.stubEnv('CODEFY_PUBLIC_KEY', 'test-public')
  vi.stubEnv('CODEFY_SECRET_KEY', 'test-secret')
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ transaction: { id: 'test' } }) })
  vi.stubGlobal('fetch', fetchMock)
  await createCodefyPix({
    amount: 97, description: 'Test', originUrl: 'https://icedcar.com.br', externalId: 'test', callbackUrl: 'https://icedcar.com.br/api/webhooks/codefy',
    customer: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', address: { street: 'Teste', number: '1', complement: '', neighborhood: 'Centro', city: 'São Paulo', state: 'SP', zip: '01310100' } },
    trackingParameters: { utm_source: ' google ', utm_medium: 'cpc', utm_campaign: 'teste', utm_term: 'cooler', utm_content: 'anuncio', src: 'google', gclid: 'click-test', amount: '1', customer: 'invalid' },
  })
  const body = JSON.parse(fetchMock.mock.calls[0][1].body)
  expect(body).toMatchObject({ amount: 97, utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'teste', utm_term: 'cooler', utm_content: 'anuncio', src: 'google', gclid: 'click-test' })
  expect(body.trackingParameters).toBeUndefined()
  expect(body.customer.name).toBe('Teste Compra')
})