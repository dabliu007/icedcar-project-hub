import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { ShieldAlert, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

const KEY = 'fraud-warning-seen'
const HIDDEN = ['/admin', '/checkout', '/obrigado', '/rastreio', '/taxa-alfandegaria']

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
    <div role="dialog" aria-modal="true" aria-label="Aviso de segurança" className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-store-dark/80 p-4 backdrop-blur-sm animate-in fade-in" onClick={close}>
      <div className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-store-dark shadow-2xl ring-1 ring-destructive/50 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="icon" type="button" onClick={close} aria-label="Fechar" className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-store-dark/70 text-store-on-dark">
          <X className="size-5" />
        </Button>
        <div className="flex flex-col gap-4 p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <ShieldAlert className="size-9 shrink-0 text-destructive" />
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-store-on-dark/60">
                Comunicado oficial
              </p>
              <h2 className="text-lg font-extrabold uppercase leading-tight text-store-on-dark sm:text-xl">
                Aviso importante de segurança
              </h2>
            </div>
          </div>
          <ul className="flex flex-col gap-3 border-t border-store-on-dark/15 pt-4 text-sm leading-relaxed text-store-on-dark/90">
            <li>
              A única atendente oficial da nossa equipe pelo WhatsApp é a <strong>Larissa</strong>. Qualquer outro
              contato em nome da IcedCar deve ser tratado como golpe.
            </li>
            <li>
              Nossos produtos não são vendidos por menos de <strong>R$ 150</strong>. Qualquer oferta abaixo desse valor
              é fraude.
            </li>
            <li>
              O Reclame Aqui da Ice Car não condiz com nossa empresa: as reclamações são referentes a golpes do produto em outro CNPJ. Qualquer dúvida, acione o nosso suporte.
            </li>
            <li>
              Não temos nenhum vínculo com <strong>Gelaki</strong> nem com outros sites que copiam a Ice Car. Compras
              feitas na Gelaki são <strong>golpes</strong>: não temos responsabilidade alguma por compras realizadas
              fora do canal oficial, que é <strong>www.icecar.com.br</strong>.
            </li>
            <li>
              Todas as compras realizadas até o dia <strong>23/11/26</strong> já foram despachadas e estão em trânsito
              para entrega no endereço final.
            </li>
          </ul>
          <Button type="button" onClick={close} className="mt-1 flex h-12 items-center justify-center rounded-xl bg-cta text-base font-bold uppercase tracking-wide text-primary-foreground hover:bg-cta-hover">
            Entendi, estou no site oficial
          </Button>
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-store-on-dark/45">
            Equipe IcedCar Brasil
          </p>
        </div>
      </div>
    </div>
  )
}
