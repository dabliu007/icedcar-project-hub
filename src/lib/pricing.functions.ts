import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'

export const getStorePricing = createServerFn({ method: 'GET' }).handler(async () => {
  const { readStorePricing } = await import('./pricing-settings.server')
  return readStorePricing()
})
export const storePricingQuery = () => queryOptions({ queryKey: ['store-pricing'], queryFn: () => getStorePricing(), staleTime: 0, refetchInterval: 15000 })