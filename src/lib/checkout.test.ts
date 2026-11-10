import { describe, expect, it } from 'vitest'
import { CHECKOUT_NAVIGATE_EVENT, requestCheckout } from './checkout'
import { PURCHASE_VIDEO_EVENT } from './purchase-video'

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