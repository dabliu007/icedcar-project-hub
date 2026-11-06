import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { ShieldAlert, X } from 'lucide-react'

const KEY = 'fraud-warning-seen'
const HIDDEN = ['/admin', '/checkout', '/obrigado', '/nota-fiscal', '/rastreio', '/taxa-alfandegaria']

/** Aviso antifraude exibido uma vez por sessão ao abrir a loja. */
export function FraudWarningPopup() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const [open, setOpen] = useState(false)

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
  return (
    <div role="dialog" aria-modal="true" aria-label="Aviso de segurança" className="fixed inset-0 z-[60] flex items-center justify-center bg-store-dark/80 p-4 backdrop-blur-sm animate-in fade-in" onClick={close}>
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-store-dark shadow-2xl ring-1 ring-destructive/50 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} aria-label="Fechar" className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-store-dark/70 text-store-on-dark">
          <X className="size-5" />
        </button>
        <div className="flex flex-col gap-3 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="size-9 shrink-0 text-destructive" />
            <h2 className="text-lg font-extrabold uppercase leading-tight text-store-on-dark sm:text-xl">
              Atenção: golpistas estão se passando por nós
            </h2>
          </div>
          <ul className="flex flex-col gap-2 text-sm leading-snug text-store-on-dark/90">
            <li>
              • <strong>Pedimos pagamentos por WhatsApp, sim.</strong> A única atendente oficial da nossa equipe pelo
              WhatsApp é a <strong>Larissa</strong>. Qualquer outro tipo de contato é golpe.
            </li>
            <li>
              • Nossos produtos <strong>não custam menos que R$ 150</strong>. Qualquer valor abaixo disso é golpe,
              desconfie.
            </li>
            <li>
              • Compre somente no <strong>www.icecar.com.br</strong>.
            </li>
          </ul>
          <button type="button" onClick={close} className="mt-1 flex h-12 items-center justify-center rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover">
            Entendi, estou no site oficial
          </button>
        </div>
      </div>
    </div>
  )
}
