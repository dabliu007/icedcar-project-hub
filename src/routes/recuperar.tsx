import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { getRecovery } from '@/lib/recovery.functions'
import { recoveryCaptureSchema } from '@/lib/recovery-rules'
import { useCart } from '@/components/store/cart-context'
import { PixPayment, type PixCharge } from '@/components/checkout/pix-payment'
import { Button } from '@/components/ui/button'
import { ShoppingBag } from 'lucide-react'

export const Route = createFileRoute('/recuperar')({
  validateSearch: (s: Record<string, unknown>) => ({ token: typeof s.token === 'string' ? s.token : '' }),
  head: () => ({ meta: [
    { title: 'Retomar compra | IcedCar' }, { name: 'description', content: 'Consulte seu carrinho ou o pagamento original da IcedCar.' },
    { property: 'og:title', content: 'Retomar compra | IcedCar' }, { property: 'og:description', content: 'Consulte seu carrinho ou o pagamento original da IcedCar.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }), component: Recovery,
})

function Recovery() {
  const { token } = Route.useSearch()
  const read = useServerFn(getRecovery)
  const { clear, addItem, incrementItem, setShipping, hydrated } = useCart()
  const navigate = useNavigate()
  const [charge, setCharge] = useState<PixCharge | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  async function resume() {
    setLoading(true)
    try {
      const result = await read({ data: { token } })
      if (!result.available) { setMessage('Este link expirou ou o pedido já não está pendente. Não faça um segundo pagamento.'); return }
      if (result.kind === 'pix' && result.pix) { setCharge(result.pix); return }
      const parsed = recoveryCaptureSchema.shape.cart.safeParse(result.cart)
      if (!parsed.success) { setMessage('Carrinho indisponível.'); return }
      // Expand quantities into individual cart entries without trusting old stored prices at payment.
      clear()
      for (const item of parsed.data) for (let i = 0; i < item.quantity; i++) addItem(item)
      if (result.shippingId === 'gratis' || result.shippingId === 'expresso') setShipping(result.shippingId)
      await navigate({ to: '/checkout' })
    } catch { setMessage('Não foi possível consultar sua compra. Tente novamente.'); }
    finally { setLoading(false) }
  }
  return <main className="checkout-theme min-h-dvh bg-checkout-page px-5 py-12 text-foreground"><div className="mx-auto max-w-lg">
    <img src="/brand/icedcar-logo.svg" alt="IcedCar" className="mb-8 h-10" />
    {charge ? <PixPayment charge={charge} onPaid={() => { setCharge(null); setMessage('Pagamento confirmado. Não faça um segundo pagamento. Nossa equipe entrará em contato pelo WhatsApp.') }} /> : <>
      <h1 className="mb-4 text-2xl font-bold">Sua compra IcedCar</h1>
      {message && <p role="status" className="mb-5 text-sm text-muted-foreground">{message}</p>}
      <Button onClick={resume} disabled={loading || !hydrated || !token}><ShoppingBag />{loading ? 'Consultando…' : 'Consultar minha compra'}</Button>
    </>}
  </div></main>
}