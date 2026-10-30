import { createFileRoute } from '@tanstack/react-router'
import { buildMerchantFeed } from '@/lib/merchant-feed'

export const Route = createFileRoute('/api/public/merchant-feed.xml')({
  server: { handlers: { GET: async () => {
    try {
      const { readMerchantCatalog } = await import('@/lib/merchant-catalog.server')
      return new Response(buildMerchantFeed(await readMerchantCatalog()), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' },
      })
    } catch (error) {
      console.error('Merchant catalog unavailable', error)
      return new Response('Catálogo temporariamente indisponível.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
  } } },
})