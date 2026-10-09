'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

function msUntilMidnight() {
  const now = new Date()
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)
  return Math.max(end.getTime() - now.getTime(), 0)
}

function split(ms: number) {
  const total = Math.floor(ms / 1000)
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((n) =>
    String(n).padStart(2, '0'),
  )
}

export function useCountdown() {
  const [ms, setMs] = useState<number | null>(null)
  useEffect(() => {
    setMs(msUntilMidnight())
    const id = setInterval(() => setMs(msUntilMidnight()), 1000)
    return () => clearInterval(id)
  }, [])
  return ms === null ? ['--', '--', '--'] : split(ms)
}

export function InlineCountdown({ className }: { className?: string }) {
  const [h, m, s] = useCountdown()
  return (
    <span className={cn('font-mono tabular-nums', className)} aria-label={`${h} horas, ${m} minutos e ${s} segundos`}>
      {h}:{m}:{s}
    </span>
  )
}

export function BlockCountdown({ dark = false }: { dark?: boolean }) {
  const parts = useCountdown()
  const labels = ['horas', 'min', 'seg']
  return (
    <div className="flex items-center gap-2" role="timer" aria-label="Tempo restante da oferta">
      {parts.map((value, i) => (
        <div key={labels[i]} className="flex items-center gap-2">
          <div
            className={cn(
              'flex w-14 flex-col items-center rounded-xl py-2',
              dark ? 'bg-white/10 text-white' : 'bg-ink text-white',
            )}
          >
            <span className="font-mono text-xl font-bold tabular-nums leading-none">{value}</span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-wider opacity-70">{labels[i]}</span>
          </div>
          {i < parts.length - 1 && (
            <span className={cn('text-lg font-bold', dark ? 'text-white/50' : 'text-ink/40')} aria-hidden="true">
              :
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
