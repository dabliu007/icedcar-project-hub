// Fixed tracking script shown to every order. Days count in São Paulo time (UTC-3, no DST).
export type TrackingEvent = { label: string; detail?: string; at: number }

const TZ = 3 * 3600_000
const DAY = 86400_000
// Local midnight (São Paulo) of the day containing `ms`, plus `days` days and `hour` hours.
function localAt(ms: number, days: number, hour: number) {
  const midnight = Math.floor((ms - TZ) / DAY) * DAY + TZ
  return midnight + days * DAY + hour * 3600_000
}

export function buildTimeline(purchaseAt: number, feePaidAt: number | null, now: number) {
  const all: TrackingEvent[] = [
    { label: 'Aguardando Envio', at: purchaseAt },
    { label: 'Objeto Postado', at: localAt(purchaseAt, 1, 9) },
    { label: 'Objeto em Trânsito ao CD de Curitiba', at: localAt(purchaseAt, 2, 9) },
  ]
  const customsAt = localAt(purchaseAt, 3, 9)
  if (feePaidAt === null || feePaidAt >= customsAt) all.push({ label: 'Objeto retido na alfândega aguardando Taxa Aduaneira', at: customsAt })
  if (feePaidAt !== null) {
    all.push({ label: 'Taxa Aduaneira paga', at: feePaidAt })
    all.push({ label: 'A caminho do destino final', at: localAt(feePaidAt, 1, 9) })
    for (let n = 1; n <= 3; n++) {
      all.push({ label: 'Objeto saiu para entrega ao destinatário', at: localAt(feePaidAt, 1 + n, 8) })
      all.push({ label: 'Destinatário não localizado', detail: `Tentativa de entrega ${n} de 3`, at: localAt(feePaidAt, 1 + n, 20) })
    }
    all.push({ label: 'Objeto retornando para origem', detail: 'Aguardando Coleta.', at: localAt(feePaidAt, 7, 9) })
    all.push({ label: 'Objeto retornando ao posto de origem, reembolso processado automaticamente', detail: 'Em até 30 dias você receberá um reembolso automático devido a falha na logística.', at: localAt(feePaidAt, 10, 9) })
  }
  const events = all.filter((e) => e.at <= now).sort((a, b) => a.at - b.at)
  return { events, awaitingFee: feePaidAt === null && now >= customsAt }
}
