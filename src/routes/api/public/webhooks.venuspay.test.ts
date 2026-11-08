import { afterEach, expect, it, vi } from 'vitest'
vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
const helpers = vi.hoisted(() => ({ verify: vi.fn(), apply: vi.fn() }))
vi.mock('@/lib/venuspay.server', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/venuspay.server')>(), verifyVenusPaySignature: helpers.verify, applyVenusPayEvent: helpers.apply }))
import { Route } from './webhooks.venuspay'
const post = (Route as unknown as { server: { handlers: { POST: (i: { request: Request }) => Promise<Response> } } }).server.handlers.POST
const payload = { event: 'sale.approved', timestamp: '2026-11-08T03:00:00Z', data: { transaction_id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479', status: 'approved', amount: 19.9, payment_method: 'pix' } }
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs() })
const request = () => new Request('https://www.icecar.com.br/api/public/webhooks/venuspay', { method: 'POST', headers: { 'X-Venuspay-Signature': 'synthetic-signature' }, body: JSON.stringify(payload) })
it('rejects an unconfigured webhook with 401 without mutating orders', async () => {
  vi.stubEnv('VENUSPAY_WEBHOOK_SECRET', '')
  expect((await post({ request: request() })).status).toBe(401)
  expect(helpers.verify).not.toHaveBeenCalled()
  expect(helpers.apply).not.toHaveBeenCalled()
})
it('rejects a missing signature before loading payment handlers', async () => {
  vi.stubEnv('VENUSPAY_WEBHOOK_SECRET', 'synthetic-only')
  const unsigned = new Request('https://www.icecar.com.br/api/public/webhooks/venuspay', { method: 'POST', body: JSON.stringify(payload) })
  expect((await post({ request: unsigned })).status).toBe(401)
  expect(helpers.verify).not.toHaveBeenCalled()
  expect(helpers.apply).not.toHaveBeenCalled()
})
it('rejects unsigned events before any order mutation', async () => {
  vi.stubEnv('VENUSPAY_WEBHOOK_SECRET', 'synthetic-only')
  helpers.verify.mockResolvedValue(false)
  expect((await post({ request: request() })).status).toBe(401)
  expect(helpers.apply).not.toHaveBeenCalled()
})
it('acknowledges valid duplicates without a second payment action', async () => {
  vi.stubEnv('VENUSPAY_WEBHOOK_SECRET', 'synthetic-only')
  helpers.verify.mockResolvedValue(true)
  helpers.apply.mockResolvedValue('duplicate')
  expect((await post({ request: request() })).status).toBe(200)
  expect(helpers.apply).toHaveBeenCalledWith(payload)
})
it('does not acknowledge failed persistence', async () => {
  vi.stubEnv('VENUSPAY_WEBHOOK_SECRET', 'synthetic-only')
  helpers.verify.mockResolvedValue(true)
  helpers.apply.mockRejectedValue(new Error('db unavailable'))
  expect((await post({ request: request() })).status).toBe(503)
})