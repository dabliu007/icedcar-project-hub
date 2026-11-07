import { useSuspenseQuery } from '@tanstack/react-query'
import { PricingContext } from '@/lib/pricing'
import { storePricingQuery } from '@/lib/pricing.functions'

export function PricingProvider({ children }: { children: React.ReactNode }) {
  const { data } = useSuspenseQuery(storePricingQuery())
  return <PricingContext.Provider value={data}>{children}</PricingContext.Provider>
}