import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const assetpay = vi.hoisted(() => ({ create: vi.fn() }))
const otherGateways = vi.hoisted(() => ({ priority: vi.fn(), codefy: vi.fn(), umbrella: vi.fn() }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: otherGateways.priority }))
vi.mock('@/lib/codefy', () => ({ createCodefyPix: otherGateways.codefy }))
vi.mock('@/lib/umbrella', () => ({ createPixTransaction: otherGateways.umbrella }))
vi.mock('@/lib/assetpay', () => ({
  createAssetPayPix: assetpay.create,
  isAssetPayConfigured: () => true,
  AssetPayError: class extends Error {
    status = 502
  },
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

it('sends the customs fee to Asset Pay as "Entrega Cooler Personalizado"', async () => {
  assetpay.create.mockResolvedValue({ id: 'asset-test', status: 'PENDING', pix: { qrcode: 'test-pix' } })
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = assetpay.create.mock.calls[0]
  expect(payload.items).toEqual([
    { title: 'Entrega Cooler Personalizado', unitPriceCents: 7218, quantity: 1, externalRef: 'taxa' },
  ])
})
it('keeps customs payments on Asset Pay even with Codefy selected for the main product', async () => {
  otherGateways.priority.mockResolvedValue(['codefy', 'umbrella'])
  assetpay.create.mockResolvedValue({ id: 'fixed-asset', status: 'PENDING', pix: { qrcode: 'fixed-pix' } })
  const response = await post()
  expect(await response.json()).toMatchObject({ transactionId: 'asp_fixed-asset', amount: 72.18 })
  expect(otherGateways.priority).not.toHaveBeenCalled()
  expect(otherGateways.codefy).not.toHaveBeenCalled()
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
})
