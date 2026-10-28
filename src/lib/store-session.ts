let sessionId: string | undefined
export function getStoreSessionId() {
  if (sessionId) return sessionId
  try { sessionId = sessionStorage.getItem('icecar-store-session') ?? undefined } catch {}
  sessionId ??= crypto.randomUUID()
  try { sessionStorage.setItem('icecar-store-session', sessionId) } catch {}
  return sessionId
}