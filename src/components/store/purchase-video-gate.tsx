'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { LockKeyhole, Play, Volume2, VolumeX } from 'lucide-react'
import videoAsset from '@/assets/comprar-video.mp4.asset.json'
import posterAsset from '@/assets/comprar-video-poster.webp.asset.json'
import { useRouter } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { CHECKOUT_NAVIGATE_EVENT } from '@/lib/checkout'
import {
  isPurchaseVideoComplete,
  purchaseVideoProgress,
  PURCHASE_VIDEO_EVENT,
  PURCHASE_VIDEO_HEADLINE,
} from '@/lib/purchase-video'

/**
 * Vídeo de pagamento seguro. NÃO está montado: o cliente não precisa mais
 * assistir (fora do fluxo desde 30/10/2026). Mantido no projeto, junto com
 * src/lib/purchase-video.ts e os vídeos em src/assets, para poder voltar a
 * usá-lo: basta montar <PurchaseVideoGate /> em src/routes/__root.tsx.
 */
export function PurchaseVideoGate() {
  const [open, setOpen] = useState(false)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [failed, setFailed] = useState(false)
  const [watched, setWatched] = useState(false)
  const [progress, setProgress] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const continueRef = useRef<(() => void) | null>(null)
  const router = useRouter()

  // Botões de compra: vai ao checkout sem recarregar o site (carrinho já em memória).
  useEffect(() => {
    const go = () => {
      if (router.state.location.pathname === '/checkout') return
      void router.navigate({ to: '/checkout' })
    }
    window.addEventListener(CHECKOUT_NAVIGATE_EVENT, go)
    return () => window.removeEventListener(CHECKOUT_NAVIGATE_EVENT, go)
  }, [router])

  const close = useCallback(() => {
    setOpen(false)
    videoRef.current?.pause()
  }, [])

  useEffect(() => {
    const onOpen = (event: Event) => {
      continueRef.current = (event as CustomEvent<{ onContinue?: () => void }>).detail?.onContinue ?? null
      setStarted(false)
      setMuted(false)
      setFailed(false)
      setWatched(false)
      setProgress(0)
      setOpen(true)
    }
    window.addEventListener(PURCHASE_VIDEO_EVENT, onOpen)
    return () => window.removeEventListener(PURCHASE_VIDEO_EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    const video = videoRef.current
    if (video) video.muted = muted
  }, [muted, open])

  if (!open) return null

  const play = () => {
    const video = videoRef.current
    if (!video) {
      setFailed(true)
      return
    }
    video.muted = muted
    void video
      .play()
      .then(() => setStarted(true))
      .catch(() => setFailed(true))
  }

  const onTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    setProgress(purchaseVideoProgress(video.currentTime, video.duration))
    if (isPurchaseVideoComplete({ currentTime: video.currentTime, duration: video.duration })) setWatched(true)
  }

  // Só se segue para o pagamento com o vídeo visto até o fim — ou quando ele
  // não pôde ser reproduzido no aparelho, para nunca prender o cliente.
  const canContinue = watched || failed

  const goToCheckout = () => {
    setOpen(false)
    videoRef.current?.pause()
    const next = continueRef.current
    continueRef.current = null
    next?.()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-video-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92dvh] w-full max-w-sm flex-col items-center overflow-y-auto rounded-2xl border border-border bg-card px-5 py-4 shadow-2xl">
        <div className="flex w-full items-start justify-between gap-3">
          <h2 id="purchase-video-title" className="text-base font-bold leading-snug text-ink">
            {PURCHASE_VIDEO_HEADLINE}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Voltar para a entrega"
            className="-mr-1 -mt-1 shrink-0 rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <span className="block text-xs font-semibold uppercase">voltar</span>
          </button>
        </div>

        <div className="relative mt-3 w-fit max-w-full">
          <video
            ref={videoRef}
            src={videoAsset.url}
            poster={posterAsset.url}
            playsInline
            preload="metadata"
            className="h-[52dvh] max-h-[560px] w-auto max-w-full rounded-xl bg-black object-cover"
            onTimeUpdate={onTimeUpdate}
            onEnded={() => setWatched(true)}
            onError={() => setFailed(true)}
          />
          {!started && (
            <button
              type="button"
              onClick={play}
              className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/45 transition-colors hover:bg-black/30"
              aria-label="Assistir ao vídeo"
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-cta text-white shadow-lg">
                <Play className="size-7 translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          )}
          {started && (
            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              aria-label={muted ? 'Ativar som' : 'Desativar som'}
              className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-black/60 text-white"
            >
              {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            </button>
          )}
          <span
            aria-hidden="true"
            className={cn('absolute inset-x-0 bottom-0 h-1 overflow-hidden rounded-b-xl bg-white/25')}
          >
            <span className="block h-full bg-cta transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
          </span>
        </div>

        <p aria-live="polite" className="mt-3 text-center text-xs text-muted-foreground">
          {canContinue ? 'Obrigado por assistir. É só seguir para o pagamento.' : 'O vídeo precisa terminar para você continuar.'}
        </p>

        <button
          type="button"
          onClick={goToCheckout}
          disabled={!canContinue}
          className={cn(
            'mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[15px] font-bold',
            canContinue ? 'bg-cta text-white hover:bg-cta-hover' : 'cursor-not-allowed bg-muted text-muted-foreground',
          )}
        >
          {!canContinue && <LockKeyhole className="size-4" aria-hidden="true" />}
          {canContinue ? 'Continuar para o pagamento' : 'Assista ao vídeo para continuar'}
        </button>
      </div>
    </div>
  )
}
