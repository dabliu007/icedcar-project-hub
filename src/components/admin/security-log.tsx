import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { ShieldCheck, ShieldX, Wifi } from 'lucide-react'
import { getAdminSecurityLog } from '@/lib/admin.functions'

const CONNECTED_MS = 2 * 60_000
const when = (v: string) => new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Sao_Paulo' })
function browser(ua: string) {
  const name = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : ua ? 'Outro' : 'Desconhecido'
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : ''
  return os ? `${name} · ${os}` : name
}
function device(ua: string) {
  if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) return 'Tablet'
  if (/Mobile|iPhone|Android/.test(ua)) { const m = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build|\))/); return m && m[1] !== 'K' ? `Celular · ${m[1].trim()}` : /iPhone/.test(ua) ? 'Celular · iPhone' : 'Celular' }
  if (/bot|crawl|curl|python|wget|headless/i.test(ua)) return 'Robô / script'
  return ua ? 'Computador' : 'Desconhecido'
}
type Entry = Awaited<ReturnType<typeof getAdminSecurityLog>>['entries'][number]
const place = (e: Entry) => [e.city, e.region, e.country].filter(Boolean).join(', ') || 'Local desconhecido'

function Table({ rows, empty }: { rows: Entry[]; empty: string }) {
  if (!rows.length) return <p className="py-6 text-center text-xs text-muted-foreground">{empty}</p>
  return <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-xs">
    <thead className="text-[10px] uppercase text-muted-foreground"><tr><th className="py-2">IP</th><th>Dispositivo</th><th>Navegador</th><th>Acesso</th><th>Localização</th><th>Motivo</th><th>Vezes</th><th>Última vez</th></tr></thead>
    <tbody>{rows.map(e => <tr key={e.id} className="border-t"><td className="py-2 font-mono">{e.ip}</td><td>{device(e.user_agent)}</td><td title={e.user_agent}>{browser(e.user_agent)}</td><td className={e.outcome === 'granted' ? 'font-semibold text-success' : 'font-semibold text-destructive'}>{e.outcome === 'granted' ? 'Administrador' : 'Sem acesso'}</td><td>{place(e)}</td><td>{e.reason}</td><td>{e.attempts}</td><td>{when(e.last_seen)}</td></tr>)}</tbody>
  </table></div>
}

export function SecurityLog() {
  const load = useServerFn(getAdminSecurityLog)
  const query = useQuery({ queryKey: ['admin-security'], queryFn: () => load(), refetchInterval: 10_000, retry: false })
  if (query.isPending) return <p role="status">Carregando segurança…</p>
  if (query.isError) return <p role="alert">{query.error.message}</p>
  const now = Date.now()
  const connected = query.data.entries.filter(e => e.outcome === 'granted' && now - Date.parse(e.last_seen) < CONNECTED_MS)
  const denied = query.data.entries.filter(e => e.outcome === 'denied')
  const granted = query.data.entries.filter(e => e.outcome === 'granted')
  const devices = new Set(connected.map(e => `${device(e.user_agent)}|${browser(e.user_agent)}`)).size
  return <div className="space-y-5">
    <section className="admin-panel p-5"><h2 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-4 text-primary" />Quem tem acesso</h2>
      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
        <li>Contas administradoras: <b className="text-foreground">{query.data.adminAccounts}</b> — só a conta Lovable deste projeto, dentro da prévia do Lovable.</li>
        <li>Dispositivos conectados agora: <b className="text-foreground">{devices}</b></li>
        <li>Qualquer outra conta, endereço ou robô é bloqueado e registrado abaixo. O banco de dados não aceita leitura direta de visitantes.</li>
      </ul>
      {query.data.unexpectedAdmins > 0 && <p role="alert" className="mt-3 rounded-md border border-destructive p-2 text-xs font-semibold text-destructive">Atenção: existe(m) {query.data.unexpectedAdmins} conta(s) administradora(s) a mais. Elas continuam bloqueadas pela verificação de identidade, mas avise o suporte técnico.</p>}
    </section>
    <section className="admin-panel p-5"><h2 className="flex items-center gap-2 text-sm font-bold"><Wifi className="size-4 text-success" />Conectados agora <span className="text-muted-foreground">{connected.length}</span></h2><p className="mb-3 mt-1 text-xs text-muted-foreground">Acessos liberados com atividade nos últimos 2 minutos</p><Table rows={connected} empty="Ninguém conectado no momento." /></section>
    <section className="admin-panel p-5"><h2 className="flex items-center gap-2 text-sm font-bold"><ShieldX className="size-4 text-destructive" />Tentativas bloqueadas <span className="text-muted-foreground">{denied.length}</span></h2><p className="mb-3 mt-1 text-xs text-muted-foreground">IPs que tentaram entrar no painel sem autorização</p><Table rows={denied} empty="Nenhuma tentativa bloqueada." /></section>
    <section className="admin-panel p-5"><h2 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-4 text-primary" />Histórico de acessos liberados <span className="text-muted-foreground">{granted.length}</span></h2><p className="mb-3 mt-1 text-xs text-muted-foreground">Localização aproximada pelo IP · nenhum e-mail ou nome é registrado</p><Table rows={granted} empty="Nenhum acesso registrado ainda." /></section>
  </div>
}
