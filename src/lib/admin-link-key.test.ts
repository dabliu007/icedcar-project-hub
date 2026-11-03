import { describe, it, expect } from 'vitest'
import { isAdminLinkKey } from './admin-access'
describe('private admin link', () => {
  it('accepts the owner code', async () => { expect(await isAdminLinkKey('c3a8ab2db77f3d4ed389ba3e')).toBe(true) })
  it('rejects other codes', async () => { expect(await isAdminLinkKey('000000000000000000000000')).toBe(false); expect(await isAdminLinkKey(null)).toBe(false) })
})
