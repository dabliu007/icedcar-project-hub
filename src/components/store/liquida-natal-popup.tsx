import { useEffect, useState } from 'react'
import { useRouterState, Link } from '@tanstack/react-router'
import { Check, Copy, Gift, Snowflake, X } from 'lucide-react'

const KEY = 'liquida-natal-seen'
const HIDDEN = ['/admin', '/checkout', '/obrigado', '/rastreio', '/taxa-alfandegaria']

/** Modal sazonal preservado para uso somente quando o dono quiser reativá-lo. */
export function LiquidaNatalPopup() {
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
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  const copy = async () => {
    try { await navigator.clipboard.writeText('NATAL') } catch { /* ignore */ }
    setCopied(true)
  }
  return (
    <div role="dialog" aria-modal="true" aria-label="Liquida Natal" className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-store-overlay p-4 backdrop-blur-sm animate-in fade-in" onClick={close}>
      <div className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-christmas-snow shadow-2xl ring-1 ring-christmas-gold/60 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} aria-label="Fechar" className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-christmas-pine text-christmas-snow">
          <X className="size-5" />
        </button>
        <div className="relative overflow-hidden bg-christmas-pine px-6 py-8 text-center text-christmas-snow">
          <Snowflake className="absolute left-4 top-5 size-12 text-christmas-snow/15" aria-hidden="true" />
          <Snowflake className="absolute bottom-3 right-5 size-16 text-christmas-snow/15" aria-hidden="true" />
          <Gift className="relative mx-auto size-10 text-christmas-gold" aria-hidden="true" />
          <p className="relative mt-3 text-xs font-bold uppercase tracking-[0.3em] text-christmas-gold">Chegou a</p>
          <h2 className="relative mt-1 text-4xl font-extrabold">Liquida Natal</h2>
          <p className="relative mt-2 text-sm text-christmas-snow/85">Um presente com a cara do seu carro.</p>
        </div>
        <div className="flex flex-col gap-4 p-5 text-center text-christmas-pine">
          <p className="text-sm leading-relaxed">Até 18/12: <strong>10% OFF no total com o cupom NATAL</strong> e copo personalizado de brinde nas compras da campanha.</p>
          <button type="button" onClick={copy} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-christmas-red text-base font-extrabold tracking-wide text-christmas-red">
            {copied ? <><Check className="size-5" /> CUPOM COPIADO</> : <><Copy className="size-5" /> NATAL</>}
          </button>
          <Link to="/" onClick={close} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-cta text-sm font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover">
            Quero aproveitar
          </Link>
          <p className="text-xs text-muted-foreground">Válido somente enquanto durarem os estoques.</p>
        </div>
      </div>
    </div>
  )
}
