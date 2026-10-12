import { useEffect, useState } from 'react'
import { Image } from '@/lib/shims/image'
import avisoAsset from '@/assets/aviso-icedcar.png.asset.json'

const STORAGE_KEY = 'icedcar-aviso-visto'

export function FraudAlertModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.sessionStorage.getItem(STORAGE_KEY)) {
      setOpen(true)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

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
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-ink shadow-2xl">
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
          alt="Atenção: golpistas estão copiando a marca IcedCar para aplicar golpes. As únicas compras deverão ser feitas no site oficial icecar.com.br. Compras feitas em outro domínio não são de nossa responsabilidade."
          className="h-auto w-full"
          width={1745}
          height={872}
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
