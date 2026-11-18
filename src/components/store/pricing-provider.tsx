import { useEffect, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useRouterState } from '@tanstack/react-router'
import { PricingContext, priceOriginForVisit, pricingForVisit, type PriceOrigin } from '@/lib/pricing'
import { storePricingQuery } from '@/lib/pricing.functions'
import { getTracking } from '@/lib/utm'

export function PricingProvider({ children }: { children: React.ReactNode }) {
  const { data } = useSuspenseQuery(storePricingQuery())
  const href = useRouterState({ select: (s) => s.location.href })
  const [origin, setOrigin] = useState<PriceOrigin>('organic')
  // Lido após a hidratação: a origem fica no navegador por 30 dias.
  useEffect(() => { setOrigin(priceOriginForVisit(getTracking())) }, [href])
  return <PricingContext.Provider value={pricingForVisit(data, origin)}>{children}</PricingContext.Provider>
}
