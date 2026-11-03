'use client'

import { useEffect, useState } from 'react'

/** Contagem regressiva persistida por sessão (não reinicia ao recarregar a página). */
export function useCountdown(key: string, minutes: number) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    let start = Date.now()
    try {
      const saved = Number(sessionStorage.getItem(key))
      if (saved && Date.now() - saved < minutes * 60_000) start = saved
      else sessionStorage.setItem(key, String(start))
    } catch {
      // storage bloqueado: conta a partir de agora
    }
    const tick = () => setLeft(Math.max(0, minutes * 60_000 - (Date.now() - start)))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [key, minutes])
  return left
}

export function formatClock(ms: number) {
  const s = Math.ceil(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
