/** Own-carrier reference: BR, ten digits, A. Existing manual codes remain valid. */
export function nextDispatchDate(paidAt: string) {
  const timestamp = Date.parse(paidAt)
  if (!Number.isFinite(timestamp)) return null
  const local = new Date(timestamp - 3 * 60 * 60 * 1000)
  local.setUTCHours(0, 0, 0, 0)
  do { local.setUTCDate(local.getUTCDate() + 1) } while ([0, 6].includes(local.getUTCDay()))
  return local.toISOString().slice(0, 10)
}

export const trackingWhatsAppMessage = (name: string, code: string) => `${name.trim() || 'Olá'}, agradecemos a sua compra.

Seu pedido em breve será colocado na transportadora e você poderá acompanhar as atualizações do trajeto em tempo real.

Seu código de rastreio já está disponível: ${code}

O envio está previsto para o próximo dia útil até o fim do dia.

Seu pedido pode ser acompanhado através do rastreio em nosso site: https://www.icecar.com.br/rastreio

Em caso de dúvidas estamos à disposição,
Obrigada!!`