// Pixel do ChatGPT Ads (OpenAI). Carregado no navegador fora das regiões que exigem consentimento.
export const OPENAI_PIXEL_ID = 'Vz4UcRgFLucDDCnNSxDF9e'

export function loadOpenAiPixel() {
  const w = window as any
  if (w.oaiq) return
  const q: any = function (...args: unknown[]) { q.q.push(args) }
  q.q = []
  w.oaiq = q
  const j = document.createElement('script')
  j.async = true
  j.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'
  document.head.appendChild(j)
  w.oaiq('init', { pixelId: OPENAI_PIXEL_ID, debug: true })
}

export function trackOpenAiOrderCreated() {
  const w = typeof window === 'undefined' ? undefined : (window as any)
  w?.oaiq?.('measure', 'order_created', { type: 'contents' })
}
