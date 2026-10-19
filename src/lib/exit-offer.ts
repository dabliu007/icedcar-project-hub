import { useEffect, useState } from 'react'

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

/** Indica se o visitante aceitou a oferta de saída (back redirect). */
export function useOfferActive() {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const sync = () => setActive(isOfferActive())
    sync()
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])
  return active
}
