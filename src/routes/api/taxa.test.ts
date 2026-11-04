import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const invictus = vi.hoisted(() => ({ create: vi.fn(), configured: vi.fn(() => false) }))
const otherGateways = vi.hoisted(() => ({ priority: vi.fn(), codefy: vi.fn(), umbrella: vi.fn(), assetpay: vi.fn(), credentials: vi.fn(), extract: vi.fn() }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: otherGateways.priority, resolveCredentials: otherGateways.credentials }))
vi.mock('@/lib/codefy', () => ({ createCodefyPix: otherGateways.codefy }))
vi.mock('@/lib/umbrella', () => ({ createPixTransaction: otherGateways.umbrella, extractPixCode: otherGateways.extract }))
vi.mock('@/lib/assetpay', () => ({ createAssetPayPix: otherGateways.assetpay }))
const blackcat = vi.hoisted(() => ({ create: vi.fn(), configured: vi.fn(() => false) }))
vi.mock('@/lib/blackcat', () => ({ createBlackcatPix: blackcat.create, isBlackcatConfigured: () => blackcat.configured() }))
vi.mock('@/lib/invictus', () => ({
  createInvictusPix: invictus.create,
  isInvictusConfigured: () => invictus.configured(),
}))

import { Route } from './taxa'

afterEach(() => vi.resetAllMocks())

const post = async () => {
  const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  return route.server.handlers.POST({
    request: new Request('https://www.icecar.com.br/api/taxa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cpf: '52998224725', name: 'Teste Compra' }),
    }),
  })
}

it('sends the customs fee to Blackcat as "Entrega Cooler Personalizado"', async () => {
  blackcat.configured.mockReturnValue(true)
  blackcat.create.mockResolvedValue({ id: 'bkc-test', status: 'pending', pixCode: 'blackcat-pix', expiresAt: null })
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = blackcat.create.mock.calls[0]
  expect(payload.items).toEqual([{ title: 'Entrega Cooler Personalizado', unitPriceCents: 6800, quantity: 1 }])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/blackcat')
  expect(await response.json()).toMatchObject({ transactionId: 'bkc_bkc-test', amount: 68 })
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
  expect(invictus.create).not.toHaveBeenCalled()
})

it('falls back to Umbrella before Invictus Pay when Blackcat fails', async () => {
  blackcat.configured.mockReturnValue(true)
  blackcat.create.mockRejectedValue(new Error('blackcat down'))
  otherGateways.credentials.mockResolvedValue({ apiKey: 'test-key' })
  otherGateways.umbrella.mockResolvedValue({ id: 'umb-test', status: 'pending', pix: { expirationDate: null } })
  otherGateways.extract.mockReturnValue('umbrella-pix')
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = otherGateways.umbrella.mock.calls[0]
  expect(payload.items).toEqual([
    { title: 'Entrega Cooler Personalizado', unitPriceCents: 6800, quantity: 1, externalRef: 'taxa' },
  ])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/umbrella')
  expect(await response.json()).toMatchObject({ transactionId: 'umb_umb-test', amount: 68 })
  expect(invictus.create).not.toHaveBeenCalled()
})

it('uses Invictus Pay when Blackcat and Umbrella are unavailable', async () => {
  const savedKey = process.env.UMBRELLA_API_KEY
  delete process.env.UMBRELLA_API_KEY
  otherGateways.credentials.mockResolvedValue(undefined)
  invictus.configured.mockReturnValue(true)
  invictus.create.mockResolvedValue({ id: 'inv-test', status: 'pending', pixCode: 'invictus-pix', expiresAt: null })
  const response = await post()
  process.env.UMBRELLA_API_KEY = savedKey
  expect(await response.json()).toMatchObject({ transactionId: 'inv_inv-test', amount: 68 })
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
  expect(blackcat.create).not.toHaveBeenCalled()
})
