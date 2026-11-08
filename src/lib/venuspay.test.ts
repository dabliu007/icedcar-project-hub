import { afterEach, expect, it, vi } from 'vitest'
vi.mock('./gateway-settings.server', () => ({ resolveCredentials: vi.fn(), rememberCredentials: vi.fn() }))
import { createVenusPayPix, getVenusPayTransaction, verifyVenusPaySignature, venusPayWebhookSchema } from './venuspay.server'
const id = 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks() })
it('sends R$ 19,90 in reais, authenticated by x-api-key and returns the QR and code', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ transaction_id: id, status: 'pending', pix_copy_paste: 'test-emv', qr_code_base64: 'data:image/png;base64,test', expiration_date: '2026-11-08T03:00:00Z' }))
  vi.stubGlobal('fetch', fetchMock)
  const tx = await createVenusPayPix({ amount: 19.9, name: 'Teste Icecar', email: 'teste@example.com', description: 'Teste' }, { apiKey: 'synthetic-key' })
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).amount).toBe(19.9)
  expect(fetchMock.mock.calls[0][1].headers['x-api-key']).toBe('synthetic-key')
  expect(tx).toMatchObject({ id, pixCode: 'test-emv', qrCodeBase64: 'data:image/png;base64,test', status: 'pending' })
})
it('sends exactly the three fields in the provider example, excluding optional checkout data', async () => {
  const mock = vi.fn().mockResolvedValue(Response.json({ transaction_id: id, status: 'pending', pix_copy_paste: 'test-emv' }))
  vi.stubGlobal('fetch', mock)
  await createVenusPayPix({ amount: 19.90, name: 'Maria Silva', email: 'maria@example.com', description: 'Cooler', document: '00000000000', phone: '11999999999', metadata: { pedido_interno: 'TEST' } }, { apiKey: 'synthetic-key' })
  expect(JSON.parse(mock.mock.calls[0][1].body)).toEqual({ amount: 19.90, name: 'Maria Silva', email: 'maria@example.com' })
  expect(mock.mock.calls[0][1].headers['Idempotency-Key']).toBe('venuspay-TEST')
})
it('accepts the minimal input without a description', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ transaction_id: id, status: 'pending', pix_copy_paste: 'test-emv' })))
  await expect(createVenusPayPix({ amount: 19.90, name: 'Maria Silva', email: 'maria@example.com' }, { apiKey: 'synthetic-key' })).resolves.toMatchObject({ pixCode: 'test-emv' })
})
it('reuses the same idempotency header for the same internal order', async () => {
  const mock = vi.fn().mockResolvedValue(Response.json({ transaction_id: id, status: 'pending', pix_copy_paste: 'test-emv' }))
  vi.stubGlobal('fetch', mock)
  const input = { amount: 199, name: 'Teste', email: 'teste@example.com', metadata: { pedido_interno: 'IC-TEST-199' } }
  await createVenusPayPix(input, { apiKey: 'synthetic-key' })
  mock.mockResolvedValue(Response.json({ transaction_id: id, status: 'pending', pix_copy_paste: 'test-emv' }))
  await createVenusPayPix(input, { apiKey: 'synthetic-key' })
  expect(mock.mock.calls[0][1].headers['Idempotency-Key']).toBe('venuspay-IC-TEST-199')
  expect(mock.mock.calls[1][1].headers['Idempotency-Key']).toBe('venuspay-IC-TEST-199')
})
it('enforces VenusPay amount limits R$ 5 through R$ 1.000.000', async () => {
  await expect(createVenusPayPix({ amount: 4.99, name: 'Teste', email: 'teste@example.com', description: '' })).rejects.toThrow()
  await expect(createVenusPayPix({ amount: 1000000.01, name: 'Teste', email: 'teste@example.com', description: '' })).rejects.toThrow()
})
it('checks the exact transaction ID without authentication', async () => {
  const mock = vi.fn().mockResolvedValue(Response.json({ transaction_id: id, status: 'approved' }))
  vi.stubGlobal('fetch', mock)
  expect((await getVenusPayTransaction(id)).status).toBe('approved')
  expect(mock.mock.calls[0][0]).toContain(`check-payment-status?transaction_id=${id}`)
  expect(mock.mock.calls[0][1].headers).toBeUndefined()
})
it('validates HMAC-SHA256 on the raw body and rejects tampering', async () => {
  const raw = '{ "event": "sale.approved" }'
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('synthetic-webhook-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw))
  const signature = 'sha256=' + Array.from(new Uint8Array(mac), b => b.toString(16).padStart(2, '0')).join('')
  expect(await verifyVenusPaySignature(raw, signature, 'synthetic-webhook-key')).toBe(true)
  expect(await verifyVenusPaySignature(raw + ' ', signature, 'synthetic-webhook-key')).toBe(false)
  expect(await verifyVenusPaySignature(raw, null, 'synthetic-webhook-key')).toBe(false)
})
it('rejects approved events with a pending status', () => {
  expect(venusPayWebhookSchema.safeParse({ event: 'sale.approved', timestamp: '2026-11-08T03:00:00Z', data: { transaction_id: id, status: 'pending', amount: 19.9, payment_method: 'pix' } }).success).toBe(false)
})