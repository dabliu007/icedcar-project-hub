import { expect, it } from 'vitest'
import { attribution, cartRecoveryMessage, checkoutStage, firstName, orderFollowUpMessage, pixCodeMessage, whatsappLink } from './admin-insights'
it('never infers a Google campaign or network from only a click ID', () => {
  expect(attribution({ gclid:'click' })).toMatchObject({origin:'google',campaign:'Não registrada',network:'Não registrada'})
})
it('shows the recorded campaign and network without substituting invented values', () => {
  expect(attribution({utm_campaign:'Hilux',utm_medium:'d'})).toMatchObject({campaign:'Hilux',network:'Display'})
})
it('identifies visitors at the three checkout stages', () => {
  expect(checkoutStage('/checkout',1)).toBe('Identificação')
  expect(checkoutStage('/checkout',2)).toBe('Entrega')
  expect(checkoutStage('/checkout',3)).toBe('Pagamento')
  expect(checkoutStage('/',3)).toBe('Navegando na loja')
})
it('uses only valid Brazilian contact numbers for cart recovery', () => {
  expect(whatsappLink('(62) 99999-9999','João')).toContain('https://wa.me/5562999999999?text=')
  expect(whatsappLink('abc','João')).toBeNull()
})
it('greets the lead by first name only in the follow-up message', () => {
  expect(orderFollowUpMessage('Gabriel Ferreira da Silva')).toBe(
    '*ATENDIMENTO - LARISSA*\n' +
    '\n' +
    'Olá Gabriel, ficamos extremamente felizes com o seu pedido. 🔥\n' +
    '\n' +
    'Estamos aguardando o pagamento para que possamos começar a produzir o seu cooler! 🍺\n' +
    '\n' +
    'Se tiver alguma dúvida, não hesite em nos contatar. ✅\n' +
    '\n' +
    'Atenciosamente,\n' +
    'Iced Car Brasil'
  )
})
it('keeps the message readable when the lead has no recorded name', () => {
  expect(orderFollowUpMessage('')).toContain('Olá, ficamos extremamente felizes com o seu pedido. 🔥')
  expect(orderFollowUpMessage('   ')).toContain('Olá, ficamos extremamente felizes com o seu pedido. 🔥')
})
it('takes the first name from extra spaces or a single word', () => {
  expect(firstName('  Ana   Paula ')).toBe('Ana')
  expect(firstName('Larissa')).toBe('Larissa')
  expect(firstName('')).toBe('')
})
it('greets the lead by first name only in the cart recovery message', () => {
  expect(cartRecoveryMessage('Gabriel Ferreira da Silva')).toBe(
    '*ATENDIMENTO - LARISSA*\n' +
    '\n' +
    'Olá Gabriel, notei que você deixou o seu IcedCar personalizado no carrinho. 🔥\n' +
    '\n' +
    'A sua reserva ainda está ativa, mas o estoque da Black November está acabando! ⏳\n' +
    '\n' +
    'Finalize agora e garanta 54% OFF + a placa com seu nome de BRINDE. ✅\n' +
    '\n' +
    'Atenciosamente,\n' +
    'Iced Car Brasil'
  )
})
it('keeps the cart recovery message readable when the lead has no recorded name', () => {
  expect(cartRecoveryMessage('')).toContain('Olá, notei que você deixou o seu IcedCar personalizado no carrinho. 🔥')
  expect(cartRecoveryMessage('   ')).toContain('Olá, notei que você deixou o seu IcedCar personalizado no carrinho. 🔥')
})
it('builds the pre-code Pix message with the first name and the code after a blank line', () => {
  expect(pixCodeMessage('Gabriel Ferreira', 'pix-123')).toBe(
    'Gabriel, segue o código Pix Copia e Cola do seu pedido, falta muito pouco para enviarmos ele para produção! 🔥\n\npix-123'
  )
  expect(pixCodeMessage('', 'pix-123')).toBe(
    'Olá, segue o código Pix Copia e Cola do seu pedido, falta muito pouco para enviarmos ele para produção! 🔥\n\npix-123'
  )
})
