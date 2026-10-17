import { describe, it, expect } from 'vitest'
import { regionPermitsTikTok, tikTokEventSchema, mappedTikTokEvent } from './tiktok-shared'
describe('TikTok privacy and purchase rules', () => {
  it('blocks consent-required and unresolved countries without a banner', () => { for (const country of ['DE','PT','GB','CH','XX','T1','']) expect(regionPermitsTikTok(country)).toBe(false) })
  it('permits ordinary measurement in Brazil', () => expect(regionPermitsTikTok('BR')).toBe(true))
  it('requires a real transaction for a purchase', () => expect(tikTokEventSchema.safeParse({event:'Purchase',event_id:'test',url:'https://www.icecar.com.br/checkout'}).success).toBe(false))
  it('does not map a generated Pix into a purchase', () => expect(mappedTikTokEvent('PixGerado')).toBeUndefined())
  it('does not automatically relay client Purchase without confirmation', () => expect(mappedTikTokEvent('Purchase')).toBeUndefined())
})
