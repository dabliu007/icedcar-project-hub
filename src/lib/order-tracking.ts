import { SHIPPING_LABELS } from './admin-rules'

/**
 * A code the team typed in after posting the order with a real carrier.
 * Rejects the old auto-generated store references (BR + 10 digits + A), which no carrier recognizes.
 */
export function isCarrierTrackingCode(code: string) {
  const clean = code.trim().toUpperCase()
  if (!/^[A-Z0-9-]{8,40}$/.test(clean)) return false
  return !/^BR\d{10}A$/.test(clean)
}

/** Correios object codes (e.g. AB123456789BR) open straight in the Correios tracking site. */
export function carrierTrackingUrl(code: string) {
  return /^[A-Z]{2}\d{9}[A-Z]{2}$/.test(code) ? `https://rastreamento.correios.com.br/app/index.php?objeto=${code}` : null
}

export const shippingLabel = (status: string) => SHIPPING_LABELS[status] ?? 'Aguardando envio'

export const trackingWhatsAppMessage = (name: string, code: string) => {
  const url = carrierTrackingUrl(code)
  return `${name.trim() || 'Olá'}, agradecemos a sua compra.

Seu pedido foi postado. Código de rastreio: ${code}

${url ? `Acompanhe pelos Correios: ${url}` : 'Acompanhe pelo site da transportadora ou em https://icedcar.com.br/rastreio'}

Em caso de dúvidas estamos à disposição,
Obrigada!!`
}
