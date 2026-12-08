'use client'

import { useEffect, useState } from 'react'
import { LIQUIDA_NATAL_ENDS_AT } from '@/lib/liquida-natal'
import { cn } from '@/lib/utils'

/** Tempo que falta até o fim real da Liquida Natal; null antes da hidratação e depois do fim. */
export function useCampaignTimeLeft() {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setLeft(LIQUIDA_NATAL_ENDS_AT - Date.now())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  if (left === null || left <= 0) return null
  const s = Math.floor(left / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Texto curto: "3d 04h 12m 09s". Some sozinho quando a campanha termina. */
export function CampaignCountdownText({ className, prefix = '' }: { className?: string; prefix?: string }) {
  const t = useCampaignTimeLeft()
  if (!t) return null
  return (
    <>{prefix}<span className={cn('font-mono tabular-nums', className)} role="timer" aria-label={`Faltam ${t.d} dias, ${t.h} horas e ${t.m} minutos`}>
      {t.d > 0 && `${t.d}d `}{pad(t.h)}h {pad(t.m)}m {pad(t.s)}s
    </span></>
  )
}

/** Caixas de contagem para os blocos da oferta. */
export function CampaignCountdownBlocks({ className, dark = false }: { className?: string; dark?: boolean }) {
  const t = useCampaignTimeLeft()
  if (!t) return null
  const parts = [
    { v: t.d, l: 'dias' },
    { v: t.h, l: 'horas' },
    { v: t.m, l: 'min' },
    { v: t.s, l: 'seg' },
  ]
  return (
    <div className={cn('flex items-center gap-1.5', className)} role="timer" aria-label={`Faltam ${t.d} dias, ${t.h} horas e ${t.m} minutos`}>
      {parts.map((p) => (
        <span key={p.l} className={cn('flex w-12 flex-col items-center rounded-lg py-1.5', dark ? 'bg-white/10 text-white' : 'bg-ink text-white')}>
          <span className="font-mono text-base font-bold leading-none tabular-nums">{pad(p.v)}</span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider opacity-70">{p.l}</span>
        </span>
      ))}
    </div>
  )
}
