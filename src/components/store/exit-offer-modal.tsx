import { useEffect, useRef, useState } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { activateOffer, isOfferActive, useOfferActive } from '@/lib/exit-offer'
import { usePricing } from '@/lib/pricing'
import { formatBRL } from './cart-context'

const SHOWN_KEY = 'icedcar-oferta-saida-vista'
const BLOCKED = ['/checkout', '/obrigado']

function alreadyShown() {
  try {
    return window.sessionStorage.getItem(SHOWN_KEY) === '1'
  } catch {
    return false
  }
}

export function ExitOfferModal() {
  const [open, setOpen] = useState(false)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useNavigate()
  const armed = useRef(false)
  const offerActive = useOfferActive()
  const { price, compareAt, offerPrice } = usePricing(offerActive)

  useEffect(() => {
    if (BLOCKED.some((p) => pathname.startsWith(p))) return
    if (alreadyShown() || isOfferActive()) return

    const show = () => {
      if (alreadyShown() || isOfferActive()) return
      try {
        window.sessionStorage.setItem(SHOWN_KEY, '1')
      } catch {
        // ignore
      }
      setOpen(true)
    }

    const start = Date.now()
    // Back redirect: adiciona uma entrada no histórico; ao voltar, mostra a oferta.
    if (!armed.current) {
      armed.current = true
      window.history.pushState({ ...(window.history.state ?? {}), icedcarExit: true }, '', window.location.href)
    }
    const onPop = () => {
      if (Date.now() - start > 800 && !alreadyShown() && !isOfferActive()) {
        window.history.pushState({ ...(window.history.state ?? {}), icedcarExit: true }, '', window.location.href)
        show()
      }
    }
    // Computador: mouse saindo pelo topo da janela.
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - start > 5000) show()
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('mouseout', onLeave)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('mouseout', onLeave)
    }
  }, [pathname])

  if (!open) return null

  const accept = () => {
    activateOffer()
    setOpen(false)
    navigate({ to: '/personalizar' })
    setTimeout(() => document.getElementById('comprar')?.scrollIntoView({ behavior: 'smooth' }), 300)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Oferta especial"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Fechar oferta"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xl font-bold text-neutral-600"
        >
          ×
        </button>
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">Espera! Oferta só agora</p>
        <h2 className="mt-2 text-2xl font-extrabold leading-tight text-neutral-900">
          Leve seu IcedCar personalizado por menos
        </h2>
        <div className="mt-4">
          <span className="text-sm text-neutral-400 line-through">{formatBRL(Math.max(price, compareAt))}</span>
          <div className="text-4xl font-black text-orange-600">{formatBRL(offerPrice)}</div>
          <p className="mt-1 text-sm text-neutral-600">no Pix, válido só nesta visita</p>
        </div>
        <button
          type="button"
          onClick={accept}
          className="mt-5 w-full rounded-xl bg-orange-600 px-6 py-3.5 text-base font-bold text-white transition hover:bg-orange-500"
        >
          Quero por {formatBRL(offerPrice)}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="mt-3 text-sm text-neutral-500 underline">
          Não, obrigado
        </button>
      </div>
    </div>
  )
}
