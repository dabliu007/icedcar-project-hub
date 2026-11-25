import { useEffect, useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { getGoogleConversions, resendGoogleConversion } from '@/lib/admin.functions'
import { offlineCsv, pickClickId } from '@/lib/google-conversions'

type Row = Awaited<ReturnType<typeof getGoogleConversions>>['rows'][number]
const LABEL: Record<string, string> = { pending: 'Pendente', sent: 'Enviado', failed: 'Falhou', no_click_id: 'Sem click ID', retracted: 'Estornado', legacy: 'Antigo (navegador)' }

export function GoogleConversions() {
  const load = useServerFn(getGoogleConversions)
  const resend = useServerFn(resendGoogleConversion)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const refresh = () => load().then(r => setRows(r.rows)).catch(() => setError('Não foi possível carregar.'))
  useEffect(() => { void refresh() }, [])
  const exportCsv = () => {
    const blob = new Blob([offlineCsv(rows ?? [])], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `google-conversoes-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
  }
  const counts = (rows ?? []).reduce<Record<string, number>>((m, r) => ({ ...m, [r.google_conversion_status]: (m[r.google_conversion_status] ?? 0) + 1 }), {})
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Conversões Google Ads</h2>
          <p className="text-sm text-muted-foreground">Vendas pagas dos últimos 90 dias enviadas pelo servidor às contas do Google Ads.</p>
        </div>
        <button onClick={exportCsv} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Exportar CSV</button>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">{Object.entries(counts).map(([k, v]) => <span key={k} className="rounded-full border px-3 py-1">{LABEL[k] ?? k}: {v}</span>)}</div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!rows ? <p className="text-sm text-muted-foreground">Carregando…</p> : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left"><tr>{['Pedido', 'Cliente', 'Valor', 'Pago em', 'Clique', 'Status', 'Erro', ''].map(h => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>{rows.map(r => {
              const click = pickClickId(r.tracking)
              return (
                <tr key={r.id} className="border-t align-top">
                  <td className="px-3 py-2 font-mono">{r.order_ref}</td>
                  <td className="px-3 py-2">{r.customer_name.split(' ')[0]}</td>
                  <td className="px-3 py-2">{r.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td className="px-3 py-2">{r.paid_at ? new Date(r.paid_at).toLocaleString('pt-BR') : '—'}</td>
                  <td className="px-3 py-2">{click ? click.type : '—'}</td>
                  <td className="px-3 py-2">{r.status === 'cancelled' ? 'Cancelado · ' : ''}{LABEL[r.google_conversion_status] ?? r.google_conversion_status}{r.google_conversion_attempts ? ` (${r.google_conversion_attempts}x)` : ''}</td>
                  <td className="max-w-xs px-3 py-2 text-xs text-muted-foreground">{r.google_conversion_error ?? ''}</td>
                  <td className="px-3 py-2">{r.status === 'paid' && r.google_conversion_status !== 'sent' && click && (
                    <button disabled={busy === r.id} onClick={async () => { setBusy(r.id); try { await resend({ data: { id: r.id } }) } finally { setBusy(''); void refresh() } }} className="rounded border px-2 py-1 text-xs">{busy === r.id ? 'Enviando…' : 'Reenviar'}</button>
                  )}</td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}
