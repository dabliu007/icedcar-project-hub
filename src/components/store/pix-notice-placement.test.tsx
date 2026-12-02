import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { LIQUIDA_PIX_ONLY_NOTICE } from '@/lib/liquida-natal'
import { faqs } from './faq'
import { HomeKitCard, LiquidaNatalNotice } from './liquida-natal'

afterEach(cleanup)

describe('A restrição "somente no Pix" fica só na etapa de pagamento', () => {
  it('não aparece nos cards da campanha na home', () => {
    const { container: notice } = render(<LiquidaNatalNotice />)
    const { container: card } = render(<HomeKitCard />)

    expect(notice.textContent).not.toMatch(/pix/i)
    expect(card.textContent).not.toMatch(/pix/i)
  })

  it('não aparece nas perguntas frequentes', () => {
    for (const item of faqs('R$ 197,00', 'R$ 269,90')) {
      expect(item.q).not.toMatch(/pix/i)
      expect(item.a).not.toMatch(/pix/i)
    }
  })

  it('a etapa de pagamento continua mostrando a restrição', () => {
    expect(LIQUIDA_PIX_ONLY_NOTICE).toMatch(/somente no Pix/i)
  })
})
