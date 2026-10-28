import { expect, it } from 'vitest'
import { attribution, checkoutStage, whatsappLink } from './admin-insights'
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