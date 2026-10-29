import { expect, it } from 'vitest'
import { GATEWAYS, validatePriority, validateCredentials } from './gateway-rules'
it('defaults to Codefy first and Asset Pay second with Umbrella as final reserve', () => {
  expect([...GATEWAYS]).toEqual(['codefy', 'assetpay', 'umbrella'])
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