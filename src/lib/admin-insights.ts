export function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}
export function checkoutStage(page: string, step: number) {
  if (page !== '/checkout') return 'Navegando na loja'
  return ['Checkout iniciado', 'Identificação', 'Entrega', 'Pagamento'][step] ?? 'Checkout iniciado'
}
export function attribution(value: unknown) {
  const t = record(value)
  const origin = String(t.origem || t.utm_source || (t.gclid || t.gbraid || t.wbraid ? 'google' : 'Não registrada'))
  const medium = String(t.utm_medium || '')
  const network: Record<string, string> = { g: 'Pesquisa', s: 'Parceiros de pesquisa', d: 'Display', x: 'Multirrede / Performance Max', ytv: 'YouTube (vídeos)', yts: 'YouTube (pesquisa)' }
  return { origin, campaign: String(t.utm_campaign || 'Não registrada'), network: network[medium] || medium || 'Não registrada', landing: String(t.landing_page || 'Não registrada') }
}
export function whatsappLink(phone: string, name: string) {
  let digits = phone.replace(/\D/g, '')
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`
  if (!/^55\d{10,11}$/.test(digits)) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(`Olá${name ? `, ${name}` : ''}! Aqui é da IceCar. Posso ajudar você a concluir seu pedido de cooler personalizado?`)}`
}
export function firstName(value: string) {
  return String(value || '').trim().split(/\s+/)[0] || ''
}
export const orderFollowUpMessage = (name: string) => {
  const first = firstName(name)
  return [
    '*ATENDIMENTO - LARISSA*',
    '',
    `Olá${first ? ` ${first}` : ''}, ficamos extremamente felizes com o seu pedido. 🔥`,
    '',
    'Estamos aguardando o pagamento para que possamos começar a produzir o seu cooler! 🍺',
    '',
    'Se tiver alguma dúvida, não hesite em nos contatar. ✅',
    '',
    'Atenciosamente,',
    'Iced Car Brasil',
  ].join('\n')
}
export const pixCodeMessage = (name: string, code: string) => {
  const first = firstName(name)
  return `${first ? `${first},` : 'Olá,'} segue o código Pix Copia e Cola do seu pedido, falta muito pouco para enviarmos ele para produção! 🔥\n\n${code}`
}
export const cartRecoveryMessage = (name: string, discount = 22) => {
  const first = firstName(name)
  return [
    '*ATENDIMENTO - LARISSA*',
    '',
    `Olá${first ? ` ${first}` : ''}, notei que você deixou o seu IcedCar personalizado no carrinho. 🔥`,
    '',
    'A sua reserva ainda está ativa, mas o estoque da Black November está acabando! ⏳',
    '',
    `Finalize agora e garanta ${discount}% OFF + a placa com seu nome de BRINDE. ✅`,
    '',
    'Atenciosamente,',
    'Iced Car Brasil',
  ].join('\n')
}
