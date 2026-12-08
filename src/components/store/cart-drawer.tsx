'use client'

import Image from '@/lib/shims/image'
import { Lock, Plus, RotateCcw, ShieldCheck, ShoppingBag, X } from 'lucide-react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { formatBRL, useCart } from './cart-context'
import { requestCheckout } from '@/lib/checkout'

export function CartDrawer() {
  const { items, isOpen, setOpen, removeItem, subtotal, count } = useCart()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (st) => st.location.pathname })

  function addAnother() {
    setOpen(false)
    const scroll = () => document.getElementById('comprar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (pathname === '/personalizar' || pathname.startsWith('/cooler-personalizado/')) scroll()
    else void navigate({ to: '/personalizar' }).then(() => setTimeout(scroll, 100))
  }
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Carrinho">
      <button type="button" aria-label="Fechar carrinho" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl animate-in slide-in-from-right">
        <div className="flex items-center justify-between border-b border-neutral-100 py-3 pl-5 pr-3">
          <h2 className="text-base font-semibold text-ink">
            Carrinho {count > 0 && <span className="font-normal text-neutral-400">({count})</span>}
          </h2>
          <button
            type="button"
            aria-label="Fechar carrinho"
            onClick={() => setOpen(false)}
            className="flex size-10 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingBag className="size-9 text-neutral-300" aria-hidden="true" />
            <p className="text-sm text-neutral-500">Seu carrinho está vazio.</p>
            <a
              href="/personalizar"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white"
            >
              Montar meu IcedCar
            </a>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
            <div className="px-5 pt-4">
              <Image
                src="/media/checkout/banner-carrinho.webp"
                alt="Seu IcedCar está quase garantido! Finalize seu pedido agora."
                width={1600}
                height={854}
                sizes="(max-width: 448px) 100vw, 448px"
                className="h-auto w-full rounded-lg"
                priority
              />
            </div>
            <ul className="divide-y divide-neutral-100 px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                    <Image src={item.image ?? "/media/icedcar-main.webp"} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium leading-snug text-ink">{item.title}</p>
                      <p className="shrink-0 text-sm font-semibold text-ink">{formatBRL(item.price * item.quantity)}</p>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">{item.description}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.title}`}
                      className="mt-2 self-start text-xs text-neutral-500 underline underline-offset-2 hover:text-ink"
                    >
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            </div>

            <div className="border-t border-neutral-100 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Subtotal</span>
                <span className="text-lg font-semibold text-ink">{formatBRL(subtotal)}</span>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-success">Frete grátis em cerca de 7 dias úteis · Expresso no checkout</p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  requestCheckout()
                }}
                className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-cta text-base font-extrabold uppercase tracking-wide text-white shadow-lg shadow-cta/25 transition-colors hover:bg-cta-hover"
              >
                <Lock className="size-4" aria-hidden="true" /> Finalizar compra
              </button>
              <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-neutral-500">
                <li className="flex items-center gap-1"><Lock className="size-3.5" aria-hidden="true" /> Compra segura</li>
                <li className="flex items-center gap-1"><ShieldCheck className="size-3.5" aria-hidden="true" /> Garantia de 2 anos</li>
                <li className="flex items-center gap-1"><RotateCcw className="size-3.5" aria-hidden="true" /> 7 dias para troca</li>
              </ul>
              <button
                type="button"
                onClick={addAnother}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 text-sm font-semibold text-ink hover:border-ink"
              >
                <Plus className="size-4" /> Adicionar outro cooler (outro carro ou presente)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
