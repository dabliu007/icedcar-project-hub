export const ADMIN_EMAIL = 'magokplays@gmail.com'
export function isAdminIdentity(email: unknown, provider: unknown): boolean {
  return typeof email === 'string' && email.toLowerCase() === ADMIN_EMAIL && provider === 'custom:lovable'
}
// Host classification restricts deployment, never replaces verified identity + RLS.
export function isAdminPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase()
  return host === 'localhost' || /^id-preview(?:-[a-z0-9]+)?--d4c1cf1b-8282-461b-ad7b-2c056b66d85d\.lovable\.app$/.test(host)
}