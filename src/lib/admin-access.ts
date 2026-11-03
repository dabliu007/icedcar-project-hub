export const ADMIN_EMAIL = 'magokplays@gmail.com'
export function isAdminIdentity(email: unknown, provider: unknown): boolean {
  return typeof email === 'string' && email.toLowerCase() === ADMIN_EMAIL && provider === 'custom:lovable'
}
// Host classification restricts deployment, never replaces verified identity + RLS.
export function isAdminPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase()
  return host === 'localhost' || /^id-preview(?:-[a-z0-9]+)?--d4c1cf1b-8282-461b-ad7b-2c056b66d85d\.lovable\.app$/.test(host)
}

// Private admin link: only the SHA-256 of the owner's code lives in the code base.
// The code unlocks the admin area outside the preview; login + admin role are still required.
const ADMIN_LINK_KEY_HASH = 'a1df9211ecc39ee6acb5ddbfa90c406a9c08b438107cd487506066237688c79b'
export const ADMIN_KEY_STORAGE = 'icecar-admin-key'
export const ADMIN_KEY_HEADER = 'x-icecar-admin-key'

export async function isAdminLinkKey(key: unknown): Promise<boolean> {
  if (typeof key !== 'string' || !/^[a-f0-9]{24}$/.test(key)) return false
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  return hex === ADMIN_LINK_KEY_HASH
}

export function storedAdminKey(): string | null {
  try { return typeof window === 'undefined' ? null : window.localStorage.getItem(ADMIN_KEY_STORAGE) } catch { return null }
}

export async function isAdminAllowedHere(): Promise<boolean> {
  return isAdminPreviewHost(window.location.hostname) || (await isAdminLinkKey(storedAdminKey()))
}
