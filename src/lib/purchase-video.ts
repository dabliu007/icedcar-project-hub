/**
 * Vídeo obrigatório exibido antes de o cliente chegar ao checkout.
 * A regra central: o botão que leva ao pagamento só libera depois de o vídeo
 * ter sido visto até o fim (ou quando ele não carrega, para nunca prender o cliente).
 */

export const PURCHASE_VIDEO_EVENT = 'icedcar:purchase-video'

export const PURCHASE_VIDEO_HEADLINE = 'Antes de prosseguir com sua compra, assista ao nosso vídeo'

/** Margem de tolerância (s) para "assistiu até o fim", por causa de arredondamento de currentTime. */
const COMPLETE_TOLERANCE = 0.35

/** Abre o vídeo de compra em vez de levar direto ao checkout. */
export function requestCheckout() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(PURCHASE_VIDEO_EVENT))
}

export function purchaseVideoProgress(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0
  return Math.min(1, Math.max(0, currentTime / duration))
}

export function isPurchaseVideoComplete({
  currentTime,
  duration,
  ended = false,
  failed = false,
}: {
  currentTime: number
  duration: number
  ended?: boolean
  failed?: boolean
}): boolean {
  // O vídeo não carregou: não se pode prender o cliente aqui.
  if (failed) return true
  if (ended) return true
  // Sem duração conhecida (metadata ainda não chegou) ainda não assistiu nada.
  if (!Number.isFinite(duration) || duration <= 0) return false
  return currentTime >= duration - COMPLETE_TOLERANCE
}
