import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { getAdminData, findOrdersByCpf } from '@/lib/admin.functions'
import { isLive, isAbandoned } from '@/lib/admin-rules'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { formatBRL } from '@/components/store/cart-context'
import { Home, ChartNoAxesCombined, Globe2, ShoppingCart, ShoppingBag, Store, Search, LogOut, Menu, X, RefreshCw, ArrowUpRight, Users, CircleDollarSign, Monitor, Smartphone, ChevronRight, Package, Clock, CheckCircle2, MapPin, FileText, Contact, Truck, ShieldAlert } from 'lucide-react'
import { ReceiptsView, CustomersView, ShippingView } from './admin-sections'
import { LiveMonitor } from './live-monitor'
import { GatewaySettings } from './gateway-settings'
import { SecurityLog } from './security-log'
import { GoogleConversions } from './google-conversions'
import { ProductManager } from './product-manager'
import { WorldMap } from './world-map'
import { DetailPanel, type AdminSession } from './detail-panel'
import { SalesOpportunities } from './sales-opportunities'
import { VisitFlow } from './visit-flow'
import { attribution, checkoutStage } from '@/lib/admin-insights'
type View = 'home' | 'orders' | 'carts' | 'live' | 'receipts' | 'customers' | 'shipping' | 'gateways' | 'products' | 'security' | 'googleConversions'
const nav = [{ id: 'home' as const, label: 'Início', icon: Home }, { id: 'products' as const, label: 'Produtos', icon: Package }, { id: 'orders' as const, label: 'Pedidos', icon: ShoppingBag }, { id: 'carts' as const, label: 'Carrinhos abandonados', icon: ShoppingCart }, { id: 'live' as const, label: 'Live View', icon: Globe2 }, { id: 'receipts' as const, label: 'Comprovantes', icon: FileText }, { id: 'customers' as const, label: 'Clientes', icon: Contact }, { id: 'shipping' as const, label: 'Rastreio', icon: Truck }, { id: 'gateways' as const, label: 'Gateways Pix', icon: CircleDollarSign }, { id: 'googleConversions' as const, label: 'Conversões Google', icon: CircleDollarSign }, { id: 'security' as const, label: 'Segurança', icon: ShieldAlert }]
type Data = Awaited<ReturnType<typeof getAdminData>>
type Order = Data['orders'][number]
const date = (value: string) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })
const labels: Record<string, string> = { paid: 'Pago', pending: 'Aguardando Pix', cancelled: 'Cancelado / expirado' }
export function AdminDashboard({ view = 'home' }: { view?: View }) {
  const fetchData = useServerFn(getAdminData)
  const query = useQuery({ queryKey: ['admin-data'], queryFn: () => fetchData(), refetchInterval: 5_000, retry: false })
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('today')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [cpfMatches, setCpfMatches] = useState<Set<string> | null>(null)
  const findByCpf = useServerFn(findOrdersByCpf)
  const cpfDigits = search.replace(/\D/g, '')
  useEffect(() => {
    if (cpfDigits.length !== 11) { setCpfMatches(null); return }
    let active = true
    const timer = setTimeout(() => { findByCpf({ data: { cpf: cpfDigits } }).then(r => { if (active) setCpfMatches(new Set(r.ids)) }).catch(() => { if (active) setCpfMatches(new Set()) }) }, 400)
    return () => { active = false; clearTimeout(timer) }
  }, [cpfDigits])
  const [status, setStatus] = useState('all')
  const [kind, setKind] = useState('all')
  const [selected, setSelected] = useState<Order | null>(null)
  const [selectedSession, setSelectedSession] = useState<AdminSession | null>(null)
  const [liveFilter, setLiveFilter] = useState('all')
  const orders = query.data?.orders ?? []
  const receipts = query.data?.receipts ?? []
  const newReceipts = receipts.filter(r => r.status === 'novo').length
  const sessions = query.data?.sessions ?? []
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const interval = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(interval) }, [])
  const live = sessions.filter(s => isLive(s.last_seen, now, s.is_visible))
  const paidSessions = new Set(orders.filter(o => o.status === 'paid').map(o => o.session_id).filter((id): id is string => Boolean(id)))
  const carts = sessions.filter(s => isAbandoned(s, paidSessions, now))
  const today = new Date(`${new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })}T00:00:00-03:00`)
  const dayAfter = (day: Date, days: number) => new Date(day.getTime() + days * 86400000)
  const range = period === 'today' ? { from: today.getTime(), to: dayAfter(today, 1).getTime() }
    : period === 'yesterday' ? { from: dayAfter(today, -1).getTime(), to: today.getTime() }
    : period === 'before-yesterday' ? { from: dayAfter(today, -2).getTime(), to: dayAfter(today, -1).getTime() }
    : period === 'custom' ? { from: customFrom ? Date.parse(`${customFrom}T00:00:00-03:00`) : 0, to: customTo ? dayAfter(new Date(`${customTo}T00:00:00-03:00`), 1).getTime() : Number.MAX_SAFE_INTEGER }
    : { from: dayAfter(today, -(Number(period) - 1)).getTime(), to: dayAfter(today, 1).getTime() }
  const cutoff = range.from
  const inRange = (value: string) => { const time = Date.parse(value); return time >= range.from && time < range.to }
  const filteredOrders = orders.filter(o => inRange(o.created_at))
  const filteredSessions = sessions.filter(s => inRange(s.created_at))
  const paid = filteredOrders.filter(o => o.status === 'paid')
  const generated = filteredOrders.reduce((sum, o) => sum + Number(o.amount), 0)
  const revenue = paid.reduce((sum, o) => sum + Number(o.amount), 0)
  const pages = Object.entries(live.reduce<Record<string, number>>((acc, s) => { acc[s.page] = (acc[s.page] ?? 0) + 1; return acc }, {})).sort((a, b) => b[1] - a[1])
  const cities = [...new Set(filteredSessions.map(s => s.city).filter(Boolean))]
  const visibleOrders = filteredOrders.filter(o => (status === 'all' || o.status === status) && (kind === 'all' || o.kind === kind) && (!search || `${o.order_ref} ${o.customer_name} ${o.email}`.toLowerCase().includes(search.toLowerCase()) || (cpfMatches?.has(o.id) ?? false)))
  const visibleCarts = carts.filter(s => Date.parse(s.last_seen) >= cutoff && `${s.customer_name} ${s.email} ${s.phone}`.toLowerCase().includes(search.toLowerCase()))
  const visibleLive = live.filter(s => (liveFilter === 'all' || s.page === '/checkout' && (liveFilter === 'checkout' || s.checkout_step === 3)) && `${s.customer_name} ${s.page} ${s.email}`.toLowerCase().includes(search.toLowerCase()))
  async function logout() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }) }
  const title = view === 'home' ? 'Olá!' : nav.find(n => n.id === view)?.label
  const paths = { home: '/admin', orders: '/admin/pedidos', carts: '/admin/carrinhos', live: '/admin/visitantes', receipts: '/admin/comprovantes', customers: '/admin/clientes', shipping: '/admin/rastreio', gateways: '/admin/gateways', products: '/admin/produtos', security: '/admin/seguranca', googleConversions: '/admin/google-conversoes' } as const
  return <div className="admin-theme min-h-dvh bg-background text-foreground">
    {menu && <div className="fixed inset-0 z-40 bg-foreground/20 lg:hidden" onClick={() => setMenu(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r bg-muted px-3 py-6 transition-transform lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-3"><img src="/brand/icedcar-logo.svg" alt="IcedCar" className="h-8 w-28" /><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Fechar menu" onClick={() => setMenu(false)}><X /></Button></div>
      <div className="mt-7 flex h-10 items-center gap-2 rounded-md border bg-card px-3"><Search className="size-4 text-muted-foreground" /><input aria-label="Buscar pedidos ou carrinhos" placeholder="Pedido, nome, CPF ou e-mail…" value={search} onChange={e => setSearch(e.target.value)} className="min-w-0 w-full bg-transparent text-xs outline-none" /></div>
      <p className="mb-3 mt-7 px-3 text-[10px] font-bold uppercase text-muted-foreground">Principal</p>
      <nav className="space-y-1">{nav.map(n => <Link key={n.id} to={paths[n.id]} onClick={() => setMenu(false)} className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-[13px] ${view === n.id ? 'border bg-card font-bold' : 'text-foreground/75 hover:bg-card/70'}`}><n.icon className="size-4 text-muted-foreground" />{n.label}{n.id === 'live' && <span className="ml-auto size-1.5 rounded-full bg-success" />}{n.id === 'receipts' && newReceipts > 0 && <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">{newReceipts}</span>}</Link>)}</nav>
      <div className="mt-auto border-t pt-5"><Link to="/" className="flex items-center gap-3 px-3 py-3 text-[13px]"><Store className="size-4 text-muted-foreground" />Loja virtual<ArrowUpRight className="ml-auto size-3" /></Link><Button variant="ghost" onClick={logout} className="w-full justify-start px-3 text-[13px]"><LogOut />Sair da conta</Button></div>
    </aside>
    <main className="px-5 py-7 lg:ml-60 lg:px-10 xl:px-16"><div className="mx-auto max-w-7xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Button variant="outline" size="icon" className="lg:hidden" onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu /></Button><h1 className="text-xl font-bold">{title}</h1></div><div className="flex items-center gap-3"><span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className={`size-1.5 rounded-full ${query.isError ? 'bg-destructive' : 'bg-success'}`} />{query.isError ? 'Sem conexão' : 'Atualização a cada 5s'}</span><select aria-label="Período" value={period} onChange={e => setPeriod(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="today">Hoje</option><option value="yesterday">Ontem</option><option value="before-yesterday">Anteontem</option><option value="7">Últimos 7 dias</option><option value="15">Últimos 15 dias</option><option value="30">Últimos 30 dias</option><option value="custom">Personalizado</option></select>{period === 'custom' && <span className="flex items-center gap-2"><input aria-label="Data inicial" type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="h-9 rounded-md border bg-card px-2 text-xs" /><input aria-label="Data final" type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="h-9 rounded-md border bg-card px-2 text-xs" /></span>}<Button variant="outline" size="icon" aria-label="Atualizar dados" title="Atualizar dados" onClick={() => query.refetch()}><RefreshCw className={query.isFetching ? 'animate-spin' : ''} /></Button></div></header>
      {query.isPending ? <div role="status" className="py-24 text-center text-muted-foreground">Carregando painel…</div> : query.isError ? <section className="py-20 text-center"><LockNotice message={query.error.message} /><Button variant="outline" onClick={() => query.refetch()} className="mt-5">Tentar novamente</Button></section> : <>
      <div className="admin-panel mb-7 grid grid-cols-2 divide-x divide-y sm:divide-y-0 xl:grid-cols-4">{[{ label: 'Visitantes agora', value: live.length, icon: Users, live: true }, { label: 'Pedidos gerados', value: formatBRL(generated), icon: CircleDollarSign }, { label: 'Pedidos no período', value: filteredOrders.length, icon: ShoppingBag }, { label: 'Taxa de conversão', value: `${(filteredSessions.length ? paid.length / filteredSessions.length * 100 : 0).toFixed(1).replace('.', ',')}%`, icon: ChartNoAxesCombined }].map(s => <div key={s.label} className="min-w-0 px-5 py-6"><p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{s.label}{s.live && <span className="text-[9px] text-success">● Live</span>}</p><div className="mt-3 flex items-center gap-2"><s.icon className="size-4 shrink-0 text-muted-foreground" /><strong className="break-words text-lg">{s.value}</strong></div></div>)}</div>
      {(view === 'home' || view === 'orders' || view === 'carts') && <SalesOpportunities live={live} carts={visibleCarts} open={setSelectedSession} />}
      {(view === 'home' || view === 'live') && <VisitFlow from={range.from} to={range.to} />}
      {view === 'home' && <><div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]"><section className="admin-panel p-5"><h2 className="text-sm font-bold">Alcance geográfico</h2><p className="mt-1 text-xs text-muted-foreground">Acessos à loja no período</p><WorldMap countries={[...new Set(filteredSessions.map(s => s.country).filter(Boolean))]} /><div className="mt-4 grid grid-cols-3 divide-x rounded-md border">{[{ label: 'Cidades alcançadas', value: cities.length }, { label: 'Visitantes', value: filteredSessions.length }, { label: 'Países', value: new Set(filteredSessions.map(s => s.country).filter(Boolean)).size }].map(s => <div className="min-w-0 p-3" key={s.label}><p className="text-[10px] text-muted-foreground">{s.label}</p><p className="mt-2 text-xl font-bold">{s.value}</p></div>)}</div></section>
      <section className="admin-panel flex flex-col p-5"><div className="flex items-center justify-between"><h2 className="text-sm font-bold">Visão das vendas</h2><Package className="size-4 text-primary" /></div><div className="mt-6 flex items-center gap-4 border-b pb-6"><div className="flex size-12 items-center justify-center rounded-md bg-secondary text-primary"><CheckCircle2 className="size-6" /></div><div><p className="text-xs text-muted-foreground">Receita confirmada</p><p className="mt-1 text-2xl font-bold">{formatBRL(revenue)}</p></div></div><dl className="mt-2 divide-y text-xs">{[{ label: 'Pagamentos confirmados', value: paid.length }, { label: 'Aguardando pagamento', value: filteredOrders.filter(o => o.status === 'pending').length }, { label: 'Carrinhos abandonados', value: carts.length }, { label: 'Ticket médio pago', value: formatBRL(paid.length ? revenue / paid.length : 0) }].map(s => <div className="flex justify-between gap-3 py-4" key={s.label}><dt className="text-muted-foreground">{s.label}</dt><dd className="font-bold">{s.value}</dd></div>)}</dl><Link to="/admin/pedidos" className="mt-auto flex h-10 items-center justify-center gap-3 rounded-md bg-primary text-xs font-bold text-primary-foreground">Ver todos os pedidos<ArrowUpRight className="size-4" /></Link></section></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2"><section className="admin-panel p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold">Últimos pedidos</h2><Link to="/admin/pedidos" className="text-xs text-primary">Ver todos</Link></div>{filteredOrders.length ? filteredOrders.slice(0, 5).map(o => <Button key={o.id} variant="ghost" className="h-auto w-full justify-between rounded-none border-b px-0 py-3 text-xs" onClick={() => setSelected(o)}><span className="min-w-0 truncate text-left">{o.customer_name}<span className="mt-1 block text-[10px] text-muted-foreground">{o.order_ref}</span></span><span>{formatBRL(Number(o.amount))}</span><ChevronRight /></Button>) : <Empty text="Nenhum pedido neste período" icon={ShoppingBag} />}</section><section className="admin-panel p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold">Páginas ao vivo</h2><Link to="/admin/visitantes" className="text-xs text-primary">Live View</Link></div>{pages.length ? pages.map(([page, count]) => <div key={page} className="flex justify-between border-b py-3 text-xs"><span className="min-w-0 break-all">{page}</span><span className="ml-3 font-bold">{count}</span></div>) : <Empty text="Nenhum visitante ativo agora" icon={Globe2} />}</section></div></>}
      {view === 'orders' && <section className="admin-panel p-5"><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="text-sm font-bold">Pedidos <span className="ml-2 text-muted-foreground">{visibleOrders.length}</span></h2><select aria-label="Status do pedido" value={status} onChange={e => setStatus(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="all">Todos os status</option><option value="paid">Pagos</option><option value="pending">Aguardando Pix</option><option value="cancelled">Cancelados / expirados</option></select><select aria-label="Tipo do pedido" value={kind} onChange={e => setKind(e.target.value)} className="h-9 rounded-md border bg-card px-3 text-xs"><option value="all">Produtos e taxas</option><option value="produto">Só produtos</option><option value="taxa">Só taxa alfandegária</option></select></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="border-y bg-muted text-muted-foreground"><tr>{['Pedido / data', 'Cliente', 'Valor', 'Pagamento', 'Pix copiado', 'Origem / campanha', ''].map((h, i) => <th key={i} className="p-3 font-medium">{h}</th>)}</tr></thead><tbody>{visibleOrders.map(o => <tr className="border-b" key={o.id}><td className="p-3 font-semibold">{o.order_ref}{o.kind === 'taxa' && <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">Taxa alfandegária</span>}<span className="mt-1 block text-[10px] font-normal text-muted-foreground">{date(o.created_at)}</span></td><td className="p-3">{o.customer_name}<span className="mt-1 block text-[10px] text-muted-foreground">{o.email}</span></td><td className="p-3 font-bold">{formatBRL(Number(o.amount))}</td><td className="p-3"><StatusBadge status={o.status} /></td><td className="p-3">{o.pix_copied_at ? <span className="font-semibold text-success">Sim{o.pix_copy_count > 1 ? ` (${o.pix_copy_count}x)` : ''}<span className="mt-1 block text-[10px] font-normal text-muted-foreground">{date(o.pix_copied_at)}</span></span> : <span className="text-muted-foreground">Não</span>}</td><td className="p-3"><span>{attribution(o.tracking).origin}</span><span className="mt-1 block text-[10px] text-muted-foreground">{attribution(o.tracking).campaign}</span></td><td><Button variant="ghost" size="icon" aria-label={`Ver pedido ${o.order_ref}`} onClick={() => setSelected(o)}><ChevronRight /></Button></td></tr>)}</tbody></table></div>{!visibleOrders.length && <Empty text="Nenhum pedido encontrado" icon={ShoppingBag} />}</section>}
      {view === 'carts' && <section className="admin-panel p-5"><h2 className="text-sm font-bold">Carrinhos sem atividade há 1 minuto</h2><p className="mt-1 text-xs text-muted-foreground">Somente com nome, telefone e e-mail · sem pagamento confirmado · período pela última atividade</p><div className="mt-5 divide-y">{visibleCarts.map(s => <div key={s.id} className="flex flex-wrap items-start justify-between gap-4 py-5"><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{s.customer_name || 'Visitante não identificado'}</p><p className="mt-1 break-words text-xs text-muted-foreground">{s.email || 'E-mail não informado'} {s.phone && ` · ${s.phone}`}</p><p className="mt-3 break-words text-xs">{Array.isArray(s.cart) ? s.cart.map(item => typeof item === 'object' && item && 'title' in item ? String(item.title) : '').join(', ') : ''}</p><p className="mt-2 text-[11px] text-muted-foreground">{checkoutStage(s.page,s.checkout_step)} · Última atividade: {date(s.last_seen)}</p><p className="mt-2 text-[11px] text-muted-foreground">{attribution(s.tracking).origin} · Campanha: {attribution(s.tracking).campaign}</p>{orders.some(o=>o.session_id===s.id && o.status==='pending') && <p className="mt-2 text-xs text-primary">Pix gerado, ainda não pago</p>}</div><div className="flex flex-col items-end gap-3"><strong className="text-sm">{formatBRL(Number(s.cart_total))}</strong><Button size="sm" variant="outline" onClick={()=>setSelectedSession(s)}>Ver carrinho<ChevronRight /></Button></div></div>)}</div>{!visibleCarts.length && <Empty text="Nenhum carrinho abandonado encontrado" icon={ShoppingCart} />}</section>}
      {view === 'receipts' && <ReceiptsView receipts={receipts} orders={orders} search={search} openOrder={setSelected} />}
      {view === 'customers' && <CustomersView orders={orders} sessions={sessions} search={search} openOrder={setSelected} openSession={setSelectedSession} />}
      {view === 'shipping' && <ShippingView orders={orders} search={search} open={setSelected} />}
      {view === 'gateways' && <GatewaySettings />}
      {view === 'products' && <ProductManager />}
      {view === 'security' && <SecurityLog />}
      {view === 'googleConversions' && <GoogleConversions />}
      {view === 'live' && <LiveMonitor sessions={sessions} now={now} open={setSelectedSession} />}
      <footer className="mt-6 flex flex-wrap justify-between gap-2 text-[10px] text-muted-foreground"><span>IcedCar · Administração</span><span>Atualizado às {query.data && new Date(query.data.updatedAt).toLocaleTimeString('pt-BR')}</span></footer>
      </>}
    </div></main>
    {(selected || selectedSession) && <DetailPanel key={selected?.id || selectedSession?.id} order={selected ? orders.find(o=>o.id===selected.id) || selected : undefined} session={selectedSession ? sessions.find(s=>s.id===selectedSession.id) || selectedSession : selected ? sessions.find(s=>s.id===selected.session_id) : undefined} orders={orders} close={()=>{setSelected(null);setSelectedSession(null)}} />}

  </div>
}
function StatusBadge({ status }: { status: string }) { return <span className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-semibold ${status === 'paid' ? 'bg-success/10 text-success' : status === 'pending' ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'}`}>{status === 'paid' ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}{labels[status] ?? status}</span> }
function Empty({ text, icon: Icon }: { text: string; icon: typeof Users }) { return <div className="flex min-h-36 flex-col items-center justify-center gap-3 py-8 text-muted-foreground"><Icon className="size-7 opacity-50" /><p className="text-xs">{text}</p></div> }
function LockNotice({ message }: { message: string }) { return <><h2 className="text-lg font-bold">Acesso indisponível</h2><p className="mt-2 text-sm text-muted-foreground">{message}</p></> }