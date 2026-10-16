import { useEffect, useState } from 'react'
import { OFFER_PRICE } from '@/lib/pricing'

const KEY = 'icedcar-oferta-saida'
const EVENT = 'icedcar-offer-change'
let memory = false

export function isOfferActive() {
  try {
    return memory || window.sessionStorage.getItem(KEY) === '1'
  } catch {
    return memory
  }
}

export function activateOffer() {
  memory = true
  try {
    window.sessionStorage.setItem(KEY, '1')
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(EVENT))
}

/** Retorna o preço da oferta de saída quando o visitante aceitou, senão o preço normal. */
export function useOfferPrice(base: number) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const sync = () => { const v = isOfferActive(); console.log('[offer-debug] sync', v); setActive(v) }
    sync()
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])
  return active ? OFFER_PRICE : base
}
