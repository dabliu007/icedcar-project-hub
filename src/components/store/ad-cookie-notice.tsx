import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { AD_NOTICE, regionNeedsAdChoice } from '@/lib/google-ad-consent-shared'
import { adOptOut, chooseAdConsent, currentAdConsent, initializeAdConsent, refreshAdConsent } from '@/lib/google-ad-consent'

export function AdCookieNotice() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    void initializeAdConsent().then(s => setOpen(!s || (!s.explicit && regionNeedsAdChoice(s.country))))
    const settings = () => setOpen(true)
    const storage = (event: StorageEvent) => { if (event.key === 'icecar-ad-choice-change') void refreshAdConsent() }
    const focus = () => { if (adOptOut() && currentAdConsent()?.allowed) void chooseAdConsent('reject').catch(() => setError('Não foi possível salvar a recusa. Tente novamente.')) }
    window.addEventListener('icecar-ad-settings', settings)
    window.addEventListener('storage', storage)
    window.addEventListener('focus', focus)
    return () => { window.removeEventListener('icecar-ad-settings', settings); window.removeEventListener('storage', storage); window.removeEventListener('focus', focus) }
  }, [])
  const choose = async (choice: 'accept' | 'reject') => {
    setBusy(true); setError('')
    try { await chooseAdConsent(choice); setOpen(false) } catch (e) { setError(e instanceof Error ? e.message : 'Tente novamente.') } finally { setBusy(false) }
  }
  if (!open) return null
  return <section aria-label="Preferências de publicidade" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-h-[85dvh] max-w-2xl overflow-y-auto rounded-lg border border-border bg-background p-5 text-foreground shadow-lg" role="region">
    <h2 className="text-lg font-bold">{AD_NOTICE.title}</h2>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{AD_NOTICE.text} <Link to="/politicas/$slug" params={{ slug: 'privacidade' }} className="underline">Política de privacidade</Link></p>
    {adOptOut() && <p className="mt-2 text-xs">Seu navegador solicitou o bloqueio de publicidade. Essa preferência será respeitada.</p>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    <div className="mt-4 grid grid-cols-2 gap-3">
      <Button className="h-auto min-h-10 min-w-0 whitespace-normal" variant="outline" size="lg" disabled={busy} onClick={() => void choose('reject')}>Recusar publicidade</Button>
      <Button className="h-auto min-h-10 min-w-0 whitespace-normal" size="lg" disabled={busy || adOptOut()} onClick={() => void choose('accept')}>Aceitar publicidade</Button>
    </div>
  </section>
}