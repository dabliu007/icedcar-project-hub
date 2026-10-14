import { ChevronLeft, Loader2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'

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
        <Button variant="link"
          type="button"
          onClick={onBack}
          className="h-auto gap-1 px-0 py-2 text-sm"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Button>
        <Button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="h-12 w-full gap-2 whitespace-normal rounded-md px-6 text-sm font-semibold hover:bg-checkout-blue-hover sm:w-auto sm:min-w-40"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            secure && <Lock className="size-4" aria-hidden="true" />
          )}
          {loading ? 'Gerando Pix...' : submitLabel}
        </Button>
      </div>
      {secure && (
        <p className="text-center text-xs text-neutral-500 sm:text-right">Pagamento criptografado e processado com segurança.</p>
      )}
    </div>
  )
}
