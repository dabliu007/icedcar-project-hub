import { expect, it } from 'vitest'
import { GATEWAYS, validatePriority, validateCredentials } from './gateway-rules'
it('defaults to Asset Pay first and Codefy second with Umbrella as final reserve', () => {
  expect([...GATEWAYS]).toEqual(['assetpay', 'codefy', 'umbrella', 'invictus'])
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
