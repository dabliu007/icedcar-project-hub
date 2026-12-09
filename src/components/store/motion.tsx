'use client'

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * Entrada suave ao rolar. O conteúdo é renderizado normalmente no servidor (SEO, sem JS);
 * depois da hidratação, só o que ainda está abaixo da tela é escondido e aparece ao chegar nele.
 */
export function Reveal({
  as: Tag = 'div',
  children,
  className,
  delay = 0,
  scale = false,
  style,
  ...rest
}: {
  as?: ElementType
  children: ReactNode
  className?: string
  delay?: number
  scale?: boolean
  style?: CSSProperties
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    el.setAttribute('data-hidden', '')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.removeAttribute('data-hidden')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      className={cn('ic-reveal', scale && 'ic-reveal-scale', className)}
      style={{ ...style, ['--ic-delay' as string]: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Número que sobe até o valor quando aparece na tela. Mostra o valor final sem JS. */
export function CountUp({ to, suffix = '', duration = 1400, className }: { to: number; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(to)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    setValue(0)
    let raf = 0
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        setValue(Math.round(to * (1 - Math.pow(1 - t, 3))))
        if (t < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, duration])

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {value}
      {suffix}
    </span>
  )
}

/** Inclinação 3D que segue o mouse (só em telas com ponteiro fino; no toque fica parado). */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || event.pointerType !== 'mouse' || prefersReducedMotion()) return
    const r = el.getBoundingClientRect()
    const x = (event.clientX - r.left) / r.width
    const y = (event.clientY - r.top) / r.height
    el.style.transform = `perspective(1000px) rotateY(${(x - 0.5) * max}deg) rotateX(${(0.5 - y) * max}deg)`
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }

  function onLeave() {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={cn('ic-tilt relative', className)}>
      {children}
      <span aria-hidden="true" className="ic-tilt-shine pointer-events-none absolute inset-0 rounded-[inherit]" />
    </div>
  )
}

/** Cristais de gelo subindo devagar: decorativo, CSS puro e desligado para quem prefere menos movimento. */
export function Frost({ count = 18, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('ic-frost', className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            ['--s' as string]: `${2 + (i % 4)}px`,
            ['--d' as string]: `${9 + (i % 5) * 2.2}s`,
            ['--delay' as string]: `${-(i * 0.9)}s`,
            ['--x' as string]: `${((i % 3) - 1) * 40}px`,
          }}
        />
      ))}
    </div>
  )
}

/** Vídeo decorativo que só baixa e toca quando aparece na tela, sempre sem som. */
export function LazyLoopVideo({ src, poster, className, label }: { src: string; poster: string; className?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v || typeof IntersectionObserver === 'undefined') return
    if (prefersReducedMotion()) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (!v.src) v.src = src
            void v.play().catch(() => undefined)
          } else v.pause()
        }
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    />
  )
}
