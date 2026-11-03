// WhatsApp de atendimento da loja (somente dígitos, com 55 + DDD). Vazio = botões de WhatsApp ficam ocultos.
export const STORE_WHATSAPP = ''

export function storeWhatsappLink(message: string) {
  if (!STORE_WHATSAPP) return null
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`
}
