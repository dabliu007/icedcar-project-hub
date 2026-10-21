import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const gateways = vi.hoisted(() => ({ umbrella: vi.fn(), codefy: vi.fn(), assetpay: vi.fn() }))
vi.mock('@/lib/umbrella', () => ({
  createPixTransaction: gateways.umbrella,
  extractPixCode: (tx: { pix?: { qrcode?: string } }) => tx.pix?.qrcode,
  UmbrellaError: class extends Error {},
}))
vi.mock('@/lib/codefy', () => ({ createCodefyPix: gateways.codefy, isCodefyConfigured: () => true, CodefyError: class extends Error {} }))
vi.mock('@/lib/assetpay', () => ({ createAssetPayPix: gateways.assetpay, isAssetPayConfigured: () => true, AssetPayError: class extends Error {} }))

import { Route } from './pix'

afterEach(() => vi.resetAllMocks())

it('uses Umbrella first and keeps its provider ID for payment confirmation', async () => {
  gateways.umbrella.mockResolvedValue({ id: 'umbrella-test', status: 'WAITING_PAYMENT', pix: { qrcode: 'test-pix' } })
  const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  const response = await route.server.handlers.POST({ request: new Request('https://www.icecar.com.br/api/pix', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      items: [{ title: 'IcedCar personalizado', price: 199.9, quantity: 1 }], shippingId: 'expresso',
      info: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', cep: '01310100', state: 'SP' },
    }),
  }) })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ transactionId: 'umb_umbrella-test', pixCode: 'test-pix', amount: 228.09 })
  expect(gateways.umbrella).toHaveBeenCalledOnce()
  expect(gateways.codefy).not.toHaveBeenCalled()
  expect(gateways.assetpay).not.toHaveBeenCalled()
})