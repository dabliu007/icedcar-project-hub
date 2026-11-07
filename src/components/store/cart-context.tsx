'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CART_KEY = 'icecar-cart-v1'
import { mainUnitPrices, usePricing } from '@/lib/pricing'
import {
  CUSTOM_MODEL_EXTRA_DAYS,
  DEFAULT_SHIPPING_ID,
  getShippingOption, type ShippingOption, type ShippingOptionId } from '@/lib/shipping'

export type CartItem = {
  id: string
  title: string
  description: string
  price: number
  quantity: number
  customModel?: boolean
  productId?: string
  image?: string
}

type CartContextValue = {
  items: CartItem[]
  isOpen: boolean
  subtotal: number
  total: number
  count: number
  shipping: ShippingOption
  extraDays: number
  cep: string
  setShipping: (id: ShippingOptionId) => void
  setCep: (cep: string) => void
  addItem: (item: Omit<CartItem, 'id' | 'quantity'>) => void
  removeItem: (id: string) => void
  incrementItem: (id: string) => void
  decrementItem: (id: string) => void
  clear: () => void
  /** Registra o preço da oferta de saída; vale somente enquanto houver 1 cooler no carrinho. */
  applyOffer: (price: number) => void
  setOpen: (open: boolean) => void
  hydrated: boolean
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pricing = usePricing()
  const [rawItems, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)
  const [shippingId, setShipping] = useState<ShippingOptionId>(DEFAULT_SHIPPING_ID)
  const [cep, setCep] = useState('')
  const [offerPrice, setOfferPrice] = useState<number | null>(null)
  const [hydrated, setHydrated] = useState(false)

  // O carrinho sobrevive ao recarregamento da página (ex.: ida para /checkout).
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(CART_KEY) ?? window.localStorage.getItem(CART_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        if (Array.isArray(saved?.items)) setItems((saved.items as CartItem[]).flatMap((i) =>
          i.productId || !(i.quantity > 1) ? [i] : Array.from({ length: i.quantity }, (_, n) => ({ ...i, id: n ? crypto.randomUUID() : i.id, quantity: 1 }))))
        if (typeof saved?.cep === 'string') setCep(saved.cep)
        if (typeof saved?.shippingId === 'string') setShipping(saved.shippingId)
        if (typeof saved?.offerPrice === 'number') setOfferPrice(saved.offerPrice)
      }
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    const raw = JSON.stringify({ items: rawItems, cep, shippingId, offerPrice })
    try { window.sessionStorage.setItem(CART_KEY, raw) } catch {}
    try { window.localStorage.setItem(CART_KEY, raw) } catch {}
  }, [hydrated, rawItems, cep, shippingId, offerPrice])

  const addItem = useCallback((item: Omit<CartItem, 'id' | 'quantity'>) => {
    setItems((prev) => [...prev, { ...item, id: crypto.randomUUID(), quantity: 1 }])
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const incrementItem = useCallback((id: string) => {
    // Cada cooler é uma unidade personalizada (com sua própria placa): duplica a linha em vez de somar quantidade.
    setItems((prev) => {
      const item = prev.find((i) => i.id === id)
      if (item && !item.productId) return [...prev, { ...item, id: crypto.randomUUID(), quantity: 1 }]
      return prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
    })
  }, [])
  const decrementItem = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id && i.quantity > 1 ? { ...i, quantity: i.quantity - 1 } : i)))
  }, [])

  const clear = useCallback(() => {
    setItems([])
    setOfferPrice(null)
  }, [])
  const applyOffer = useCallback((price: number) => setOfferPrice(price), [])

  const value = useMemo(() => {
    // Preço do cooler: depende de quantas unidades há no carrinho; a oferta de saída só vale para 1 unidade.
    const mainCount = rawItems.filter((i) => !i.productId).length
    const unitPrices = mainUnitPrices(mainCount, offerPrice, pricing)
    let n = 0
    const items = rawItems.map((i) => (i.productId ? i : { ...i, quantity: 1, price: unitPrices[n++] ?? i.price }))
    const shipping = getShippingOption(shippingId)
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    return {
      items,
      hydrated,
      isOpen,
      setOpen,
      addItem,
      removeItem,
      incrementItem,
      decrementItem,
      clear,
      applyOffer,
      shipping,
      extraDays: items.some((i) => i.customModel) ? CUSTOM_MODEL_EXTRA_DAYS : 0,
      setShipping,
      cep,
      setCep,
      subtotal,
      total: subtotal > 0 ? subtotal + shipping.price : 0,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
    }
  }, [rawItems, hydrated, isOpen, addItem, removeItem, incrementItem, decrementItem, clear, applyOffer, shippingId, cep, offerPrice, pricing.price, pricing.exitPrice])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

const EMPTY_CART: CartContextValue = {
  items: [],
  isOpen: false,
  subtotal: 0,
  total: 0,
  count: 0,
  shipping: getShippingOption(DEFAULT_SHIPPING_ID),
  extraDays: 0,
  cep: '',
  setShipping: () => {},
  setCep: () => {},
  addItem: () => {},
  removeItem: () => {},
  incrementItem: () => {},
  decrementItem: () => {},
  clear: () => {},
  applyOffer: () => {},
  setOpen: () => {},
  hydrated: true,
}

export function useCart() {
  const ctx = useContext(CartContext)
  // Sem provider (ex.: o preview trocou o módulo a quente e des sincronizou o
  // contexto), entregamos um carrinho vazio em vez de quebrar a tela inteira.
  if (!ctx) {
    console.warn('useCart: CartProvider ausente — usando carrinho vazio.')
    return EMPTY_CART
  }
  return ctx
}

export function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
