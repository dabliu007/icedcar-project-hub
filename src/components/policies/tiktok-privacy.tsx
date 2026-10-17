import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { tikTokRefused } from '@/lib/tiktok'

export function TikTokPrivacy() {
  const [refused, setRefused] = useState(false)
  useEffect(() => { setRefused(tikTokRefused()) }, [])
  const toggle = () => {
    const next = !refused
    document.cookie = `icedcar_tiktok_optout=${next ? '1' : '0'}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
    if (next) window.ttq?.revokeConsent()
    // Reload removes queued events and identifiers from the active SDK.
    window.location.reload()
  }
  return <section className="mt-8 border-t border-border pt-6"><h2 className="text-lg font-bold">Preferências de publicidade TikTok</h2><p className="mt-2 text-sm text-muted-foreground">{refused ? 'Medição TikTok desativada neste navegador.' : 'Você pode desativar a medição TikTok neste navegador a qualquer momento. Isso não afeta sua compra.'}</p><Button variant="outline" className="mt-3" onClick={toggle}>{refused ? 'Permitir medição TikTok' : 'Desativar medição TikTok'}</Button></section>
}
