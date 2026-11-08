import { describe, expect, it } from 'vitest'
import { basicExportAuthorized, googlePurchaseCsv, type ExportOrder } from './google-ads-export'
import { AD_NOTICE_VERSION, regionNeedsAdChoice } from './google-ad-consent-shared'

const permission = { allowed:true, explicit:true, country:'BR', notice_version:AD_NOTICE_VERSION }
const order: ExportOrder = { status:'paid',kind:'produto',order_ref:'IC123',amount:249.90,paid_at:'2026-11-08T03:00:00Z',tracking:{gclid:'CLICK_123'},ad_collection_permission:permission,ad_conversion_permission:permission,consent:permission }
describe('Google paid purchase export', () => {
  it('uses the same browser order ID and exact paid reais amount', () => {
    expect(googlePurchaseCsv([order])).toContain('"IC123","2026-11-08T03:00:00.000Z","249.90","BRL","CLICK_123"')
  })
  it('excludes generated but unpaid Pix', () => expect(googlePurchaseCsv([{...order,status:'pending'}])).not.toContain('IC123'))
  it('excludes customs and invoice fees', () => expect(googlePurchaseCsv([{...order,kind:'taxa'}])).not.toContain('IC123'))
  it('does not attribute unknown-source sales', () => expect(googlePurchaseCsv([{...order,tracking:{}}])).not.toContain('IC123'))
  it('does not export historical orders without evidence', () => expect(googlePurchaseCsv([{...order,ad_collection_permission:null}])).not.toContain('IC123'))
  it('does not replay a blocked payment after acceptance', () => expect(googlePurchaseCsv([{...order,ad_conversion_permission:{...permission,allowed:false}}])).not.toContain('IC123'))
  it('excludes withdrawals despite earlier payment consent', () => expect(googlePurchaseCsv([{...order,consent:{...permission,allowed:false}}])).not.toContain('IC123'))
  it('blocks unknown and regulated regions without explicit consent', () => {
    for (const country of ['DE','PT','GB','CH','XX','T1','']) expect(regionNeedsAdChoice(country)).toBe(true)
    expect(regionNeedsAdChoice('BR')).toBe(false)
    expect(googlePurchaseCsv([{...order,consent:{...permission,country:'DE',explicit:false}}])).not.toContain('IC123')
  })
  it('requires correct Basic credentials', async () => {
    expect(await basicExportAuthorized(null,'user','password')).toBe(false)
    expect(await basicExportAuthorized('Basic '+btoa('user:wrong'),'user','password')).toBe(false)
    expect(await basicExportAuthorized('Basic '+btoa('user:password'),'user','password')).toBe(true)
    expect(await basicExportAuthorized('Basic '+btoa('user:password'),undefined,undefined)).toBe(false)
  })
})