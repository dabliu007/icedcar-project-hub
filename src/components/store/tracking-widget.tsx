import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

type TrackingConfig = { containerId: string; primaryColor: string; title: string; subtitle: string }
declare global {
  interface Window {
    DiaLOGTrackingConfig?: TrackingConfig
    DiaLOGTracking?: { init: (config: TrackingConfig) => void }
  }
}

export function TrackingWidget() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let cancelled = false
    const scripts: HTMLScriptElement[] = []
    const config: TrackingConfig = {
      containerId: 'dialog-tracking-widget',
      primaryColor: getComputedStyle(container).getPropertyValue('--tracking-accent').trim(),
      title: 'Rastreie seu Pedido',
      subtitle: 'Digite o código de rastreio para acompanhar sua encomenda em tempo real.',
    }
    window.DiaLOGTrackingConfig = config
    setState('loading')

    function enhance() {
      const input = container?.querySelector('input')
      input?.setAttribute('aria-label', 'Código de rastreio')
      input?.setAttribute('autocomplete', 'off')
      input?.setAttribute('autocapitalize', 'characters')
      container?.querySelector('.dlg-track-result-area')?.setAttribute('aria-live', 'polite')
      if (container?.querySelector('.dlg-track-input')) setState('ready')
    }

    function load(url: string, fallback: boolean) {
      if (cancelled) return
      const script = document.createElement('script')
      script.src = url
      script.defer = true
      const failed = () => {
        if (cancelled) return
        if (!fallback) load('https://dnpgrcriaqpcybhzikvh.supabase.co/functions/v1/tracking-widget', true)
        else setState('error')
      }
      script.onerror = failed
      script.onload = () => {
        if (cancelled) return
        if (!window.DiaLOGTracking) { failed(); return }
        window.DiaLOGTracking.init(config)
        enhance()
      }
      scripts.push(script)
      document.head.appendChild(script)
    }

    const observer = new MutationObserver(enhance)
    observer.observe(container, { childList: true, subtree: true })
    if (window.DiaLOGTracking) { window.DiaLOGTracking.init(config); enhance() }
    else load('https://acompanhar.my-trackcode.online/widget/tracking-widget.js', false)
    const timeout = window.setTimeout(() => {
      if (!container?.querySelector('.dlg-track-input')) setState('error')
    }, 20000)
    return () => {
      cancelled = true
      observer.disconnect()
      window.clearTimeout(timeout)
      scripts.forEach((script) => script.remove())
      if (window.DiaLOGTrackingConfig === config) delete window.DiaLOGTrackingConfig
    }
  }, [attempt])

  return (
    <div className="tracking-widget min-w-0">
      {state === 'loading' && <div role="status" className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" /> Carregando rastreio…</div>}
      {state === 'error' && <div role="alert" className="py-12 text-center"><p className="font-semibold">Rastreio temporariamente indisponível</p><p className="mt-2 text-sm text-muted-foreground">Tente novamente em alguns instantes.</p><Button variant="outline" onClick={() => setAttempt((value) => value + 1)} className="mt-5"><RefreshCw /> Tentar novamente</Button></div>}
      <div id="dialog-tracking-widget" ref={containerRef} className={state !== 'ready' ? 'hidden' : undefined} />
    </div>
  )
}