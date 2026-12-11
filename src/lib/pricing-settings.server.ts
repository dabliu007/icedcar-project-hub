import { PAYMENT_BENEFICIARY } from './payment-beneficiary'
import { createClient } from '@supabase/supabase-js'
import { DEFAULT_STORE_PRICING, validateStorePricing, type StorePricing } from './pricing-settings'

/** Read on every request: prices must not rely on per-worker mutable caches. */
export async function readStorePricing(): Promise<StorePricing> {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!
  const client = createClient(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers)
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
      headers.set('apikey', key)
      return fetch(input, { ...init, headers })
    } },
  })
  const { data, error } = await client.from('store_pricing_settings').select('price,google_price,facebook_price,tiktok_price,payment_beneficiary').eq('id', true).maybeSingle()
  if (error) throw new Error('Não foi possível carregar os preços. Tente novamente.')
  return data ? { paymentBeneficiary: data.payment_beneficiary || PAYMENT_BENEFICIARY, ...validateStorePricing({ price: data.price, googlePrice: data.google_price ?? data.price, facebookPrice: data.facebook_price ?? data.price, tiktokPrice: data.tiktok_price ?? DEFAULT_STORE_PRICING.tiktokPrice }), compareAt: DEFAULT_STORE_PRICING.compareAt } : DEFAULT_STORE_PRICING
}