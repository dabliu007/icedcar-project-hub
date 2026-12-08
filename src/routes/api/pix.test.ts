import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const gateways = vi.hoisted(() => ({ umbrella: vi.fn(), codefy: vi.fn(), assetpay: vi.fn() }))
const config = vi.hoisted(() => ({ priority: vi.fn() }))
const pricing = vi.hoisted(() => ({ read: vi.fn() }))
const venus = vi.hoisted(() => ({ create: vi.fn() }))
const masterfy = vi.hoisted(() => ({ create: vi.fn(), split: vi.fn() }))
const credentials = vi.hoisted(() => ({ resolve: vi.fn() }))
vi.mock('@/lib/masterfy.server', () => ({ createMasterfyPix: masterfy.create }))
vi.mock('@/lib/masterfy-split.server', () => ({ createMasterfySplitPix: masterfy.split, MasterfyPartialCreationError: class extends Error {} }))
vi.mock('@/lib/venuspay.server', () => ({ createVenusPayPix: venus.create }))
vi.mock('@/lib/pricing-settings.server', () => ({ readStorePricing: pricing.read }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: config.priority, resolveCredentials: credentials.resolve }))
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

afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs() })
beforeEach(() => {
  config.priority.mockResolvedValue(['codefy', 'assetpay', 'umbrella'])
  pricing.read.mockResolvedValue({ price: 249.9, compareAt: 319.9 })
  // resetAllMocks apaga a implementação a cada teste: as credenciais simuladas precisam voltar aqui.
  credentials.resolve.mockResolvedValue({ apiKey: 'test-only' })
})

it('uses Asset Pay first and keeps its provider ID for payment confirmation', async () => {
  config.priority.mockResolvedValue(['assetpay', 'codefy', 'umbrella'])
  gateways.assetpay.mockResolvedValue({ id: 'asset-test', status: 'waiting_payment', pix: { qrcode: 'test-pix' } })
  const route = Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }
  const response = await route.server.handlers.POST({ request: new Request('https://icedcar.com.br/api/pix', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
    items: [{ title: 'IcedCar personalizado', price: 249.9, quantity: 1 }], shippingId: 'expresso',
      info: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', cep: '01310100', state: 'SP' },
    }),
  }) })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ transactionId: 'asp_asset-test', pixCode: 'test-pix', amount: 277.9 })
  expect(gateways.assetpay).toHaveBeenCalledOnce()
  expect(gateways.umbrella).not.toHaveBeenCalled()
  expect(gateways.codefy).not.toHaveBeenCalled()
  expect(saveStoreOrder).toHaveBeenCalledWith(expect.objectContaining({ transaction_id: 'asp_asset-test', amount: 277.9, customer_name: 'Teste Compra', email: 'teste@example.com', session_id: null }))
})

const request = () => new Request('https://icedcar.com.br/api/pix', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ title: 'Cooler', price: 249.9, quantity: 1 }], shippingId: 'expresso', info: { name: 'Teste Compra', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725', cep: '01310100', state: 'SP' } }) })
const handler = (Route as unknown as { server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } } }).server.handlers.POST
it('splits a Masterfy checkout above R$ 200 using the validated total', async () => {
  vi.stubEnv('MASTERFY_API_KEY', 'synthetic-project-key')
  config.priority.mockResolvedValue(['masterfy', 'codefy'])
  masterfy.split.mockImplementation(async (input, persist) => {
    await persist('mfy_masterfy-test', 'PENDING', '', 2)
    return { transactionId: 'mfy_masterfy-test', amount: input.amountCents / 100, pixCode: 'masterfy-test-emv', expiresAt: null,
      parts: [{ transactionId: 'mfy_masterfy-test', amount: 138.95, pixCode: 'part-one', paid: false }, { transactionId: 'mfy_part-two', amount: 138.95, pixCode: 'part-two', paid: false }] }
  })
  const response = await handler({ request: request() })
  expect(await response.json()).toMatchObject({ transactionId: 'mfy_masterfy-test', amount: 277.9, pixCode: 'masterfy-test-emv', expiresAt: null })
  expect(masterfy.split).toHaveBeenCalledWith(expect.objectContaining({ amountCents: 27790, shippingFeeCents: 2800 }), expect.any(Function))
  expect(masterfy.create).not.toHaveBeenCalled()
  expect(saveStoreOrder).toHaveBeenCalledWith(expect.objectContaining({ transaction_id: 'mfy_masterfy-test', amount: 277.9, pix_parts_count: 2, pix_code: '' }))
  expect(gateways.codefy).not.toHaveBeenCalled()
})
it('uses VenusPay with the exact validated reais amount and matching prefix', async () => {
  config.priority.mockResolvedValue(['venuspay', 'codefy'])
  venus.create.mockResolvedValue({ id: 'venus-test', status: 'pending', pixCode: 'venus-emv', expiresAt: null, qrCodeBase64: 'data:image/png;base64,test' })
  const response = await handler({ request: request() })
  expect(await response.json()).toMatchObject({ transactionId: 'vnp_venus-test', amount: 277.9, pixCode: 'venus-emv' })
  expect(venus.create.mock.calls[0][0].amount).toBe(277.9)
  expect(gateways.codefy).not.toHaveBeenCalled()
})
it('keeps totals up to R$ 200 in one Masterfy Pix', async () => {
  vi.stubEnv('MASTERFY_API_KEY', 'synthetic-project-key')
  config.priority.mockResolvedValue(['masterfy', 'codefy'])
  const body = await request().json(); body.shippingId = 'gratis'; body.items[0].price = 199.9
  pricing.read.mockResolvedValue({ price: 199.9, compareAt: 269.9 })
  masterfy.create.mockResolvedValue({ id: 'single', status: 'PENDING', data: { copypaste: 'test-single' } })
  const response = await handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })
  expect(await response.json()).toMatchObject({ amount: 199.9, transactionId: 'mfy_single' })
  expect(masterfy.create).toHaveBeenCalledWith(expect.objectContaining({ amountCents: 19990 }))
  expect(masterfy.split).not.toHaveBeenCalled()
})
it('uses another gateway without creating Masterfy parts above R$ 600', async () => {
  vi.stubEnv('MASTERFY_API_KEY', 'synthetic-project-key')
  config.priority.mockResolvedValue(['masterfy', 'codefy'])
  const body = await request().json(); body.items[0].quantity = 4
  gateways.codefy.mockResolvedValue({ id: 'large', status: 'pending', pix_code: 'test-large' })
  const response = await handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })
  expect(await response.json()).toMatchObject({ amount: 1027.6, transactionId: 'cfy_large' })
  expect(masterfy.create).not.toHaveBeenCalled(); expect(masterfy.split).not.toHaveBeenCalled()
})
it('generates Codefy first at R$ 249,90 plus shipping without calling reserves on success', async () => {
  gateways.codefy.mockResolvedValue({ id: 'primary', status: 'pending', pix_code: 'pix-primary' })
  const response = await handler({ request: request() })
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ transactionId: 'cfy_primary', pixCode: 'pix-primary', amount: 277.9 })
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

it('charges the admin price with exact cents and rejects a stale price', async () => {
  pricing.read.mockResolvedValue({ price: 99.9, compareAt: 319.9 })
  gateways.codefy.mockResolvedValue({ id: 'new-price', status: 'pending', pix_code: 'new-pix' })
  const body = await request().json()
  body.items[0].price = 99.9
  const response = await handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })
  expect(await response.json()).toMatchObject({ amount: 127.9 })
  expect(saveStoreOrder).toHaveBeenCalledWith(expect.objectContaining({ amount: 127.9 }))
  expect((await handler({ request: request() })).status).toBe(400)
  expect(gateways.codefy).toHaveBeenCalledOnce()
})

it('rejects the removed exit offer price and arbitrary discounts', async () => {
  pricing.read.mockResolvedValue({ price: 99.9, compareAt: 319.9 })
  const body = await request().json()
  body.shippingId = 'gratis'; body.items[0].price = 199.9
  pricing.read.mockResolvedValue({ price: 199.9, compareAt: 269.9 })
  body.items[0].price = 89.9
  const send = () => handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })
  expect((await send()).status).toBe(400)
  body.items[0].quantity = 1
  body.items[0].price = 1
  expect((await send()).status).toBe(400)
  expect(gateways.codefy).not.toHaveBeenCalled()
})

it('never generates a payment when current pricing cannot be read', async () => {
  pricing.read.mockRejectedValue(new Error('unavailable'))
  expect((await handler({ request: request() })).status).toBe(503)
  expect(gateways.codefy).not.toHaveBeenCalled()
})

for (const [origin, unit, amount] of [['google', 179.9, 207.9], ['facebook', 159.9, 187.9], ['tiktok', 99.9, 127.9], ['organic', 197, 225]] as const) {
  it(`charges the saved ${origin} price through the gateway and saved order`, async () => {
    pricing.read.mockResolvedValue({ price: 197, compareAt: 319.9, googlePrice: 179.9, facebookPrice: 159.9, tiktokPrice: 99.9 })
    gateways.codefy.mockResolvedValue({ id: 'channel-test', status: 'pending', pix_code: 'channel-pix' })
    const body = await request().json()
    body.items[0].price = unit
    body.tracking = { price_origin: origin }
    const response = await handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ amount })
    expect(saveStoreOrder).toHaveBeenCalledWith(expect.objectContaining({ amount }))
    body.items[0].price = unit - 1
    expect((await handler({ request: new Request('https://icedcar.com.br/api/pix', { method: 'POST', body: JSON.stringify(body) }) })).status).toBe(400)
    expect(gateways.codefy).toHaveBeenCalledOnce()
  })
}