import { ChevronLeft, Loader2, Lock } from 'lucide-react'

type StepActionsProps = {
  submitLabel: string
  backLabel: string
  onBack: () => void
  secure?: boolean
  loading?: boolean
}

export function StepActions({ submitLabel, backLabel, onBack, secure, loading }: StepActionsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 py-2 text-sm text-neutral-600 hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </button>
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-cta px-6 text-[15px] font-semibold text-white transition-colors hover:bg-cta-hover disabled:opacity-70 sm:w-auto"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            secure && <Lock className="size-4" aria-hidden="true" />
          )}
          {loading ? 'Gerando Pix...' : submitLabel}
        </button>
      </div>
      {secure && (
        <p className="text-center text-xs text-neutral-500 sm:text-right">Pagamento criptografado e processado com segurança.</p>
      )}
    </div>
  )
}
