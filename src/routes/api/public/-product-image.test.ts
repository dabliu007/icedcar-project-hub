import { beforeEach, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ read: vi.fn(), download: vi.fn() }))
vi.mock('@tanstack/react-router', () => ({ createFileRoute: () => (config: unknown) => config }))
vi.mock('@/lib/merchant-catalog.server', () => ({ merchantPublicClient: () => ({
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }) }),
  storage: { from: () => ({ download: mocks.download }) },
}) }))
import { Route } from './product-image.$slug.$photo'
const handler = (Route as unknown as { server: { handlers: { GET: (input: { params: { slug: string; photo: string } }) => Promise<Response> } } }).server.handlers.GET
const photo = 'c19247a0-2b08-4801-922a-2a44017f8efb.webp'
beforeEach(() => vi.clearAllMocks())
it('serves only a photo attached to its catalog model', async () => {
  mocks.read.mockResolvedValue({ data: { images: [{ path: `f150/${photo}` }] } })
  mocks.download.mockResolvedValue({ data: new Blob(['image']) })
  const response = await handler({ params: { slug: 'f150', photo } })
  expect(response.status).toBe(200)
  expect(mocks.download).toHaveBeenCalledWith(`f150/${photo}`)
})
it('does not download an unattached photo', async () => {
  mocks.read.mockResolvedValue({ data: { images: [] } })
  const response = await handler({ params: { slug: 'f150', photo } })
  expect(response.status).toBe(404)
  expect(mocks.download).not.toHaveBeenCalled()
})