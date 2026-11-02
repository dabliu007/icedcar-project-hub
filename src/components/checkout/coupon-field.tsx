import { useState } from 'react'
import { Check, Tag, X } from 'lucide-react'
import { COUPONS, normalizeCoupon } from '@/lib/coupons'

export function CouponField({ value, onChange }: { value: string | null; onChange: (code: string | null) => void }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-success/40 bg-success/10 px-3 py-3">
        <Check className="size-5 shrink-0 text-success" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-sm text-foreground">
          Cupom <strong>{value}</strong> aplicado: <strong className="text-success">{Math.round(COUPONS[value] * 100)}% OFF</strong> no total
        </p>
        <button type="button" onClick={() => onChange(null)} aria-label="Remover cupom" className="text-muted-foreground"><X className="size-4" /></button>
      </div>
    )
  }
  const apply = () => {
    const code = normalizeCoupon(input)
    setError(!code)
    if (code) onChange(code)
  }
  return (
    <div>
      <label htmlFor="coupon" className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Tag className="size-4 text-primary" aria-hidden="true" /> Cupom de desconto
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={input}
          onChange={(e) => { setInput(e.target.value.toUpperCase()); setError(false) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply() } }}
          placeholder="Ex.: NOVEMBRO"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-base uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        <button type="button" onClick={apply} className="h-11 shrink-0 rounded-lg bg-foreground px-4 text-sm font-bold text-background">Aplicar</button>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-destructive">Cupom inválido.</p>}
    </div>
  )
}
