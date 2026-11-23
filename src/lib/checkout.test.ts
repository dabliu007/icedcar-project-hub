import { describe, expect, it } from 'vitest'
import { CHECKOUT_NAVIGATE_EVENT, requestCheckout, EMPTY_CUSTOMER, maskPhone, nationalPhoneDigits, validateIdentification, validateDelivery, validatePayment } from './checkout'
import { PURCHASE_VIDEO_EVENT } from './purchase-video'

describe('telefone do checkout já com +55', () => {
  it('descarta o 55 que o cliente digita na frente', () => {
    expect(nationalPhoneDigits('5511999999999')).toBe('11999999999')
    expect(nationalPhoneDigits('+55 (11) 99999-9999')).toBe('11999999999')
    expect(nationalPhoneDigits('55 11 9999-9999')).toBe('1199999999')
    expect(maskPhone('555511999999999')).toBe('(11) 99999-9999')
  })
  it('preserva o DDD 55, que é um DDD de verdade', () => {
    expect(nationalPhoneDigits('5599999999')).toBe('5599999999')
    expect(nationalPhoneDigits('55999999999')).toBe('55999999999')
    expect(maskPhone('(55) 99999-9999')).toBe('(55) 99999-9999')
  })
  it('mantém a máscara nacional sem o 55 no valor salvo', () => {
    expect(maskPhone('11999999999')).toBe('(11) 99999-9999')
    expect(maskPhone('')).toBe('')
    expect(nationalPhoneDigits('(11) 99999-9999')).toBe('11999999999')
  })
})

describe('validação independente das três etapas', () => {
  const identified = { ...EMPTY_CUSTOMER, name: 'Maria Souza', email: 'maria@example.com', phone: '(11) 99999-9999' }
  it('identificação avança sem endereço nem CPF, mas exige contato válido', () => {
    expect(validateIdentification(identified)).toEqual({})
    expect(validateIdentification({ ...identified, email: '' }).email).toBeTruthy()
  })
  it('endereço exige os campos de entrega, sem exigir CPF', () => {
    const addressed = { ...identified, cep: '01001-000', street: 'Praça da Sé', number: '10', district: 'Sé', city: 'São Paulo', state: 'SP' }
    expect(validateDelivery(addressed)).toEqual({})
    expect(validateDelivery({ ...addressed, number: '' }).number).toBeTruthy()
  })
  it('pagamento exige CPF válido', () => {
    expect(validatePayment(identified).cpf).toBeTruthy()
    expect(validatePayment({ ...identified, cpf: '529.982.247-25' })).toEqual({})
  })
})

describe('compra sem vídeo obrigatório', () => {
  it('buy buttons go straight to the checkout, with no video in between', () => {
    const seen: string[] = []
    const onNavigate = () => seen.push(CHECKOUT_NAVIGATE_EVENT)
    const onVideo = () => seen.push(PURCHASE_VIDEO_EVENT)
    window.addEventListener(CHECKOUT_NAVIGATE_EVENT, onNavigate)
    window.addEventListener(PURCHASE_VIDEO_EVENT, onVideo)
    try {
      requestCheckout()
    } finally {
      window.removeEventListener(CHECKOUT_NAVIGATE_EVENT, onNavigate)
      window.removeEventListener(PURCHASE_VIDEO_EVENT, onVideo)
    }
    expect(seen).toEqual([CHECKOUT_NAVIGATE_EVENT])
  })
})