/**
 * Vídeo obrigatório exibido no checkout, entre a etapa de Entrega e a de Pagamento.
 * A regra central: o botão que leva ao pagamento só libera depois de o vídeo
 * ter sido visto até o fim (ou quando ele não carrega, para nunca prender o cliente).
 */

export const PURCHASE_VIDEO_EVENT = 'icedcar:purchase-video'

export const PURCHASE_VIDEO_HEADLINE = 'Antes de prosseguir com sua compra, assista ao nosso vídeo'

/** Margem de tolerância (s) para "assistiu até o fim", por causa de arredondamento de currentTime. */
const COMPLETE_TOLERANCE = 0.35

export const CHECKOUT_NAVIGATE_EVENT = 'icedcar:checkout-navigate'

/** Leva direto ao checkout (navegação interna, sem recarregar o site). */
export function requestCheckout() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(CHECKOUT_NAVIGATE_EVENT))
}

/** Abre o vídeo de pagamento seguro; onContinue roda só depois do vídeo visto até o fim. */
export function requestPaymentVideo(onContinue: () => void) {
  if (typeof window === 'undefined') return onContinue()
  window.dispatchEvent(new CustomEvent(PURCHASE_VIDEO_EVENT, { detail: { onContinue } }))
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
