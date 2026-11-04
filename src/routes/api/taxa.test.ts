import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const invictus = vi.hoisted(() => ({ create: vi.fn() }))
const otherGateways = vi.hoisted(() => ({ priority: vi.fn(), codefy: vi.fn(), umbrella: vi.fn(), assetpay: vi.fn() }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: otherGateways.priority }))
vi.mock('@/lib/codefy', () => ({ createCodefyPix: otherGateways.codefy }))
vi.mock('@/lib/umbrella', () => ({ createPixTransaction: otherGateways.umbrella }))
vi.mock('@/lib/assetpay', () => ({ createAssetPayPix: otherGateways.assetpay }))
const blackcat = vi.hoisted(() => ({ create: vi.fn(), configured: vi.fn(() => false) }))
vi.mock('@/lib/blackcat', () => ({ createBlackcatPix: blackcat.create, isBlackcatConfigured: () => blackcat.configured() }))
vi.mock('@/lib/invictus', () => ({
  createInvictusPix: invictus.create,
  isInvictusConfigured: () => true,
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

it('sends the customs fee to Invictus Pay as "Entrega Cooler Personalizado"', async () => {
  invictus.create.mockResolvedValue({ id: 'inv-test', status: 'pending', pixCode: 'test-pix', expiresAt: null })
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = invictus.create.mock.calls[0]
  expect(payload.items).toEqual([
    { title: 'Entrega Cooler Personalizado', unitPriceCents: 9800, quantity: 1, externalRef: 'taxa' },
  ])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/invictus')
})
it('keeps customs payments on Invictus Pay regardless of the main-product gateway order', async () => {
  otherGateways.priority.mockResolvedValue(['assetpay', 'codefy', 'umbrella'])
  invictus.create.mockResolvedValue({ id: 'fixed-inv', status: 'pending', pixCode: 'fixed-pix', expiresAt: null })
  const response = await post()
  expect(await response.json()).toMatchObject({ transactionId: 'inv_fixed-inv', amount: 98 })
  expect(otherGateways.priority).not.toHaveBeenCalled()
  expect(otherGateways.codefy).not.toHaveBeenCalled()
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
  expect(otherGateways.assetpay).not.toHaveBeenCalled()
})
it('sends the customs fee to Invictus Pay before Blackcat', async () => {
  blackcat.configured.mockReturnValue(true)
  blackcat.create.mockResolvedValue({ id: 'bkc-test', status: 'pending', pixCode: 'blackcat-pix', expiresAt: null })
  invictus.create.mockResolvedValue({ id: 'inv-first', status: 'pending', pixCode: 'invictus-pix', expiresAt: null })
  const response = await post()
  expect(await response.json()).toMatchObject({ transactionId: 'inv_inv-first', amount: 98 })
  expect(blackcat.create).not.toHaveBeenCalled()
})
