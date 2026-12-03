import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { BANK_PAYMENT_RESTRICTION_NOTICE } from '@/lib/payment-restrictions'
import type { CustomerInfo } from '@/lib/checkout'
import { faqs } from '@/components/store/faq'
import { HomeKitCard, LiquidaNatalNotice } from '@/components/store/liquida-natal'
import { PixPayment } from './pix-payment'
import { StepPayment } from './step-payment'

afterEach(cleanup)

// O ambiente de teste não traz ResizeObserver, de que alguns componentes do Radix dependem.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = globalThis.ResizeObserver ?? (ResizeObserverStub as unknown as typeof ResizeObserver)

const noop = () => {}

const info: CustomerInfo = {
  email: 'teste@exemplo.com',
  name: 'Cliente Teste',
  phone: '+5511999998888',
  cpf: '111.222.333-44',
  cep: '04745-000',
  street: 'Alameda Santo Amaro',
  number: '399',
  complement: '',
  district: 'Santo Amaro',
  city: 'São Paulo',
  state: 'SP',
}

const stepPaymentProps = {
  info,
  onChange: noop,
  total: 197,
  onCardAttempted: noop,
  onSubmit: noop,
  selectedBumps: [] as string[],
  plates: [] as { id: string; label: string; value: string }[],
  onPlateChange: noop,
  onToggleBump: noop,
  coupon: null,
  onCouponChange: noop,
}

describe('Aviso de banco não aceito', () => {
  it('informa que o Bradesco não está aceito no momento', () => {
    expect(BANK_PAYMENT_RESTRICTION_NOTICE).toMatch(/Banco Bradesco/)
    expect(BANK_PAYMENT_RESTRICTION_NOTICE).toMatch(/não estamos aceitando/i)
  })

  it('aparece na etapa de pagamento do checkout', () => {
    const { container } = render(<StepPayment {...stepPaymentProps} />)

    expect(container.textContent).toContain('Banco Bradesco')
  })

  it('aparece na tela do Pix, antes do código', () => {
    const { container } = render(
      <PixPayment
        charge={{ transactionId: 'test-1', orderRef: 'ICTEST01', amount: 197, pixCode: '00020126TEST' }}
        onPaid={noop}
      />,
    )

    expect(container.textContent).toContain('Banco Bradesco')
  })

  it('não aparece nas páginas da loja', () => {
    const { container: notice } = render(<LiquidaNatalNotice />)
    const { container: card } = render(<HomeKitCard />)

    expect(notice.textContent).not.toMatch(/bradesco/i)
    expect(card.textContent).not.toMatch(/bradesco/i)
    for (const item of faqs('R$ 197,00', 'R$ 269,90')) {
      expect(item.q).not.toMatch(/bradesco/i)
      expect(item.a).not.toMatch(/bradesco/i)
    }
  })
})
