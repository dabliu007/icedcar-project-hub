import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { ArrowRight, Users, Paintbrush, ShoppingCart, ReceiptText, BadgeCheck, RefreshCw } from 'lucide-react'
import { getAdminVisitFlow } from '@/lib/admin.functions'
import { Button } from '@/components/ui/button'

export function VisitFlow({ from, to }: { from: number; to: number }) {
  const fetchFlow = useServerFn(getAdminVisitFlow)
  const valid = Number.isFinite(from) && Number.isFinite(to) && to > from && to - from <= 366 * 86400000
  const query = useQuery({ queryKey: ['admin-visit-flow', from, to], queryFn: () => fetchFlow({ data: { from: new Date(from).toISOString(), to: new Date(to).toISOString() } }), enabled: valid, refetchInterval: 30_000, retry: false })
  const data = query.data
  const stages = [
    { label: 'Visitaram o site', count: data?.visits, icon: Users },
    { label: 'Foram personalizar', count: data?.personalized, icon: Paintbrush },
    { label: 'Foram ao checkout', count: data?.checkout, icon: ShoppingCart },
    { label: 'Geraram pedido', count: data?.generated, icon: ReceiptText },
    { label: 'Pagaram', count: data?.paid, icon: BadgeCheck },
  ]
  return <section aria-label="Fluxo de visitas" className="mb-7 border-y py-6">
    <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold">Fluxo de visitas</h2><p className="mt-1 text-xs text-muted-foreground">Período selecionado · horário de Brasília</p></div><Button variant="outline" size="icon" aria-label="Atualizar fluxo de visitas" disabled={!valid || query.isFetching} onClick={() => query.refetch()}><RefreshCw className={query.isFetching ? 'animate-spin' : ''} /></Button></div>
    {!valid ? <p role="alert" className="text-sm text-destructive">Selecione as duas datas, em ordem, para um período de até 366 dias.</p> : query.isError ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive"><p>Não foi possível atualizar o fluxo de visitas.</p><Button variant="outline" size="sm" onClick={() => query.refetch()}>Tentar novamente</Button></div> : query.isPending ? <p role="status" className="py-8 text-sm text-muted-foreground">Carregando fluxo de visitas…</p> : <>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{stages.map((stage, index) => <li key={stage.label} className="relative min-w-0 border-b py-4 sm:border-b-0 sm:border-l sm:px-4"><div className="mb-4 flex items-center justify-between"><stage.icon className={`size-5 ${index === 4 ? 'text-success' : 'text-primary'}`} />{index < 4 && <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />}</div><strong className="block text-3xl tabular-nums">{stage.count?.toLocaleString('pt-BR')}</strong><span className="mt-2 block text-xs">{stage.label}</span></li>)}</ol>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-xs"><span>Pedidos de produto gerados: <strong>{data?.orders.toLocaleString('pt-BR')}</strong></span><span>Pedidos de produto pagos: <strong className="text-success">{data?.paidOrders.toLocaleString('pt-BR')}</strong></span></div>
      <p className="mt-3 max-w-4xl text-[11px] leading-relaxed text-muted-foreground">Uma contagem por visita em cada etapa, mesmo com retornos ou vários pedidos. Visitas não identificam pessoas únicas. Cada etapa conta a atividade no período; não exige passagem pela etapa anterior. Pagamentos usam a data da confirmação. O histórico guarda as últimas 30 mudanças por visita, portanto etapas antigas podem estar incompletas.</p>
      {Boolean(data && (data.unlinkedOrders || data.unlinkedPaidOrders)) && <p className="mt-2 text-[11px] text-muted-foreground">Sem vínculo com uma visita: {data?.unlinkedOrders} pedidos gerados e {data?.unlinkedPaidOrders} pagos. Incluídos nos totais de pedidos, não nas contagens de visitas.</p>}
    </>}
  </section>
}