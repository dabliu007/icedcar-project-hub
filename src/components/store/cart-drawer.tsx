'use client'

import Image from '@/lib/shims/image'
import Link from '@/lib/shims/link'
import { Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { formatBRL, useCart } from './cart-context'

export function CartDrawer() {
  const { items, isOpen, setOpen, removeItem, incrementItem, decrementItem, subtotal, count } = useCart()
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
                    {!item.productId && (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="flex items-center rounded-lg border border-neutral-200">
                          <button type="button" aria-label="Diminuir quantidade" onClick={() => decrementItem(item.id)} disabled={item.quantity <= 1} className="flex size-9 items-center justify-center text-ink disabled:opacity-30"><Minus className="size-4" /></button>
                          <span className="w-8 text-center text-sm font-semibold tabular-nums text-ink">{item.quantity}</span>
                          <button type="button" aria-label="Aumentar quantidade" onClick={() => incrementItem(item.id)} className="flex size-9 items-center justify-center text-ink"><Plus className="size-4" /></button>
                        </div>
                        <button type="button" onClick={() => incrementItem(item.id)} className="text-xs font-semibold text-cta underline underline-offset-2">+ Adicionar mais uma unidade</button>
                      </div>
                    )}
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
              <p className="mt-0.5 text-xs text-neutral-500">Frete grátis em cerca de 7 dias úteis. Expresso no checkout.</p>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-4 flex h-13 w-full items-center justify-center rounded-lg bg-cta text-[15px] font-semibold text-white transition-colors hover:bg-cta-hover"
              >
                Finalizar compra
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-1 w-full py-2.5 text-sm text-neutral-600 hover:text-ink"
              >
                Continuar comprando
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
