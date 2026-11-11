import { useEffect, useState } from 'react'
import { useRouterState, Link } from '@tanstack/react-router'
import { Check, Copy, X } from 'lucide-react'
import banner from '@/assets/black-november-popup.webp.asset.json'

const KEY = 'bn-popup-seen'
const HIDDEN = ['/admin', '/checkout', '/obrigado', '/rastreio', '/taxa-alfandegaria']

/** Modal da Black November exibido uma vez por sessão ao abrir a loja. */
export function BlackNovemberPopup() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (HIDDEN.some((p) => path.startsWith(p))) return
    try { if (sessionStorage.getItem(KEY)) return } catch { /* storage bloqueado */ }
    const t = setTimeout(() => setOpen(true), 800)
    return () => clearTimeout(t)
  }, [path])

  const close = () => {
    setOpen(false)
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
  }
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  const copy = async () => {
    try { await navigator.clipboard.writeText('NOVEMBRO') } catch { /* ignore */ }
    setCopied(true)
  }
  return (
    <div role="dialog" aria-modal="true" aria-label="Black November" className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-store-dark/80 p-4 backdrop-blur-sm animate-in fade-in" onClick={close}>
      <div className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-store-dark shadow-2xl ring-1 ring-cta/40 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} aria-label="Fechar" className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-store-dark/70 text-store-on-dark">
          <X className="size-5" />
        </button>
        <img src={banner.url} alt="Black November: 10% de desconto com o cupom NOVEMBRO e copo personalizado de brinde" className="block w-full" />
        <div className="flex flex-col gap-2 p-4">
          <button type="button" onClick={copy} className="flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-cta text-base font-extrabold tracking-widest text-cta">
            {copied ? <><Check className="size-5" /> CUPOM COPIADO</> : <><Copy className="size-5" /> NOVEMBRO</>}
          </button>
          <Link to="/" onClick={close} className="flex h-12 items-center justify-center rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover">
            Quero aproveitar
          </Link>
          <p className="text-center text-[11px] text-store-on-dark/70">Use o cupom no pagamento. Válido enquanto durarem os estoques.</p>
        </div>
      </div>
    </div>
  )
}
