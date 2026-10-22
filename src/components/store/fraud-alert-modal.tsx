import { useEffect, useState } from 'react'
import Image from '@/lib/shims/image'
import { useRouterState } from '@tanstack/react-router'
import avisoAsset from '@/assets/comunicado-oficial.webp.asset.json'

const STORAGE_KEY = 'icedcar-aviso-visto'
/** O comunicado de golpe aparece na home e nas páginas sensíveis; anúncios trazem tráfego para a home, então o aviso precisa aparecer lá. */
const ALLOWED_PATHS = ['/', '/rastreio', '/politicas/reembolso', '/politicas/entrega']

export function FraudAlertModal() {
  const [open, setOpen] = useState(false)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const allowed = ALLOWED_PATHS.includes(pathname.replace(/\/+$/, '') || '/')

  useEffect(() => {
    if (typeof window === 'undefined' || !allowed) {
      setOpen(false)
      return
    }
    if (!window.sessionStorage.getItem(STORAGE_KEY)) {
      setOpen(true)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [allowed])

  if (!open) return null

  const close = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore
    }
    setOpen(false)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Aviso importante sobre golpes"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto overflow-hidden rounded-2xl bg-ink shadow-2xl">
        <button
          type="button"
          onClick={close}
          aria-label="Fechar aviso"
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-2xl font-bold text-white transition hover:bg-black/80"
        >
          ×
        </button>
        <Image
          src={avisoAsset.url}
          alt="Comunicado oficial Ice Car Brasil: compras feitas antes de 12/10/2026 ou fora do site oficial www.icecar.com.br devem ser tratadas como suspeitas de fraude."
          className="h-auto w-full"
          width={720}
          height={864}
        />
        <div className="flex justify-center p-4">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-xl bg-amber-500 px-6 py-3 text-base font-bold text-black transition hover:bg-amber-400 sm:w-auto sm:px-10"
          >
            Entendi, continuar no site
          </button>
        </div>
      </div>
    </div>
  )
}
