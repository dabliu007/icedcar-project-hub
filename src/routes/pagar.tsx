import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useEffect, useState } from 'react'
import { getPaymentLink } from '@/lib/payment-link.functions'
import { PixPayment, type PixCharge } from '@/components/checkout/pix-payment'
import { POST_PURCHASE_ROUTE } from '@/lib/post-purchase'

export const Route = createFileRoute('/pagar')({
  validateSearch: (s: Record<string, unknown>) => ({ pedido: typeof s.pedido === 'string' ? s.pedido : '' }),
  head: () => ({ meta: [
    { title: 'Pagamento do pedido | IcedCar' }, { name: 'description', content: 'Pague seu pedido IcedCar com Pix.' },
    { property: 'og:title', content: 'Pagamento do pedido | IcedCar' }, { property: 'og:description', content: 'Pague seu pedido IcedCar com Pix.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: PayLink,
})

function PayLink() {
  const navigate = useNavigate()
  const { pedido } = Route.useSearch()
  const read = useServerFn(getPaymentLink)
  const [charge, setCharge] = useState<PixCharge | null>(null)
  const [message, setMessage] = useState('Carregando seu pagamento…')
  useEffect(() => {
    read({ data: { ref: pedido.toUpperCase() } })
      .then(r => {
        if (r.state === 'pending') { setCharge(r.charge); setMessage('') }
        else setMessage(r.state === 'paid' ? 'Este pedido já está pago. Não faça um segundo pagamento.' : 'Este link de pagamento não está mais disponível.')
      })
      .catch(() => setMessage('Este link de pagamento não está mais disponível.'))
  }, [pedido, read])
  return <main className="checkout-theme min-h-dvh bg-checkout-page px-5 py-12 text-foreground"><div className="mx-auto max-w-lg">
    <img src="/brand/icedcar-logo.svg" alt="IcedCar" className="mb-8 h-10" />
    {charge
      ? <PixPayment charge={charge} onPaid={() => { void navigate({ to: POST_PURCHASE_ROUTE, search: { pedido: charge.orderRef, transacao: charge.transactionId, valor: String(charge.amount), nome: undefined, email: undefined, entrega: undefined } }) }} />
      : <p role="status" className="text-sm text-muted-foreground">{message}</p>}
  </div></main>
}
