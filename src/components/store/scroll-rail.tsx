'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type ScrollRailProps = {
  /** Accessible name for the track. */
  label: string
  /** Card sizes and the desktop grid; the mobile track is a full-width slider. */
  className?: string
  children: ReactNode
}

const arrow =
  'flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-ink transition-colors active:bg-neutral-100 disabled:opacity-30'

/** Swipeable track with no visible scrollbar and arrow buttons to move sideways. */
export function ScrollRail({ label, className, children }: ScrollRailProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setAtStart(track.scrollLeft <= 4)
    setAtEnd(track.scrollLeft >= max - 4)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    sync()
    track.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    const settle = window.setTimeout(sync, 400)
    return () => {
      track.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      window.clearTimeout(settle)
    }
  }, [sync])

  const moveTo = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * Math.round(track.clientWidth * 0.9), behavior: 'smooth' })
  }

  return (
    <div className="min-w-0">
      <ul
        ref={trackRef}
        aria-label={label}
        className={cn(
          'no-scrollbar relative flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 md:gap-5 md:scroll-px-0 md:px-0',
          className,
        )}
      >
        {children}
      </ul>
      <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
        <button type="button" onClick={() => moveTo(-1)} disabled={atStart} aria-label="Anterior" className={arrow}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => moveTo(1)} disabled={atEnd} aria-label="Próximo" className={arrow}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
