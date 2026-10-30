import { createFileRoute } from '@tanstack/react-router'
import { CAR_PAGES } from '@/lib/car-pages'
import type { ProductPhoto } from '@/lib/product-content'

export const Route = createFileRoute('/api/public/product-image/$slug/$photo')({
  server: { handlers: { GET: async ({ params }) => {
    if (!CAR_PAGES.some(car => car.slug === params.slug) || !/^[a-f0-9-]+\.webp$/.test(params.photo)) return new Response('Foto não encontrada.', { status: 404 })
    try {
      const { merchantPublicClient } = await import('@/lib/merchant-catalog.server')
      const client = merchantPublicClient()
      const { data, error } = await client.from('store_product_content').select('images').eq('slug', params.slug).maybeSingle()
      if (error) throw new Error('Catálogo indisponível.')
      const path = `${params.slug}/${params.photo}`
      const images = (data?.images ?? []) as unknown as ProductPhoto[]
      // Only serve photos currently attached to a public catalog product, never arbitrary storage objects.
      if (!images.some(image => image.path === path)) return new Response('Foto não encontrada.', { status: 404 })
      const result = await client.storage.from('store-products').download(path)
      if (result.error || !result.data) throw new Error('Foto indisponível.')
      return new Response(result.data, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } })
    } catch (error) {
      console.error('Merchant photo unavailable', error)
      return new Response('Foto temporariamente indisponível.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
  } } },
})