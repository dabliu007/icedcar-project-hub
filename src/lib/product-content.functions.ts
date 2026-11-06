import { createServerFn } from '@tanstack/react-start'
import { createClient } from '@supabase/supabase-js'
import { queryOptions } from '@tanstack/react-query'
import type { Database } from '@/integrations/supabase/types'
import type { ProductContent } from './product-content'

// Server-side cache: signed links last 1h, so reuse a result for 10 min instead of
// querying the database and storage on every home page visit (main cause of slow first byte).
let cache: { at: number; data: ProductContent[] } | null = null
let inflight: Promise<ProductContent[]> | null = null
const CACHE_MS = 10 * 60_000

export const getProductContent = createServerFn({ method: 'GET' }).handler(async (): Promise<ProductContent[]> => {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data
  if (!inflight) inflight = loadProductContent().then(data => { cache = { at: Date.now(), data }; return data }).finally(() => { inflight = null })
  return inflight
})

async function loadProductContent(): Promise<ProductContent[]> {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!
  const client = createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers)
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
      headers.set('apikey', key)
      return fetch(input, { ...init, headers })
    } },
  })
  const { data, error } = await client.from('store_product_content').select('slug,title,summary,description,images,updated_at')
  if (error) throw new Error('Não foi possível carregar os produtos.')
  const rows = (data ?? []) as unknown as ProductContent[]
  const paths = rows.flatMap(row => row.images.map(photo => photo.path))
  const signed = paths.length ? await client.storage.from('store-products').createSignedUrls(paths, 3600) : { data: [], error: null }
  if (signed.error) throw new Error('Não foi possível carregar as fotos.')
  const urls = new Map((signed.data ?? []).map(item => [item.path, item.signedUrl]))
  // Storage stays private; return only short-lived links, never internal server addresses.
  const browserBase = import.meta.env.VITE_SUPABASE_URL
  return rows.map(row => ({ ...row, images: row.images.map(photo => {
    const signedUrl = urls.get(photo.path)
    const url = signedUrl ? `${browserBase}${new URL(signedUrl).pathname}${new URL(signedUrl).search}` : undefined
    return { ...photo, url }
  }) }))
}
export const productContentQuery = () => queryOptions({ queryKey: ['product-content'], queryFn: () => getProductContent(), staleTime: 60_000 })