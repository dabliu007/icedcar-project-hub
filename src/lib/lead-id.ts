/** Anonymous visitor id kept in this browser, used by the server to limit AI previews per visitor. */
export function getLeadId() {
  try {
    const key = 'icedcar-lead-id'
    let id = localStorage.getItem(key)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(key, id)
    }
    return id
  } catch {
    return `v-${Date.now()}-${Math.random().toString(36).slice(2)}`
  }
}
