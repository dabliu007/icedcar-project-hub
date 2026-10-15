'use client'

import { useState } from 'react'
import Image from '@/lib/shims/image'
import { Flame, Menu, ShoppingBag, X } from 'lucide-react'
import { useCart } from './cart-context'
import { InlineCountdown } from './countdown'

const navLinks = [
  { label: 'Comprar agora', href: '#comprar' },
  { label: 'Conheça o IcedCar', href: '#produto' },
  { label: 'Avaliações', href: '#avaliacoes' },
  { label: 'Quem somos', href: '#quem-somos' },
  { label: 'Nossa loja', href: '#nossa-loja' },
  { label: 'Perguntas frequentes', href: '#faq' },
  { label: 'Rastrear pedido', href: '/rastreio' },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count, setOpen } = useCart()

  return (
    <>
      <div className="flex items-center justify-center gap-2 bg-ink px-4 py-2 text-[11px] font-semibold text-white sm:text-sm">
        <Flame className="size-3.5 shrink-0 fill-cta text-cta" aria-hidden="true" />
        <span className="uppercase tracking-wide">Esquenta Black Friday</span>
        <span className="text-white/40" aria-hidden="true">
          |
        </span>
        <span>
          Termina em <InlineCountdown className="font-bold text-cta" />
        </span>
      </div>
      <header className="sticky top-0 z-40 border-b border-neutral-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setMenuOpen(true)}
            className="-ml-2 flex size-10 items-center justify-center rounded-full text-ink hover:bg-neutral-100"
          >
            <Menu className="size-6" />
          </button>
          <a href="#" aria-label="IcedCar - Início">
            <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={124} height={41} priority />
          </a>
          <button
            type="button"
            aria-label={`Abrir carrinho (${count} itens)`}
            onClick={() => setOpen(true)}
            className="relative -mr-2 flex size-10 items-center justify-center rounded-full text-ink hover:bg-neutral-100"
          >
            <ShoppingBag className="size-6" />
            {count > 0 && (
              <span className="absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-cta text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="relative flex h-full w-80 max-w-[85%] flex-col bg-white p-6 shadow-xl animate-in slide-in-from-left">
            <div className="mb-8 flex items-center justify-between">
              <Image src="/brand/icedcar-logo.svg" alt="IcedCar" width={120} height={40} />
              <button
                type="button"
                aria-label="Fechar menu"
                onClick={() => setMenuOpen(false)}
                className="flex size-10 items-center justify-center rounded-full hover:bg-neutral-100"
              >
                <X className="size-5" />
              </button>
            </div>
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base font-semibold text-ink hover:bg-neutral-100"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#comprar"
              onClick={() => setMenuOpen(false)}
              className="mt-auto flex h-14 items-center justify-center rounded-full bg-cta font-bold text-white"
            >
              Quero o meu IcedCar
            </a>
          </nav>
        </div>
      )}
    </>
  )
}
