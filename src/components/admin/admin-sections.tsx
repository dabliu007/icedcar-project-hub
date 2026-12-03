import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { useQueryClient } from '@tanstack/react-query'
import { Button, buttonVariants } from '@/components/ui/button'
import { formatBRL } from '@/components/store/cart-context'
import { FileText, ExternalLink, MessageCircle, Truck, Users, Download } from 'lucide-react'
import { syncBrevoContacts, updateReceiptStatus, updateShipping, type getAdminData } from '@/lib/admin.functions'
import { SHIPPING_LABELS, SHIPPING_STATUSES, shippingStatusWithCode } from '@/lib/admin-rules'
import { whatsappLink } from '@/lib/admin-insights'
import { adminDate, type AdminOrder, type AdminSession } from './detail-panel'
import { trackingWhatsAppMessage } from '@/lib/order-tracking'

type Data = Awaited<ReturnType<typeof getAdminData>>
type Receipt = Data['receipts'][number]
const receiptLabels: Record<string, string> = { novo: 'Novo', conferido: 'Conferido', recusado: 'Recusado' }
const Empty = ({ text, icon: Icon }: { text: string; icon: typeof Users }) => <div className="flex min-h-36 flex-col items-center justify-center gap-3 py-8 text-muted-foreground"><Icon className="size-7 opacity-50" /><p className="text-xs">{text}</p></div>

export function ReceiptsView({ receipts, orders, search, openOrder }: { receipts: Receipt[]; orders: AdminOrder[]; search: string; openOrder: (o: AdminOrder) => void }) {
  const update = useServerFn(updateReceiptStatus)
  const qc = useQueryClient()
  const [filter, setFilter] = useState('all')
  const list = receipts.filter(r => (filter === 'all' || r.status === filter) && `${r.order_ref} ${r.customer_name} ${r.contact}`.toLowerCase().includes(search.toLowerCase()))
  async function set(id: string, status: string) { await update({ data: { id, status } }); await qc.invalidateQueries({ queryKey: ['admin-data'] }) }
  return <section className="admin-panel p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Comprovantes enviados</h2><p className="mt-1 text-xs text-muted-foreground">Os clientes enviam pela página de pedido confirmado</p></div>
      <select aria-label="Filtrar comprovantes" value={filter} onChange={e => setFilter(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="all">Todos</option><option value="novo">Novos</option><option value="conferido">Conferidos</option><option value="recusado">Recusados</option></select></div>
    <div className="mt-5 divide-y">{list.map(r => { const order = orders.find(o => o.order_ref.toUpperCase() === r.order_ref); return <div key={r.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
      <div className="flex min-w-0 flex-1 gap-3">
        {r.file_type.startsWith('image/') && r.url ? <a href={r.url} target="_blank" rel="noreferrer"><img src={r.url} alt={`Comprovante do pedido ${r.order_ref}`} className="size-16 shrink-0 rounded-md border object-cover" /></a> : <div className="flex size-16 shrink-0 items-center justify-center rounded-md border"><FileText className="size-6 text-muted-foreground" /></div>}
        <div className="min-w-0"><p className="text-sm font-semibold">Pedido {r.order_ref}</p><p className="mt-1 break-words text-xs text-muted-foreground">{r.customer_name || 'Nome não informado'}{r.contact && ` · ${r.contact}`}</p><p className="mt-1 text-[11px] text-muted-foreground">Enviado em {adminDate(r.created_at)} · {receiptLabels[r.status] ?? r.status}</p>
          {order ? <button onClick={() => openOrder(order)} className="mt-1 text-xs text-primary">Pedido encontrado · {formatBRL(Number(order.amount))} · {order.status === 'paid' ? 'Pago' : 'Não pago'}</button> : <p className="mt-1 text-xs text-muted-foreground">Pedido não encontrado no painel</p>}</div>
      </div>
      <div className="flex flex-wrap items-center gap-2">{r.url && <a className={buttonVariants({ size: 'sm', variant: 'outline' })} href={r.url} target="_blank" rel="noreferrer">Abrir<ExternalLink /></a>}<Button size="sm" variant="outline" disabled={r.status === 'conferido'} onClick={() => set(r.id, 'conferido')}>Conferido</Button><Button size="sm" variant="ghost" disabled={r.status === 'recusado'} onClick={() => set(r.id, 'recusado')}>Recusar</Button></div>
    </div> })}</div>
    {!list.length && <Empty text="Nenhum comprovante recebido" icon={FileText} />}
  </section>
}

type Customer = { key: string; name: string; email: string; phone: string; orders: AdminOrder[]; paid: number; spent: number; last: string; city: string; session?: AdminSession }
export function buildCustomers(orders: AdminOrder[], sessions: AdminSession[]) {
  const map = new Map<string, Customer>()
  const keyOf = (email: string, phone: string) => (email.trim().toLowerCase() || phone.replace(/\D/g, ''))
  for (const o of orders) {
    if (o.kind === 'taxa') continue
    const key = keyOf(o.email, o.phone); if (!key) continue
    const c = map.get(key) ?? { key, name: o.customer_name, email: o.email, phone: o.phone, orders: [], paid: 0, spent: 0, last: o.created_at, city: '' }
    c.orders.push(o); if (o.status === 'paid') { c.paid++; c.spent += Number(o.amount) }
    if (o.created_at > c.last) c.last = o.created_at
    const addr = o.address as { city?: string; state?: string } | null
    if (!c.city && addr?.city) c.city = `${addr.city}${addr.state ? `/${addr.state}` : ''}`
    map.set(key, c)
  }
  for (const s of sessions) {
    if (!s.customer_name && !s.email && !s.phone) continue
    const key = keyOf(s.email, s.phone); if (!key) continue
    const c = map.get(key) ?? { key, name: s.customer_name, email: s.email, phone: s.phone, orders: [], paid: 0, spent: 0, last: s.last_seen, city: s.city }
    c.name ||= s.customer_name; c.phone ||= s.phone; c.email ||= s.email; c.city ||= s.city; c.session ??= s
    if (s.last_seen > c.last) c.last = s.last_seen
    map.set(key, c)
  }
  return [...map.values()].sort((a, b) => b.last.localeCompare(a.last))
}

export function CustomersView({ orders, sessions, search, openOrder, openSession }: { orders: AdminOrder[]; sessions: AdminSession[]; search: string; openOrder: (o: AdminOrder) => void; openSession: (s: AdminSession) => void }) {
  const syncBrevo = useServerFn(syncBrevoContacts)
  const [brevoState, setBrevoState] = useState('')
  async function sync() {
    setBrevoState('Sincronizando…')
    try { const result = await syncBrevo(); setBrevoState(`${result.synced} de ${result.eligible} contatos autorizados sincronizados`) }
    catch (e) { setBrevoState(e instanceof Error ? e.message : 'Falha ao sincronizar') }
  }
  const [filter, setFilter] = useState('all')
  const all = buildCustomers(orders, sessions)
  const list = all.filter(c => (filter === 'all' || (filter === 'buyers' ? c.paid > 0 : c.paid === 0)) && `${c.name} ${c.email} ${c.phone} ${c.city}`.toLowerCase().includes(search.toLowerCase()))
  function exportCsv() {
    const rows = [['Nome', 'E-mail', 'Telefone', 'Cidade', 'Pedidos', 'Pagos', 'Total pago', 'Última atividade'], ...list.map(c => [c.name, c.email, c.phone, c.city, c.orders.length, c.paid, c.spent.toFixed(2).replace('.', ','), adminDate(c.last)])]
    const csv = rows.map(r => r.map(v => { const t = String(v); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"` }).join(';')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'clientes-icedcar.csv'; a.click()
  }
  return <section className="admin-panel p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Clientes e leads</h2><p className="mt-1 text-xs text-muted-foreground">{all.length} contatos · {all.filter(c => c.paid).length} compradores</p></div>
      <div className="flex gap-2"><select aria-label="Filtrar clientes" value={filter} onChange={e => setFilter(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="all">Todos</option><option value="buyers">Compraram</option><option value="leads">Ainda não compraram</option></select><Button size="sm" variant="outline" onClick={exportCsv}><Download />CSV</Button></div></div>
    <div className="mt-4 flex flex-wrap items-center gap-3"><Button size="sm" variant="outline" disabled={brevoState === 'Sincronizando…'} onClick={sync}><Users />Sincronizar Brevo</Button><p role="status" className="text-xs text-muted-foreground">{brevoState || 'Brevo conectada · somente contatos com autorização · sequências aguardam ativação na Brevo'}</p></div>
    <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="text-[10px] uppercase text-muted-foreground"><tr className="border-b"><th className="py-3 pr-3">Cliente</th><th className="pr-3">Contato</th><th className="pr-3">Cidade</th><th className="pr-3">Pedidos</th><th className="pr-3">Total pago</th><th className="pr-3">Última atividade</th><th /></tr></thead>
      <tbody className="divide-y">{list.map(c => { const wa = whatsappLink(c.phone, c.name); return <tr key={c.key}><td className="py-3 pr-3 font-semibold">{c.name || '—'}</td><td className="pr-3"><p className="break-all">{c.email || '—'}</p><p className="text-muted-foreground">{c.phone || '—'}</p></td><td className="pr-3">{c.city || '—'}</td><td className="pr-3">{c.orders.length} {c.paid > 0 && <span className="text-success">({c.paid} pago{c.paid > 1 ? 's' : ''})</span>}</td><td className="pr-3 font-semibold">{formatBRL(c.spent)}</td><td className="pr-3">{adminDate(c.last)}</td>
        <td className="whitespace-nowrap text-right">{wa && <a className={buttonVariants({ size: 'icon', variant: 'ghost' })} aria-label="Chamar no WhatsApp" href={wa} target="_blank" rel="noreferrer"><MessageCircle /></a>}<Button size="sm" variant="outline" onClick={() => c.orders[0] ? openOrder(c.orders[0]) : c.session && openSession(c.session)}>Ver</Button></td></tr> })}</tbody></table></div>
    {!list.length && <Empty text="Nenhum cliente encontrado" icon={Users} />}
  </section>
}

export const shippedMessage = trackingWhatsAppMessage

function ShippingRow({ order, open }: { order: AdminOrder; open: (o: AdminOrder) => void }) {
  const save = useServerFn(updateShipping)
  const qc = useQueryClient()
  const [code, setCode] = useState(order.tracking_code)
  const [status, setStatus] = useState(order.shipping_status)
  const [state, setState] = useState('')
  const dirty = code !== order.tracking_code || status !== order.shipping_status
  async function submit() {
    setState('Salvando…')
    try { await save({ data: { id: order.id, tracking_code: code, shipping_status: status } }); await qc.invalidateQueries({ queryKey: ['admin-data'] }); setState('Salvo') } catch (e) { setState(e instanceof Error ? e.message : 'Erro ao salvar') }
  }
  const wa = whatsappLink(order.phone, order.customer_name)
  const addr = order.address as { city?: string; state?: string; cep?: string } | null
  return <div className="flex flex-wrap items-end justify-between gap-4 py-4">
    <button onClick={() => open(order)} className="min-w-0 flex-1 text-left"><p className="text-sm font-semibold">{order.order_ref} · {order.customer_name}</p><p className="mt-1 text-xs text-muted-foreground">{addr?.city ? `${addr.city}${addr.state ? `/${addr.state}` : ''}` : 'Endereço no pedido'} · Pago em {order.paid_at ? adminDate(order.paid_at) : '—'}</p>{order.shipping_updated_at && <p className="mt-1 text-[11px] text-muted-foreground">Atualizado em {adminDate(order.shipping_updated_at)}</p>}</button>
    <div className="flex flex-wrap items-center gap-2">
      <input aria-label={`Código de rastreio do pedido ${order.order_ref}`} value={code} onChange={e => { setCode(e.target.value); setStatus(prev => shippingStatusWithCode(e.target.value, prev)) }} onKeyDown={e => { if (e.key === 'Enter' && dirty) void submit() }} placeholder="Colar código da transportadora" maxLength={60} className="h-9 w-44 rounded-md border bg-card px-3 text-xs" />
      <select aria-label={`Status do envio do pedido ${order.order_ref}`} value={status} onChange={e => setStatus(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs">{SHIPPING_STATUSES.map(s => <option key={s} value={s}>{SHIPPING_LABELS[s]}</option>)}</select>
      <Button size="sm" disabled={!dirty || state === 'Salvando…'} onClick={submit}>Salvar</Button>
      {wa && order.tracking_code && <a className={buttonVariants({ size: 'sm', variant: 'outline' })} href={`${wa.split('?')[0]}?text=${encodeURIComponent(shippedMessage(order.customer_name, order.tracking_code))}`} target="_blank" rel="noreferrer"><MessageCircle />Enviar código</a>}
      {order.tracking_code && <Button size="sm" variant="outline" onClick={() => { void navigator.clipboard.writeText(shippedMessage(order.customer_name, order.tracking_code)); setState('Mensagem copiada') }}>Copiar mensagem</Button>}
      {state && <span className="text-[11px] text-muted-foreground">{state}</span>}
    </div>
  </div>
}

export function ShippingView({ orders, search, open }: { orders: AdminOrder[]; search: string; open: (o: AdminOrder) => void }) {
  const [filter, setFilter] = useState('pending')
  const paid = orders.filter(o => o.status === 'paid' && o.kind !== 'taxa')
  const list = paid.filter(o => (filter === 'all' || (filter === 'pending' ? o.shipping_status !== 'entregue' && !o.tracking_code : o.shipping_status === filter)) && `${o.order_ref} ${o.customer_name} ${o.tracking_code}`.toLowerCase().includes(search.toLowerCase()))
  return <section className="admin-panel p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Rastreio dos pedidos pagos</h2><p className="mt-1 text-xs text-muted-foreground">{paid.filter(o => !o.tracking_code).length} sem código · {paid.filter(o => o.shipping_status === 'entregue').length} entregues</p></div>
      <select aria-label="Filtrar envios" value={filter} onChange={e => setFilter(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="pending">Sem código de rastreio</option><option value="all">Todos</option>{SHIPPING_STATUSES.map(s => <option key={s} value={s}>{SHIPPING_LABELS[s]}</option>)}</select></div>
    <div className="mt-3 divide-y">{list.map(o => <ShippingRow key={o.id + o.tracking_code + o.shipping_status} order={o} open={open} />)}</div>
    {!list.length && <Empty text="Nenhum pedido neste filtro" icon={Truck} />}
  </section>
}
