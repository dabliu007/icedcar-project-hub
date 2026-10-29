import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const gateways = vi.hoisted(() => ({ umbrella: vi.fn(), codefy: vi.fn(), assetpay: vi.fn() }))
const config = vi.hoisted(() => ({ priority: vi.fn() }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: config.priority, resolveCredentials: vi.fn().mockResolvedValue({ apiKey: 'test-only' }) }))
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
beforeEach(() => { config.priority.mockResolvedValue(['codefy', 'assetpay', 'umbrella']) })

it('uses Asset Pay first and keeps its provider ID for payment confirmation', async () => {
  config.priority.mockResolvedValue(['assetpay', 'codefy', 'umbrella'])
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

const request = () => new Request('https://www.icecar.com.br/api/pix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ title: 'Cooler', price: 169.9, quantity: 1 }], shippingId: 'expresso', info: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', cep: '01310100', state: 'SP' } }) })
const handler = (Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }).server.handlers.POST
it('generates Codefy first at R$ 169,90 plus shipping without calling reserves on success', async () => {
  gateways.codefy.mockResolvedValue({ id: 'primary', status: 'pending', pix: { qrcode: 'pix-primary' } })
  const response = await handler({ request: request() })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ transactionId: 'cfy_primary', pixCode: 'pix-primary', amount: 198.09 })
  expect(gateways.codefy).toHaveBeenCalledOnce()
  expect(gateways.assetpay).not.toHaveBeenCalled()
  expect(gateways.umbrella).not.toHaveBeenCalled()
})
it('follows admin priority and falls back to second only on error', async () => {
  config.priority.mockResolvedValue(['codefy', 'assetpay', 'umbrella'])
  gateways.codefy.mockRejectedValue(new Error('failed'))
  gateways.assetpay.mockResolvedValue({ id: 'second', status: 'pending', pix: { qrcode: 'pix-second' } })
  const response = await handler({ request: request() })
  expect(await response.json()).toMatchObject({ transactionId: 'asp_second', pixCode: 'pix-second' })
  expect(gateways.codefy.mock.invocationCallOrder[0]).toBeLessThan(gateways.assetpay.mock.invocationCallOrder[0] ?? 0)
  expect(gateways.umbrella).not.toHaveBeenCalled()
})
it('tries third gateway after errors or missing Pix codes', async () => {
  config.priority.mockResolvedValue(['codefy', 'assetpay', 'umbrella'])
  gateways.codefy.mockResolvedValue({ id: 'empty', status: 'pending' })
  gateways.assetpay.mockRejectedValue(new Error('failed'))
  gateways.umbrella.mockResolvedValue({ id: 'third', status: 'pending', pix: { qrcode: 'pix-third' } })
  const response = await handler({ request: request() })
  expect(await response.json()).toMatchObject({ transactionId: 'umb_third' })
})
it('never tries disabled gateways', async () => {
  config.priority.mockResolvedValue(['codefy'])
  gateways.codefy.mockRejectedValue(new Error('failed'))
  expect((await handler({ request: request() })).status).toBe(502)
  expect(gateways.assetpay).not.toHaveBeenCalled()
  expect(gateways.umbrella).not.toHaveBeenCalled()
})