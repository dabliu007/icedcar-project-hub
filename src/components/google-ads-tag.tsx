import { useEffect } from 'react'
import { googleAdsAllowed, initializeAdConsent } from '@/lib/google-ad-consent'

const GOOGLE_ADS_ID = 'AW-18514126903'
const NEW_GOOGLE_ADS_ID = 'AW-18476760520'
const THIRD_GOOGLE_ADS_ID = 'AW-18511825514'
const PURCHASE_CONVERSION = 'AW-18514126903/IS-FCPSYr50dELfQnPxE'
const NEW_PURCHASE_CONVERSION = 'AW-18476760520/M-EbCN3hgacdEMj7s-pE'
const THIRD_PURCHASE_CONVERSION = 'AW-18511825514/M3hTCMDarasdEOqUkPtE'

type GtagFn = (...args: unknown[]) => void
type GtagWindow = { dataLayer?: unknown[]; gtag?: GtagFn }

function ensureGtag(): GtagFn {
  const w = window as unknown as GtagWindow
  w.dataLayer = w.dataLayer || []
  if (!w.gtag) {
    // gtag.js only processes `arguments` objects, exactly like the official snippet.
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer?.push(arguments)
    } as GtagFn
  }
  return w.gtag
}

/** Dispara a conversão "Compra" do Google Ads uma única vez por pedido. */
export function trackGoogleAdsPurchase(value: number, transactionId: string) {
  if (typeof window === 'undefined' || !googleAdsAllowed()) return
  const key = `icedcar-gads-${transactionId}`
  try {
    if (localStorage.getItem(key)) return
    localStorage.setItem(key, '1')
  } catch {
    /* ignore */
  }
  const conversionParams = {
    value: Math.round(value * 100) / 100,
    currency: 'BRL',
    transaction_id: transactionId,
  }
  // Ambas as contas recebem a conversão; os labels são específicos de cada conta.
  ensureGtag()('event', 'conversion', { send_to: PURCHASE_CONVERSION, ...conversionParams })
  ensureGtag()('event', 'conversion', { send_to: NEW_PURCHASE_CONVERSION, ...conversionParams })
  ensureGtag()('event', 'conversion', { send_to: THIRD_PURCHASE_CONVERSION, ...conversionParams })
}

export function GoogleAdsTag() {
  useEffect(() => {
    let initialized = false
    const initialize = () => {
    if (!googleAdsAllowed() || initialized) return
    initialized = true
    const gtag = ensureGtag()
    gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })
    if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}"]`)) {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`
      document.head.appendChild(script)
    }
    gtag('js', new Date())
    gtag('config', GOOGLE_ADS_ID)
    gtag('config', NEW_GOOGLE_ADS_ID)
    gtag('config', THIRD_GOOGLE_ADS_ID)
    }
    const update = () => {
      if (!googleAdsAllowed()) {
        const w = window as unknown as GtagWindow
        w.gtag?.('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
      } else initialize()
    }
    window.addEventListener('icecar-ad-consent-change', update)
    void initializeAdConsent().then(initialize)
    initialize()
    return () => window.removeEventListener('icecar-ad-consent-change', update)
  }, [])

  return null
}
