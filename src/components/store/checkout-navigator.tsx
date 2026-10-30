'use client'

import { useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import { CHECKOUT_NAVIGATE_EVENT } from '@/lib/checkout'

/**
 * Botões de compra: leva ao checkout sem recarregar o site (o carrinho já está
 * em memória). Renderizado uma única vez na raiz do app; os botões de compra
 * disparam CHECKOUT_NAVIGATE_EVENT.
 */
export function CheckoutNavigator() {
  const router = useRouter()

  useEffect(() => {
    const go = () => {
      if (router.state.location.pathname === '/checkout') return
      void router.navigate({ to: '/checkout' })
    }
    window.addEventListener(CHECKOUT_NAVIGATE_EVENT, go)
    return () => window.removeEventListener(CHECKOUT_NAVIGATE_EVENT, go)
  }, [router])

  return null
}
