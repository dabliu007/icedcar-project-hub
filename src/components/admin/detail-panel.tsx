import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Button } from '@/components/ui/button'
import { X, MessageCircle, Mail, Phone, Copy, Check, QrCode } from 'lucide-react'
import { formatBRL } from '@/components/store/cart-context'
import { attribution, cartRecoveryMessage, checkoutStage, orderFollowUpMessage, pixCodeMessage, record, whatsappLink } from '@/lib/admin-insights'
import type { getAdminData } from '@/lib/admin.functions'
import { usePricing } from '@/lib/pricing'
import { updateTrackingStage } from '@/lib/admin.functions'
import { TRACKING_STAGES } from '@/lib/delivery-timeline'
import { trackingWhatsAppMessage } from '@/lib/order-tracking'
type Data = Awaited<ReturnType<typeof getAdminData>>
export type AdminOrder = Data['orders'][number]
export type AdminSession = Data['sessions'][number]
export const adminDate = (value: string) => new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })
export function DetailPanel({ order, session, orders, close }: { order?: AdminOrder; session?: AdminSession; orders: AdminOrder[]; close: () => void }) {
  const { discount } = usePricing()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal(); return () => ref.current?.close() }, [])
  const name = order?.customer_name || session?.customer_name || 'Visitante não identificado'
  const phone = order?.phone || session?.phone || ''
  const email = order?.email || session?.email || ''
  const contact = whatsappLink(phone, name === 'Visitante não identificado' ? '' : name)
  const followUp = (value: string) => order?.status === 'paid' && order.tracking_code ? trackingWhatsAppMessage(value, order.tracking_code) : order ? orderFollowUpMessage(value) : cartRecoveryMessage(value, discount)
  const tracking = order?.tracking || session?.tracking
  const source = attribution(tracking)
  const items = order?.items || session?.cart
  const total = Number(order?.amount || session?.cart_total || 0)
  const products = Array.isArray(items) ? items.map(record) : []
  const productTotal = products.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0)
  const related = session ? orders.filter(o => o.session_id === session.id) : []
  const history = session && Array.isArray(session.journey) ? session.journey.map(record).sort((a,b) => Date.parse(String(a.at)) - Date.parse(String(b.at))) : []
  return <dialog ref={ref} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close() }} className="admin-theme m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg border bg-card p-0 text-foreground backdrop:bg-foreground/30"><div className="sticky top-0 z-10 flex items-center justify-between border-b bg-card p-5"><div><h2 className="text-lg font-bold">{order ? `Pedido ${order.order_ref}` : 'Detalhes do visitante / carrinho'}</h2><p className="mt-1 text-xs text-muted-foreground">{order ? ({ paid: 'Pagamento confirmado', pending: 'Aguardando Pix', cancelled: 'Cancelado / expirado' }[order.status] || order.status) : checkoutStage(session?.page || '', session?.checkout_step || 0)}</p></div><Button size="icon" variant="ghost" aria-label="Fechar detalhes" onClick={close}><X /></Button></div><div className="space-y-7 p-5 sm:p-7">
    <section><h3 className="mb-3 text-sm font-bold">Cliente e contato</h3><Fields values={{ Cliente: name, 'E-mail': email, Telefone: phone }} /><div className="mt-3 flex flex-wrap gap-3">{contact && <Button nativeButton={false} render={<a href={contact} target="_blank" rel="noreferrer" />} variant="outline" size="sm"><MessageCircle />Conversar no WhatsApp</Button>}{email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && <Button nativeButton={false} render={<a href={`mailto:${encodeURIComponent(email)}`} />} variant="outline" size="sm"><Mail />Enviar e-mail</Button>}{phone && <CopyButton value={phone} label={order ? 'Copiar Telefone' : 'Copiar WhatsApp'} icon={<Phone />} />}<CopyButton value={followUp(name === 'Visitante não identificado' ? '' : name)} label="Copiar Mensagem" icon={<Copy />} />{order?.pix_code && <><CopyButton value={pixCodeMessage(name === 'Visitante não identificado' ? '' : name, order.pix_code)} label="Copiar Mensagem com Pix" icon={<Copy />} /><CopyQrButton code={order.pix_code} /></>}</div></section>
    <section className="border-t pt-5"><h3 className="mb-3 text-sm font-bold">Produtos e personalização</h3>{products.map((item,i) => <div key={i} className="flex items-start justify-between gap-4 border-b py-3 text-xs"><div className="min-w-0 break-words"><strong>{String(item.quantity || 1)} × {String(item.title || 'Produto')}</strong>{Boolean(item.description) && <p className="mt-1 text-muted-foreground">{String(item.description)}</p>}</div><span className="shrink-0">{formatBRL(Number(item.price || 0) * Number(item.quantity || 1))}</span></div>)}<p className="mt-4 flex justify-between font-bold"><span>Total {order ? 'do pedido' : 'do carrinho'}</span><span>{formatBRL(total)}</span></p>{order && Math.abs(total - productTotal) > .01 && <p className="mt-2 text-xs text-muted-foreground">Diferença entre itens e total: {formatBRL(total-productTotal)} (frete/descontos não discriminados no registro).</p>}</section>
    {order && <section className="border-t pt-5"><h3 className="mb-3 text-sm font-bold">Pagamento e entrega</h3><Fields values={{ 'Criado em': adminDate(order.created_at), 'Confirmado em': order.paid_at ? adminDate(order.paid_at) : 'Ainda não confirmado', Gateway: order.transaction_id.startsWith('mfy_') ? 'Masterfy' : order.transaction_id.startsWith('syp_') ? 'Sync Pay' : order.transaction_id.startsWith('bhv_') ? 'Beehive' : order.transaction_id.startsWith('mgf_') ? 'Mangofy' : order.transaction_id.startsWith('asp_') ? 'Asset Pay' : order.transaction_id.startsWith('cfy_') ? 'Codefy' : order.transaction_id.startsWith('inv_') ? 'Invictus Pay' : 'Umbrella', CPF: order.customer_cpf ? order.customer_cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : 'Não registrado (pedido antigo)', 'ID da transação': order.transaction_id, 'Status do gateway': order.provider_status, 'Endereço de entrega': Object.values(record(order.address)).filter(Boolean).join(', '), 'Código de rastreio da entrega': order.tracking_code || 'Não registrado no painel' }} /></section>}
    {order && order.kind !== 'taxa' && <TrackingStagePicker order={order} />}
    <section className="border-t pt-5"><h3 className="mb-3 text-sm font-bold">Origem e rastreamento de marketing</h3><Fields values={{ Origem: source.origin, Campanha: source.campaign, 'Rede / mídia informada': source.network, 'Página de entrada': source.landing, ...Object.fromEntries(Object.entries(record(tracking)).filter(([k]) => !['origem','landing_page'].includes(k)).map(([k,v]) => [k,String(v)])) }} />{source.campaign === 'Não registrada' && <p className="mt-3 text-xs text-muted-foreground">Um código de clique sozinho não identifica a campanha ou a rede do Google Ads.</p>}</section>
    {session && <section className="border-t pt-5"><h3 className="mb-3 text-sm font-bold">Atividade na loja</h3><Fields values={{ 'Página atual / última': session.page, Etapa: checkoutStage(session.page,session.checkout_step), 'Primeiro acesso': adminDate(session.created_at), 'Última atividade': adminDate(session.last_seen), Dispositivo: session.device === 'mobile' ? 'Celular' : 'Computador', Localização: [session.city,session.country].filter(Boolean).join(' · ') }} /><ol className="mt-4 space-y-3 border-l pl-4">{history.map((entry,i) => <li key={i} className="text-xs"><strong>{String(entry.page)}</strong><span className="mt-1 block text-muted-foreground">{checkoutStage(String(entry.page),Number(entry.step))} · {adminDate(String(entry.at))}</span></li>)}</ol>{!history.length && <p className="mt-3 text-xs text-muted-foreground">Histórico anterior não registrado.</p>}{related.length > 0 && <div className="mt-4"><h4 className="text-xs font-bold">Pedidos deste visitante</h4>{related.map(o => <p key={o.id} className="mt-2 text-xs">{o.order_ref} · {o.status === 'paid' ? 'Pago' : 'Pagamento não confirmado'} · {formatBRL(Number(o.amount))}</p>)}</div>}</section>}
  </div></dialog>
}
function TrackingStagePicker({ order }: { order: AdminOrder }) {
  const [value, setValue] = useState<string>(order.tracking_stage === null || order.tracking_stage === undefined ? '' : String(order.tracking_stage))
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const save = async (next: string) => {
    setValue(next); setState('saving')
    try { await updateTrackingStage({ data: { id: order.id, stage: next === '' ? null : Number(next) } }); setState('saved') } catch { setState('error') }
  }
  return <section className="border-t pt-5"><h3 className="mb-3 text-sm font-bold">Etapa do rastreio</h3>
    <select aria-label="Etapa do rastreio" value={value} onChange={e => save(e.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
      <option value="">Automático (pela data da compra)</option>
      {TRACKING_STAGES.map((s, i) => i === 3 ? null : <option key={i} value={i}>{i + 1}. {s.label}{s.detail?.startsWith('Tentativa') ? ` (${s.detail})` : ''}</option>)}
    </select>
    <p className="mt-2 text-xs text-muted-foreground">{state === 'saving' ? 'Salvando…' : state === 'saved' ? 'Etapa salva. O cliente já vê essa etapa no rastreio.' : state === 'error' ? 'Não foi possível salvar. Tente de novo.' : 'O cliente vê essa etapa ao consultar o rastreio.'}</p>
  </section>
}
function CopyButton({ value, label, icon }: { value: string; label: string; icon: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const el = document.createElement('textarea')
      el.value = value
      el.setAttribute('readonly', '')
      el.style.position = 'fixed'
      el.style.top = '-1000px'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      document.execCommand?.('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  return <Button variant="outline" size="sm" onClick={copy}>{copied ? <Check /> : icon}{copied ? 'Copiado!' : label}</Button>
}
function CopyQrButton({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      const canvas = document.createElement('canvas')
      await QRCode.toCanvas(canvas, code, { margin: 1, width: 440 })
      const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!png) throw new Error('qr blob failed')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2500)
  }
  return <Button variant="outline" size="sm" onClick={copy}>{state === 'copied' ? <Check /> : <QrCode />}{state === 'copied' ? 'Copiado!' : state === 'failed' ? 'Não copiado, tente de novo' : 'Copiar QR Code'}</Button>
}
function Fields({values}:{values:Record<string,unknown>}) { return <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{Object.entries(values).map(([label,value]) => <div key={label} className="min-w-0"><dt className="text-[11px] text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-xs font-medium [overflow-wrap:anywhere]">{String(value || 'Não informado')}</dd></div>)}</dl> }
