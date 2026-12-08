import { describe, expect, it } from 'vitest'
import { matchesDeclaredType } from './receipt-file'

const b = (...n: number[]) => new Uint8Array(n)

describe('matchesDeclaredType', () => {
  it('aceita arquivos cujo conteúdo bate com o tipo', () => {
    expect(matchesDeclaredType(b(0xff, 0xd8, 0xff, 0xe0), 'image/jpeg')).toBe(true)
    expect(matchesDeclaredType(b(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a), 'image/png')).toBe(true)
    expect(matchesDeclaredType(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 '), 'image/webp')).toBe(true)
    expect(matchesDeclaredType(new TextEncoder().encode('%PDF-1.7'), 'application/pdf')).toBe(true)
  })
  it('recusa HTML ou script disfarçado de imagem/PDF', () => {
    const html = new TextEncoder().encode('<html><script>alert(1)</script>')
    expect(matchesDeclaredType(html, 'image/png')).toBe(false)
    expect(matchesDeclaredType(html, 'application/pdf')).toBe(false)
    expect(matchesDeclaredType(html, 'text/html')).toBe(false)
  })
})
