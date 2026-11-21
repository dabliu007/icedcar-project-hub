import { expect, it } from 'vitest'
import { GATEWAYS, validatePriority, validateCredentials } from './gateway-rules'
it('defaults to Blackcat first with the other gateways as fallbacks', () => {
  expect([...GATEWAYS]).toEqual(['blackcat', 'assetpay', 'codefy', 'umbrella', 'invictus', 'venuspay', 'unipay', 'mangofy', 'beehive', 'syncpay', 'masterfy'])
})
it('accepts selected priority and rejects duplicates, empty lists and unsupported providers', () => {
  expect(validatePriority(['umbrella', 'codefy', 'assetpay'])).toEqual(['umbrella', 'codefy', 'assetpay'])
  expect(() => validatePriority(['codefy', 'codefy'])).toThrow()
  expect(() => validatePriority([])).toThrow()
  expect(() => validatePriority(['unknown'])).toThrow()
})
it('requires both keys for Asset Pay and Codefy, one API key for Umbrella', () => {
  for (const gateway of ['assetpay', 'codefy'] as const) expect(() => validateCredentials(gateway, { publicKey: 'test' })).toThrow()
  expect(validateCredentials('umbrella', { apiKey: 'test' })).toEqual({ apiKey: 'test' })
})
it('Invictus Pay uses a single API key', () => {
  expect(validateCredentials('invictus', { apiKey: ' sk_x ' })).toEqual({ apiKey: 'sk_x' })
  expect(() => validateCredentials('invictus', { publicKey: 'a', secretKey: 'b' })).toThrow()
})
it('VenusPay supports a single secret API key and configurable priority', () => {
  expect(validateCredentials('venuspay', { apiKey: 'test-key' })).toEqual({ apiKey: 'test-key' })
  expect(validatePriority(['venuspay', 'codefy'])).toEqual(['venuspay', 'codefy'])
})
it('accepts VenusPay first with all five existing reserves', () => {
  const priority = ['venuspay', 'codefy', 'blackcat', 'invictus', 'umbrella', 'assetpay']
  expect(validatePriority(priority)).toEqual(priority)
})
