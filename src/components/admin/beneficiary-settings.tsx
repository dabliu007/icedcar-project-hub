import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { savePaymentBeneficiary } from '@/lib/admin.functions'
import { usePaymentBeneficiary, validatePaymentBeneficiary } from '@/lib/payment-beneficiary'

export function BeneficiarySettings() {
  const current = usePaymentBeneficiary()
  const [name, setName] = useState(current)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const save = useServerFn(savePaymentBeneficiary)
  const client = useQueryClient()
  useEffect(() => { setName(current) }, [current])
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false)
    try {
      const result = await save({ data: { name: validatePaymentBeneficiary(name) } })
      setName(result.name)
      await client.invalidateQueries({ queryKey: ['store-pricing'] })
      setSaved(true)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o beneficiário.') }
    finally { setBusy(false) }
  }
  return <section className="mb-8 border-b pb-8" aria-labelledby="beneficiary-title">
    <h2 id="beneficiary-title" className="mb-5 text-base font-bold">Beneficiário do Pix</h2>
    <form onSubmit={submit} className="flex max-w-2xl flex-col items-stretch gap-4 sm:flex-row sm:items-end">
      <label className="min-w-0 flex-1 text-sm font-semibold">Nome do beneficiário
        <input required minLength={2} maxLength={120} value={name} disabled={busy} onChange={event => { setName(event.target.value); setSaved(false) }} className="mt-2 h-11 w-full min-w-0 rounded-md border bg-card px-3 font-normal" />
      </label>
      <Button type="submit" disabled={busy} className="h-11"><Save className="size-4" />{busy ? 'Salvando…' : 'Salvar beneficiário'}</Button>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    {saved && <p role="status" className="mt-3 text-sm text-success">Beneficiário atualizado.</p>}
  </section>
}
