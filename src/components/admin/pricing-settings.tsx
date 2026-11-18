import { useState } from 'react'
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { Save, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { storePricingQuery } from '@/lib/pricing.functions'
import { saveStorePricing } from '@/lib/admin.functions'
import { validateStorePricing } from '@/lib/pricing-settings'
import { formatBRL } from '@/components/store/cart-context'

export function PricingSettings() {
  const { data: pricing } = useSuspenseQuery(storePricingQuery())
  const [prices, setPrices] = useState({ price: pricing.price.toFixed(2).replace('.', ','), googlePrice: (pricing.googlePrice ?? pricing.price).toFixed(2).replace('.', ','), facebookPrice: (pricing.facebookPrice ?? pricing.price).toFixed(2).replace('.', ','), tiktokPrice: (pricing.tiktokPrice ?? 99.9).toFixed(2).replace('.', ',') })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const save = useServerFn(saveStorePricing)
  const client = useQueryClient()
  const router = useRouter()
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false)
    try {
      const values = validateStorePricing({ price: prices.price.replace(',', '.'), googlePrice: prices.googlePrice.replace(',', '.'), facebookPrice: prices.facebookPrice.replace(',', '.'), tiktokPrice: prices.tiktokPrice.replace(',', '.') })
      await save({ data: values })
      await client.invalidateQueries({ queryKey: ['store-pricing'] })
      await router.invalidate()
      setSaved(true)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar os preços.') }
    finally { setBusy(false) }
  }
  return <section className="mb-8 border-y py-6" aria-labelledby="global-prices-title">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 id="global-prices-title" className="text-sm font-bold">Preços de todos os coolers</h2><span className="text-xs text-muted-foreground">Atual: {formatBRL(pricing.price)}</span></div>
    <form onSubmit={submit} className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {([['price', 'Orgânico / outras fontes'], ['googlePrice', 'Google'], ['facebookPrice', 'Facebook'], ['tiktokPrice', 'TikTok']] as const).map(([key, label]) => <label key={key} className="min-w-0 text-xs font-semibold">Preço para {label} (R$)<input aria-label={`Preço para ${label}`} inputMode="decimal" value={prices[key]} disabled={busy} onChange={e => { setPrices(current => ({ ...current, [key]: e.target.value })); setSaved(false) }} className="mt-2 h-11 w-full min-w-0 rounded-md border bg-card px-3 text-base font-normal" required /></label>)}
      <Button type="submit" disabled={busy} className="h-11 sm:col-span-2 sm:justify-self-end"><Save className="size-4" />{busy ? 'Salvando…' : 'Salvar preços'}</Button>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    {saved && <p role="status" className="mt-3 flex items-center gap-2 text-sm text-success"><Check className="size-4" />Preços atualizados.</p>}
  </section>
}
