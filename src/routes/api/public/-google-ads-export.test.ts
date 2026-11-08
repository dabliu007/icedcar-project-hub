import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
import { Route } from './google-ads-purchases[.]csv'

afterEach(() => vi.unstubAllEnvs())
const handler = (Route as unknown as { server: { handlers: { GET: (input: { request: Request }) => Promise<Response> } } }).server.handlers.GET
it('keeps an unconfigured export disabled without a server failure or customer data', async () => {
  vi.stubEnv('GOOGLE_ADS_EXPORT_USER', '')
  vi.stubEnv('GOOGLE_ADS_EXPORT_PASSWORD', '')
  const response = await handler({ request: new Request('https://www.icecar.com.br/api/public/google-ads-purchases.csv') })
  expect(response.status).toBe(404)
  expect(await response.text()).toBe('Export not enabled')
  expect(response.headers.get('Cache-Control')).toContain('no-store')
})
it('requires authentication once enabled', async () => {
  vi.stubEnv('GOOGLE_ADS_EXPORT_USER', 'test-only')
  vi.stubEnv('GOOGLE_ADS_EXPORT_PASSWORD', 'test-only-password')
  const response = await handler({ request: new Request('https://www.icecar.com.br/api/public/google-ads-purchases.csv') })
  expect(response.status).toBe(401)
  expect(response.headers.get('WWW-Authenticate')).toContain('Basic')
})