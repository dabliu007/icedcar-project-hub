import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const invictus = vi.hoisted(() => ({ create: vi.fn(), configured: vi.fn(() => false) }))
const venus = vi.hoisted(() => ({ create: vi.fn() }))
vi.mock('@/lib/venuspay.server', () => ({ createVenusPayPix: venus.create }))
vi.mock('@/lib/orders.server', () => ({ saveStoreOrder: vi.fn() }))
const otherGateways = vi.hoisted(() => ({ priority: vi.fn(), codefy: vi.fn(), umbrella: vi.fn(), assetpay: vi.fn(), credentials: vi.fn(), extract: vi.fn(), codefyConfigured: vi.fn(() => false) }))
vi.mock('@/lib/gateway-settings.server', () => ({ getGatewayPriority: otherGateways.priority, resolveCredentials: otherGateways.credentials }))
vi.mock('@/lib/codefy', () => ({ createCodefyPix: otherGateways.codefy, isCodefyConfigured: () => otherGateways.codefyConfigured() }))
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
beforeEach(() => otherGateways.priority.mockResolvedValue(['codefy']))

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
it('uses VenusPay for the R$ 87 customs fee when selected as principal', async () => {
  vi.stubEnv('VENUSPAY_SECRET_KEY', 'synthetic-only')
  otherGateways.priority.mockResolvedValue(['venuspay', 'codefy'])
  venus.create.mockResolvedValue({ id: 'venus-fee', status: 'pending', pixCode: 'venus-code', expiresAt: null })
  try {
    expect(await (await post()).json()).toMatchObject({ amount: 87, transactionId: 'vnp_venus-fee' })
    expect(venus.create.mock.calls[0][0].amount).toBe(87)
    expect(otherGateways.codefy).not.toHaveBeenCalled()
  } finally { vi.unstubAllEnvs() }
})

it('sends the customs fee to Codefy first as "Entrega Cooler Personalizado"', async () => {
  otherGateways.codefyConfigured.mockReturnValue(true)
  otherGateways.credentials.mockResolvedValue({ apiKey: 'test-key' })
  otherGateways.codefy.mockResolvedValue({ id: 'cfy-test', status: 'pending', pix_code: 'codefy-pix', expires_at: null })
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = otherGateways.codefy.mock.calls[0]
  expect(payload.amount).toBe(87)
  expect(payload.description).toBe('Entrega Cooler Personalizado')
  expect(payload.callbackUrl).toBe('https://www.icecar.com.br/api/webhooks/codefy')
  expect(await response.json()).toMatchObject({ transactionId: 'cfy_cfy-test', amount: 87 })
  expect(blackcat.create).not.toHaveBeenCalled()
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
  expect(invictus.create).not.toHaveBeenCalled()
})

it('uses Invictus Pay when Codefy fails', async () => {
  otherGateways.codefyConfigured.mockReturnValue(true)
  otherGateways.credentials.mockResolvedValue({ apiKey: 'test-key' })
  otherGateways.codefy.mockRejectedValue(new Error('codefy down'))
  invictus.configured.mockReturnValue(true)
  invictus.create.mockResolvedValue({ id: 'inv-test', status: 'pending', pixCode: 'invictus-pix', expiresAt: null })
  blackcat.configured.mockReturnValue(true)
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = invictus.create.mock.calls[0]
  expect(payload.items).toEqual([{ title: 'Entrega Cooler Personalizado', unitPriceCents: 8700, quantity: 1, externalRef: 'taxa' }])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/invictus')
  expect(await response.json()).toMatchObject({ transactionId: 'inv_inv-test', amount: 87 })
  expect(blackcat.create).not.toHaveBeenCalled()
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
})

it('uses Blackcat when Codefy and Invictus Pay fail', async () => {
  otherGateways.codefyConfigured.mockReturnValue(true)
  otherGateways.credentials.mockResolvedValue({ apiKey: 'test-key' })
  otherGateways.codefy.mockRejectedValue(new Error('codefy down'))
  invictus.configured.mockReturnValue(true)
  invictus.create.mockRejectedValue(new Error('invictus down'))
  blackcat.configured.mockReturnValue(true)
  blackcat.create.mockResolvedValue({ id: 'bkc-test', status: 'pending', pixCode: 'blackcat-pix', expiresAt: null })
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = blackcat.create.mock.calls[0]
  expect(payload.items).toEqual([{ title: 'Entrega Cooler Personalizado', unitPriceCents: 8700, quantity: 1 }])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/blackcat')
  expect(await response.json()).toMatchObject({ transactionId: 'bkc_bkc-test', amount: 87 })
  expect(otherGateways.umbrella).not.toHaveBeenCalled()
})

it('falls back to Umbrella when Codefy, Invictus Pay and Blackcat fail', async () => {
  otherGateways.codefyConfigured.mockReturnValue(true)
  otherGateways.credentials.mockResolvedValue({ apiKey: 'test-key' })
  otherGateways.codefy.mockRejectedValue(new Error('codefy down'))
  invictus.configured.mockReturnValue(true)
  invictus.create.mockRejectedValue(new Error('invictus down'))
  blackcat.configured.mockReturnValue(true)
  blackcat.create.mockRejectedValue(new Error('blackcat down'))
  otherGateways.umbrella.mockResolvedValue({ id: 'umb-test', status: 'pending', pix: { expirationDate: null } })
  otherGateways.extract.mockReturnValue('umbrella-pix')
  const response = await post()
  expect(response.status).toBe(200)
  const [payload] = otherGateways.umbrella.mock.calls[0]
  expect(payload.items).toEqual([
    { title: 'Entrega Cooler Personalizado', unitPriceCents: 8700, quantity: 1, externalRef: 'taxa' },
  ])
  expect(payload.postbackUrl).toBe('https://www.icecar.com.br/api/webhooks/umbrella')
  expect(await response.json()).toMatchObject({ transactionId: 'umb_umb-test', amount: 87 })
})

it('falls back to Umbrella when Codefy is unavailable', async () => {
  otherGateways.credentials.mockImplementation(async (g: string) => (g === 'umbrella' ? { apiKey: 'k' } : undefined))
  otherGateways.umbrella.mockResolvedValue({ id: 'umb-test', status: 'pending' })
  otherGateways.extract.mockReturnValue('umbrella-pix')
  const response = await post()
  expect(await response.json()).toMatchObject({ transactionId: 'umb_umb-test', pixCode: 'umbrella-pix' })
  expect(otherGateways.codefy).not.toHaveBeenCalled()
})
