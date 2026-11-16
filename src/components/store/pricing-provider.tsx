import { useEffect, useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useRouterState } from '@tanstack/react-router'
import { PricingContext, isTiktokAdVisit, pricingForVisit } from '@/lib/pricing'
import { storePricingQuery } from '@/lib/pricing.functions'
import { getTracking } from '@/lib/utm'

export function PricingProvider({ children }: { children: React.ReactNode }) {
  const { data } = useSuspenseQuery(storePricingQuery())
  const href = useRouterState({ select: (s) => s.location.href })
  const [tiktokAd, setTiktokAd] = useState(false)
  // Lido após a hidratação: a origem fica no navegador por 30 dias.
  useEffect(() => { setTiktokAd(isTiktokAdVisit(getTracking())) }, [href])
  return <PricingContext.Provider value={pricingForVisit(data, tiktokAd)}>{children}</PricingContext.Provider>
}
