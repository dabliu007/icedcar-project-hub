import { Check, Lock, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'

export type StepState = 'active' | 'done' | 'locked'

function StepBadge({ number, state }: { number: number; state: StepState }) {
  return (
    <span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold',
        state === 'done' && 'bg-success text-white',
        state === 'active' && 'bg-checkout-dark text-checkout-dark-foreground',
        state === 'locked' && 'border-2 border-border bg-muted text-muted-foreground',
      )}
    >
      {state === 'done' ? <Check className="size-4" strokeWidth={3} aria-label="Concluído" /> : number}
    </span>
  )
}

/** Cartão de uma etapa aberta do checkout (número, título e o formulário). */
export function SectionCard({
  number,
  title,
  subtitle,
  id,
  children,
}: {
  number: number
  title: string
  subtitle: string
  id: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border-2 border-checkout-dark/80 bg-card p-4 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.18)] sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <StepBadge number={number} state="active" />
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-extrabold leading-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

/**
 * Etapa fechada: concluída (mostra o que o cliente preencheu e o botão "Editar")
 * ou ainda bloqueada (mostra o que falta para liberar).
 */
export function CollapsedStep({
  number,
  title,
  state,
  onEdit,
  children,
}: {
  number: number
  title: string
  state: Exclude<StepState, 'active'>
  onEdit?: () => void
  children?: React.ReactNode
}) {
  return (
    <section
      aria-label={title}
      className={cn('rounded-2xl border bg-card p-4 sm:px-6', state === 'done' ? 'border-success/40' : 'border-border bg-card/60')}
    >
      <div className="flex items-start gap-3">
        <StepBadge number={number} state={state} />
        <div className="min-w-0 flex-1">
          <div className="flex min-h-8 items-center justify-between gap-2">
            <h2 className={cn('text-base font-extrabold', state === 'locked' ? 'text-muted-foreground' : 'text-foreground')}>{title}</h2>
            {state === 'done' && onEdit ? (
              <button type="button" onClick={onEdit} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-primary hover:bg-primary/5" aria-label={`Editar ${title.toLowerCase()}`}>
                <Pencil className="size-3.5" aria-hidden="true" /> Editar
              </button>
            ) : state === 'locked' ? (
              <Lock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            ) : null}
          </div>
          {children && <div className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">{children}</div>}
        </div>
      </div>
    </section>
  )
}
