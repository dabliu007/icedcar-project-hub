let eventTime = 0
export function sendPresence(payload: Record<string, unknown>, visible = document.visibilityState === 'visible') {
  eventTime = Math.max(Date.now(), eventTime + 1)
  return fetch('/api/store-presence', {
    method: 'POST', keepalive: !visible,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, visible, eventAt: eventTime }),
  }).catch(() => undefined)
}