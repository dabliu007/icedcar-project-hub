'use client'

import { useEffect } from 'react'
import { CHECKOUT_NAVIGATE_EVENT, openCheckout } from '@/lib/checkout'

/**
 * Botões de compra: levam ao checkout externo na mesma aba, com a atribuição
 * de campanha preservada na URL. Renderizado uma única vez na raiz do app;
 * os botões de compra disparam CHECKOUT_NAVIGATE_EVENT.
 */
export function CheckoutNavigator() {
  useEffect(() => {
    const go = () => openCheckout()
    window.addEventListener(CHECKOUT_NAVIGATE_EVENT, go)
    return () => window.removeEventListener(CHECKOUT_NAVIGATE_EVENT, go)
  }, [])

  return null
}
