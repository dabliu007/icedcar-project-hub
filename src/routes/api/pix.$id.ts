import { createFileRoute } from '@tanstack/react-router'
import { getCodefyTransaction } from '@/lib/codefy'
import { getTransaction, isPaidStatus } from '@/lib/umbrella'
import { getAssetPayTransaction, isAssetPayPaid } from '@/lib/assetpay'
import { isTransactionNotFound } from '@/lib/gateway-errors'

async function GET(_request: Request, params: { id: string }) {
  const { id } = params
  if (!/^[\w-]{6,90}$/.test(id)) return Response.json({ error: 'ID inválido' }, { status: 400 })

  try {
    if (id.startsWith('mfy_')) {
      const { readMasterfyPayment } = await import('@/lib/masterfy.server')
      const { amount: _amount, ...payment } = await readMasterfyPayment(id)
      return Response.json(payment, { headers: { 'Cache-Control': 'no-store' } })
    }
    if (id.startsWith('mgf_')) {
      const { getMangofyTransaction, isMangofyPaid } = await import('@/lib/mangofy')
      const tx = await getMangofyTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isMangofyPaid(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isMangofyPaid(tx.status), paidAt: tx.paidAt })
    }
    if (id.startsWith('unp_')) {
      const { getUnipayTransaction, isUnipayPaid } = await import('@/lib/unipay')
      const tx = await getUnipayTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isUnipayPaid(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isUnipayPaid(tx.status), paidAt: tx.paidAt })
    }
    if (id.startsWith('vnp_')) {
      const { reconcileVenusPayTransaction } = await import('@/lib/venuspay.server')
      return Response.json(await reconcileVenusPayTransaction(id.slice(4)))
    }
    if (id.startsWith('asp_')) {
      const tx = await getAssetPayTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isAssetPayPaid(tx.status))
      return Response.json({ status: tx.status, paid: isAssetPayPaid(tx.status), paidAt: null })
    }
    if (id.startsWith('bkc_')) {
      const { getBlackcatTransaction, isBlackcatPaid } = await import('@/lib/blackcat')
      const tx = await getBlackcatTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isBlackcatPaid(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isBlackcatPaid(tx.status), paidAt: tx.paidAt })
    }
    if (id.startsWith('inv_')) {
      const { getInvictusTransaction, isInvictusPaid } = await import('@/lib/invictus')
      const tx = await getInvictusTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isInvictusPaid(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isInvictusPaid(tx.status), paidAt: tx.paidAt })
    }
    if (id.startsWith('syp_')) {
      // SyncPay caps status lookups at 5 per transaction; the webhook updates the order, polling reads it.
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
      const { data } = await supabaseAdmin.from('store_orders').select('status, provider_status, paid_at').eq('transaction_id', id).limit(1).maybeSingle()
      if (!data) return Response.json({ error: 'Transação não encontrada' }, { status: 404 })
      return Response.json({ status: data.provider_status ?? data.status, paid: data.status === 'paid', paidAt: data.paid_at })
    }
    if (id.startsWith('bhv_')) {
      const { getBeehiveTransaction, isBeehivePaid } = await import('@/lib/beehive')
      const tx = await getBeehiveTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isBeehivePaid(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isBeehivePaid(tx.status), paidAt: tx.paidAt })
    }
    if (id.startsWith('umb_')) {
      const tx = await getTransaction(id.slice(4))
      const { updateStorePayment } = await import('@/lib/orders.server')
      await updateStorePayment(id, tx.status, isPaidStatus(tx.status), tx.paidAt)
      return Response.json({ status: tx.status, paid: isPaidStatus(tx.status), paidAt: tx.paidAt })
    }
    const tx = await getCodefyTransaction(id.replace(/^cfy_/, ''))
    const { updateStorePayment } = await import('@/lib/orders.server')
    await updateStorePayment(id, tx.status, String(tx.status).toLowerCase() === 'paid', tx.paid_at)
    return Response.json({
      status: tx.status,
      paid: String(tx.status).toLowerCase() === 'paid',
      paidAt: tx.paid_at ?? null,
    })
  } catch (error) {
    // O gateway não conhece esta transação: ela nunca vai aparecer, então
    // avisar o cliente em vez de devolver um erro genérico de comunicação.
    if (isTransactionNotFound(error)) return Response.json({ status: 'not_found', paid: false, paidAt: null }, { status: 404 })
    return Response.json({ error: 'Não foi possível consultar o pagamento' }, { status: 502 })
  }
}

export const Route = createFileRoute('/api/pix/$id')({
  server: { handlers: { GET: ({ request, params }) => GET(request, params) } },
})
