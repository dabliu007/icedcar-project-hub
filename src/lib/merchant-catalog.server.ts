import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/integrations/supabase/types'
import type { ProductContent } from './product-content'

// Called only inside public route handlers. Existing anon RLS exposes product copy/photos only.
export function merchantPublicClient() {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']
  const url = process.env['SUPABASE_URL']
  if (!key || !url) throw new Error('Catálogo indisponível.')
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers)
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
      headers.set('apikey', key)
      return fetch(input, { ...init, headers })
    } },
  })
}

export async function readMerchantCatalog() {
  const { data, error } = await merchantPublicClient().from('store_product_content').select('slug,title,summary,description,images,updated_at')
  if (error) throw new Error('Não foi possível carregar o catálogo.')
  return (data ?? []) as unknown as ProductContent[]
}