import { describe, expect, it } from 'vitest'
import { isPurchaseVideoComplete, purchaseVideoProgress } from './purchase-video'

// Vídeo real: 576x1024, 13,03s.
const DURATION = 13.033333

describe('vídeo obrigatório antes do checkout', () => {
  it('não libera o pagamento no início do vídeo', () => {
    expect(isPurchaseVideoComplete({ currentTime: 0, duration: DURATION })).toBe(false)
  })

  it('não libera o pagamento no meio do vídeo', () => {
    expect(isPurchaseVideoComplete({ currentTime: 6, duration: DURATION })).toBe(false)
  })

  it('não libera o pagamento com o vídeo quase no fim', () => {
    expect(isPurchaseVideoComplete({ currentTime: 12.5, duration: DURATION })).toBe(false)
  })

  it('libera o pagamento quando o vídeo termina', () => {
    expect(isPurchaseVideoComplete({ currentTime: 13, duration: DURATION, ended: true })).toBe(true)
    expect(isPurchaseVideoComplete({ currentTime: 12.8, duration: DURATION })).toBe(true)
  })

  it('libera o pagamento quando o vídeo não carrega', () => {
    expect(isPurchaseVideoComplete({ currentTime: 0, duration: 0, failed: true })).toBe(true)
  })

  it('não libera o pagamento com duração desconhecida', () => {
    expect(isPurchaseVideoComplete({ currentTime: 0, duration: Number.NaN })).toBe(false)
  })

  it('mostra o progresso do vídeo entre 0 e 1', () => {
    expect(purchaseVideoProgress(0, DURATION)).toBe(0)
    expect(purchaseVideoProgress(13.033333, DURATION)).toBe(1)
    expect(purchaseVideoProgress(20, DURATION)).toBe(1)
    expect(purchaseVideoProgress(1, Number.NaN)).toBe(0)
  })
})
