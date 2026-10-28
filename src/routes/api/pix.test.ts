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
vi.mock('@/lib/orders.server', () => ({ saveStoreOrder: vi.fn() }))

import { Route } from './pix'
import { saveStoreOrder } from '@/lib/orders.server'

afterEach(() => vi.resetAllMocks())

it('uses Asset Pay first and keeps its provider ID for payment confirmation', async () => {
  gateways.assetpay.mockResolvedValue({ id: 'asset-test', status: 'waiting_payment', pix: { qrcode: 'test-pix' } })
  const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  const response = await route.server.handlers.POST({ request: new Request('https://www.icecar.com.br/api/pix', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
    items: [{ title: 'IcedCar personalizado', price: 169.9, quantity: 1 }], shippingId: 'expresso',
      info: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', cep: '01310100', state: 'SP' },
    }),
  }) })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ transactionId: 'asp_asset-test', pixCode: 'test-pix', amount: 198.09 })
  expect(gateways.assetpay).toHaveBeenCalledOnce()
  expect(gateways.umbrella).not.toHaveBeenCalled()
  expect(gateways.codefy).not.toHaveBeenCalled()
  expect(saveStoreOrder).toHaveBeenCalledWith(expect.objectContaining({ transaction_id: 'asp_asset-test', amount: 198.09, customer_name: 'Teste Compra', email: 'teste@example.com', session_id: null }))
})