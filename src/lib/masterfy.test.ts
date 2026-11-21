import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ row: vi.fn(), update: vi.fn(), remember: vi.fn(), resolve: vi.fn() }))
vi.mock('./gateway-settings.server', () => ({ resolveCredentials: mocks.resolve, rememberCredentials: mocks.remember }))
vi.mock('./orders.server', () => ({ updateStorePayment: mocks.update }))
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.row }) }) }) } }))
import { buildMasterfyPayment, createMasterfyPix, handleMasterfyWebhook, masterfyPaymentMatches, masterfyPaymentSchema, readMasterfyPayment, type MasterfyPixInput } from './masterfy.server'
const input: MasterfyPixInput = {
  amountCents: 32790, shippingFeeCents: 2800, orderRef: 'ICTEST', ip: '203.0.113.1',
  customer: { name: 'Teste Integração', email: 'teste@example.com', phone: '11999999999', cpf: '52998224725' },
  items: [{ title: 'Cooler personalizado', unitPriceCents: 29990, quantity: 1 }],
  address: { zipCode: '01310100', street: 'Avenida Paulista', number: '100', complement: '', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP' },
  tracking: { utm_source: 'google', utm_campaign: 'teste', amount: '1', notificationUrl: 'https://invalid.test' },
}
const payment = { id: 'payment_test', amount: 32790, currency: 'BRL', method: 'PIX', status: 'PAID', externalRef: 'ICTEST', paidAt: '2026-11-21T02:00:00.000Z', data: { copypaste: 'test-only-pix' } }
const fetcher = vi.fn()
beforeEach(() => {
  vi.stubEnv('UDC_MASTERFY_API_KEY', 'synthetic-connection-key'); vi.stubEnv('LOVABLE_API_KEY', 'synthetic-lovable-key')
  vi.stubGlobal('fetch', fetcher)
  fetcher.mockResolvedValue(Response.json(payment))
  mocks.row.mockResolvedValue({ data: { amount: 327.9, order_ref: 'ICTEST', status: 'pending' }, error: null })
})
afterEach(() => { vi.resetAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs() })
const webhook = (body: unknown = payment, event = 'payment.paid') => handleMasterfyWebhook(new Request('https://www.icecar.com.br/api/public/webhooks/masterfy', { method: 'POST', headers: { 'X-Webhook-Event': event }, body: JSON.stringify(body) }))
it('sends integer cents and includes shipping once for physical products', () => {
  const body = buildMasterfyPayment(input)
  expect(body.amount).toBe(32790); expect(body.items[0]?.price).toBe(29990); expect(body.delivery.fee).toBe(2800)
  expect(body.method).toBe('PIX'); expect(body.currency).toBe('BRL')
  expect(() => buildMasterfyPayment({ ...input, amountCents: 32791 })).toThrow()
})
it('uses documented attribution fields without letting campaign fields overwrite payment data', () => {
  const body = buildMasterfyPayment(input)
  expect(body.utms).toEqual({ utmSource: 'google', utmCampaign: 'teste' })
  expect(body.notificationUrl).toBe('https://www.icecar.com.br/api/public/webhooks/masterfy')
  expect(body.payer.phone).toBe('+5511999999999')
})
it('creates through the secure connection and snapshots its connection key', async () => {
  await createMasterfyPix(input)
  expect(fetcher.mock.calls[0]?.[0]).toBe('https://connector-gateway.lovable.dev/udc_masterfy/v1/payment')
  expect(mocks.remember).toHaveBeenCalledWith('masterfy', 'payment_test', { apiKey: 'synthetic-connection-key' })
})
it('approves only after the gateway independently confirms PAID with the original timestamp', async () => {
  expect((await webhook()).status).toBe(200)
  expect(fetcher).toHaveBeenCalledOnce()
  expect(mocks.update).toHaveBeenCalledWith('mfy_payment_test', 'PAID', true, '2026-11-21T02:00:00.000Z')
})
it('does not trust a forged paid notification when the gateway says PENDING', async () => {
  fetcher.mockResolvedValue(Response.json({ ...payment, status: 'PENDING', paidAt: null }))
  await webhook()
  expect(mocks.update).toHaveBeenCalledWith('mfy_payment_test', 'PENDING', false, null)
})
it('rejects a gateway payment whose amount or order reference differs', async () => {
  expect(masterfyPaymentMatches(masterfyPaymentSchema.parse(payment), { amount: 327.91, order_ref: 'ICTEST' })).toBe(false)
  fetcher.mockResolvedValue(Response.json({ ...payment, externalRef: 'OTHER' }))
  expect((await webhook()).status).toBe(409)
  expect(mocks.update).not.toHaveBeenCalled()
})
it('lets the provider retry on verification errors or an order not persisted yet', async () => {
  mocks.row.mockResolvedValue({ data: null, error: null })
  expect((await webhook()).status).toBe(503); expect(fetcher).not.toHaveBeenCalled()
  mocks.row.mockResolvedValue({ data: { amount: 327.9, order_ref: 'ICTEST', status: 'pending' }, error: null })
  fetcher.mockRejectedValue(new Error('network'))
  expect((await webhook()).status).toBe(503)
})
it('ignores paid replays and creation notices without new provider lookups or notifications', async () => {
  mocks.row.mockResolvedValue({ data: { amount: 327.9, order_ref: 'ICTEST', status: 'paid' }, error: null })
  expect((await webhook()).status).toBe(200)
  expect((await webhook(payment, 'payment.created')).status).toBe(200)
  expect(fetcher).not.toHaveBeenCalled(); expect(mocks.update).not.toHaveBeenCalled()
})
it('reads the webhook-confirmed local order without polling Masterfy', async () => {
  mocks.row.mockResolvedValue({ data: { status: 'paid', provider_status: 'PAID', amount: 327.9, paid_at: payment.paidAt }, error: null })
  expect(await readMasterfyPayment('mfy_payment_test')).toEqual({ status: 'PAID', paid: true, amount: 327.9, paidAt: payment.paidAt })
  expect(fetcher).not.toHaveBeenCalled()
})
it('never invents a payment timestamp or approves malformed webhook data', async () => {
  fetcher.mockResolvedValue(Response.json({ ...payment, paidAt: null }))
  expect((await webhook()).status).toBe(503)
  expect((await webhook({ id: '../../other' })).status).toBe(400)
  expect(mocks.update).not.toHaveBeenCalled()
})