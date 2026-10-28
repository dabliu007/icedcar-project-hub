import { expect, it } from 'vitest'
import { isAdminIdentity, isAdminPreviewHost } from './admin-access'
it('allows only magokplays@gmail.com as administrator', () => {
  expect(isAdminIdentity('magokplays@gmail.com', 'custom:lovable')).toBe(true)
  expect(isAdminIdentity('mundodoviciadobr@gmail.com', 'custom:lovable')).toBe(false)
})
it('rejects passwords and external providers even for the selected email', () => {
  expect(isAdminIdentity('magokplays@gmail.com', 'email')).toBe(false)
  expect(isAdminIdentity('magokplays@gmail.com', 'google')).toBe(false)
})
it('restricts the panel to this project preview, never the storefront', () => {
  expect(isAdminPreviewHost('id-preview--d4c1cf1b-8282-461b-ad7b-2c056b66d85d.lovable.app')).toBe(true)
  expect(isAdminPreviewHost('www.icecar.com.br')).toBe(false)
  expect(isAdminPreviewHost('icedcar-project-hub.lovable.app')).toBe(false)
  expect(isAdminPreviewHost('id-preview--other.lovable.app')).toBe(false)
})