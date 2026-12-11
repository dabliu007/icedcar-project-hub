import { BeneficiarySettings } from './beneficiary-settings'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { ArrowUp, ArrowDown, Save, KeyRound, ShieldCheck, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getGatewaySettings, saveGatewayPriority, saveGatewayCredentials } from '@/lib/admin.functions'
import { GATEWAYS, GATEWAY_LABELS, usesSingleKey, type Gateway } from '@/lib/gateway-rules'

export function GatewaySettings() {
  const load = useServerFn(getGatewaySettings)
  const query = useQuery({ queryKey: ['gateway-settings'], queryFn: () => load(), retry: false })
  if (query.isPending) return <p role="status">Carregando gateways…</p>
  if (query.isError) return <p role="alert">{query.error.message}</p>
  return <><BeneficiarySettings /><GatewayEditor key={query.data.updatedAt ?? 'default'} settings={query.data} /></>
}
function GatewayEditor({ settings }: { settings: Awaited<ReturnType<typeof getGatewaySettings>> }) {
  const [priority, setPriority] = useState<Gateway[]>(settings.priority)
  const [editing, setEditing] = useState<Gateway | null>(null)
  const [publicKey, setPublicKey] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const client = useQueryClient()
  const saveOrder = useServerFn(saveGatewayPriority)
  const saveKeys = useServerFn(saveGatewayCredentials)
  function move(index: number, direction: number) {
    const next = [...priority]; const target = index + direction
    const a = next[index]; const b = next[target]
    if (!a || !b) return
    next[index] = b; next[target] = a; setPriority(next)
  }
  function clear() { setEditing(null); setPublicKey(''); setSecretKey(''); setApiKey('') }
  async function save() {
    setBusy(true); setNotice('')
    try { await saveOrder({ data: { priority } }); setNotice('Prioridade salva.'); await client.invalidateQueries({ queryKey: ['gateway-settings'] }) }
    catch { setNotice('Não foi possível salvar a prioridade.') } finally { setBusy(false) }
  }
  async function credentials(event: React.FormEvent) {
    event.preventDefault(); if (!editing) return
    setBusy(true); setNotice('')
    try { await saveKeys({ data: { gateway: editing, credentials: usesSingleKey(editing) ? { apiKey } : { publicKey, secretKey } } }); clear(); setNotice('Chaves salvas com segurança.'); await client.invalidateQueries({ queryKey: ['gateway-settings'] }) }
    catch { setNotice('Não foi possível salvar as chaves.') } finally { setBusy(false) }
  }
  return <div className="space-y-8">
    <section className="border-b pb-8"><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="text-base font-bold">Pix do produto principal</h2><Button onClick={save} disabled={busy}><Save className="size-4" />Salvar prioridade</Button></div>
      <ol className="space-y-3">{priority.map((gateway, index) => <li key={gateway} className="flex flex-wrap items-center gap-4 rounded-md border bg-card p-4"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold">{index + 1}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-bold">{GATEWAY_LABELS[gateway]}</h3><p className={`mt-1 text-xs ${settings.configured[gateway] ? 'text-success' : 'text-destructive'}`}>{settings.configured[gateway] ? 'Chaves configuradas' : 'Chaves não configuradas'} · {index === 0 ? 'Principal' : 'Reserva'}</p></div><div className="flex gap-1"><Button variant="ghost" size="icon" aria-label={`Subir ${GATEWAY_LABELS[gateway]}`} title="Subir prioridade" disabled={index === 0 || busy} onClick={() => move(index, -1)}><ArrowUp /></Button><Button variant="ghost" size="icon" aria-label={`Descer ${GATEWAY_LABELS[gateway]}`} title="Descer prioridade" disabled={index === priority.length - 1 || busy} onClick={() => move(index, 1)}><ArrowDown /></Button>{gateway !== 'masterfy' && <Button variant="outline" size="sm" disabled={busy} onClick={() => { clear(); setEditing(gateway) }}><KeyRound className="size-4" />Alterar chaves</Button>}<Button variant="ghost" size="icon" title="Desativar gateway" aria-label={`Desativar ${GATEWAY_LABELS[gateway]}`} disabled={priority.length === 1 || busy} onClick={() => setPriority(priority.filter(g => g !== gateway))}><X /></Button></div></li>)}</ol>
      <div className="mt-4 flex flex-wrap gap-2">{GATEWAYS.filter(g => !priority.includes(g)).map(g => <Button key={g} variant="outline" disabled={busy} onClick={() => setPriority([...priority, g])}><Plus />{GATEWAY_LABELS[g]}</Button>)}</div>
    </section>
    {editing && <form onSubmit={credentials} className="max-w-xl space-y-4 border-b pb-6"><h2 className="font-bold">Chaves · {GATEWAY_LABELS[editing]}</h2>{usesSingleKey(editing) ? <label className="block text-sm">API Key<input autoComplete="off" type="password" required value={apiKey} onChange={e => setApiKey(e.target.value)} className="mt-2 h-10 w-full rounded-md border bg-card px-3" /></label> : <><label className="block text-sm">{editing === 'mangofy' ? 'Store Code' : editing === 'syncpay' ? 'Client ID' : 'Public Key'}<input autoComplete="off" type="password" required value={publicKey} onChange={e => setPublicKey(e.target.value)} className="mt-2 h-10 w-full rounded-md border bg-card px-3" /></label><label className="block text-sm">{editing === 'mangofy' ? 'API Key' : editing === 'syncpay' ? 'Client Secret' : 'Secret Key'}<input autoComplete="off" type="password" required value={secretKey} onChange={e => setSecretKey(e.target.value)} className="mt-2 h-10 w-full rounded-md border bg-card px-3" /></label></>}<div className="flex gap-3"><Button type="submit" disabled={busy}><Save />Salvar chaves</Button><Button type="button" variant="outline" disabled={busy} onClick={clear}>Cancelar</Button></div></form>}
    <section className="flex items-start gap-3"><ShieldCheck className="size-5 shrink-0 text-success" /><div><h2 className="text-sm font-bold">Taxa alfandegária e nota fiscal</h2><p className="mt-1 text-xs text-muted-foreground">VenusPay quando selecionada como principal; caso contrário, Codefy → Invictus Pay → Blackcat → Umbrella.</p></div></section>
    {notice && <p role="status" className="text-sm">{notice}</p>}
  </div>
}