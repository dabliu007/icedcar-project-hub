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
    { label: 'Objeto em Trânsito ao CD de Curitiba', at: localAt(purchaseAt, 4, 9) },
  ]
  // Customs fee removed: orders without a paid fee follow the normal route, arriving in up to 14 days.
  if (feePaidAt === null) {
    all.push({ label: 'A caminho do destino final', at: localAt(purchaseAt, 9, 9) })
    for (let n = 1; n <= 3; n++) {
      all.push({ label: 'Objeto saiu para entrega ao destinatário', at: localAt(purchaseAt, 11 + n, 8) })
      all.push({ label: 'Destinatário não localizado', detail: `Tentativa de entrega ${n} de 3`, at: localAt(purchaseAt, 11 + n, 20) })
    }
    all.push({ label: 'Objeto retornando para origem', detail: 'Aguardando Coleta.', at: localAt(purchaseAt, 17, 9) })
    all.push({ label: 'Objeto retornando ao posto de origem, reembolso processado automaticamente', detail: 'Em até 30 dias você receberá um reembolso automático devido a falha na logística.', at: localAt(purchaseAt, 20, 9) })
  }
  if (feePaidAt !== null) {
    all.push({ label: 'A caminho do destino final', at: localAt(feePaidAt, 1, 9) })
    for (let n = 1; n <= 3; n++) {
      all.push({ label: 'Objeto saiu para entrega ao destinatário', at: localAt(feePaidAt, 1 + n, 8) })
      all.push({ label: 'Destinatário não localizado', detail: `Tentativa de entrega ${n} de 3`, at: localAt(feePaidAt, 1 + n, 20) })
    }
    all.push({ label: 'Objeto retornando para origem', detail: 'Aguardando Coleta.', at: localAt(feePaidAt, 7, 9) })
    all.push({ label: 'Objeto retornando ao posto de origem, reembolso processado automaticamente', detail: 'Em até 30 dias você receberá um reembolso automático devido a falha na logística.', at: localAt(feePaidAt, 10, 9) })
  }
  const events = all.filter((e) => e.at <= now).sort((a, b) => a.at - b.at)
  return { events, awaitingFee: false }
}

// Manual stages the admin can pin on an order (index stored in store_orders.tracking_stage).
export const TRACKING_STAGES: { label: string; detail?: string }[] = [
  { label: 'Aguardando Envio' },
  { label: 'Objeto Postado' },
  { label: 'Objeto em Trânsito ao CD de Curitiba' },
  { label: 'Objeto retido na alfândega aguardando Taxa Aduaneira' },
  { label: 'A caminho do destino final' },
  { label: 'Objeto saiu para entrega ao destinatário' },
  { label: 'Destinatário não localizado', detail: 'Tentativa de entrega 1 de 3' },
  { label: 'Destinatário não localizado', detail: 'Tentativa de entrega 2 de 3' },
  { label: 'Destinatário não localizado', detail: 'Tentativa de entrega 3 de 3' },
  { label: 'Objeto retornando para origem', detail: 'Aguardando Coleta.' },
  { label: 'Objeto retornando ao posto de origem, reembolso processado automaticamente', detail: 'Em até 30 dias você receberá um reembolso automático devido a falha na logística.' },
]
export const CUSTOMS_STAGE = 3

export function buildStageTimeline(stage: number, setAt: number) {
  const s = Math.max(0, Math.min(TRACKING_STAGES.length - 1, Math.floor(stage)))
  // The retired customs stage (3) is shown as "A caminho do destino final".
  const shown = s === CUSTOMS_STAGE ? CUSTOMS_STAGE + 1 : s
  const list = TRACKING_STAGES.slice(0, shown + 1).filter((_, i) => i !== CUSTOMS_STAGE)
  const events: TrackingEvent[] = list.map((e, i) => ({ ...e, at: setAt - (list.length - 1 - i) * DAY }))
  return { events, awaitingFee: false }
}
