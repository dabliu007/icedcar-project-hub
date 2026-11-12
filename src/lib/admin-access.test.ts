import { expect, it } from 'vitest'
import { isAdminIdentity, isAdminPreviewHost } from './admin-access'
it('allows only the e-mail matching the stored hash, via Lovable', async () => {
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('owner@example.com'))), b => b.toString(16).padStart(2, '0')).join('')
  expect(await isAdminIdentity('Owner@Example.com', 'custom:lovable', hash)).toBe(true)
  expect(await isAdminIdentity('other@example.com', 'custom:lovable', hash)).toBe(false)
  expect(await isAdminIdentity('owner@example.com', 'email', hash)).toBe(false)
  expect(await isAdminIdentity('owner@example.com', 'google', hash)).toBe(false)
})
it('restricts the panel to this project preview, never the storefront', () => {
  expect(isAdminPreviewHost('id-preview--d4c1cf1b-8282-461b-ad7b-2c056b66d85d.lovable.app')).toBe(true)
  expect(isAdminPreviewHost('www.icecar.com.br')).toBe(false)
  expect(isAdminPreviewHost('icedcar-project-hub.lovable.app')).toBe(false)
  expect(isAdminPreviewHost('id-preview--other.lovable.app')).toBe(false)
})
