'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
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
  setMainPrice: (price: number) => void
  setOpen: (open: boolean) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)
  const [shippingId, setShipping] = useState<ShippingOptionId>(DEFAULT_SHIPPING_ID)
  const [cep, setCep] = useState('')
  const [restored, setRestored] = useState(false)
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem('icecar-cart') ?? '[]')
      if (Array.isArray(saved)) setItems(saved.filter((item): item is CartItem => Boolean(item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.description === 'string' && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0)).slice(0, 10))
    } catch {}
    setRestored(true)
  }, [])
  useEffect(() => {
    if (!restored) return
    try { sessionStorage.setItem('icecar-cart', JSON.stringify(items)) } catch {}
  }, [items, restored])

  const addItem = useCallback((item: Omit<CartItem, 'id' | 'quantity'>) => {
    setItems((prev) => [...prev, { ...item, id: crypto.randomUUID(), quantity: 1 }])
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const incrementItem = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)))
  }, [])
  const decrementItem = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id && i.quantity > 1 ? { ...i, quantity: i.quantity - 1 } : i)))
  }, [])

  const clear = useCallback(() => setItems([]), [])
  const setMainPrice = useCallback((price: number) => {
    setItems((prev) => prev.map((i) => (i.productId ? i : { ...i, price })))
  }, [])

  const value = useMemo(() => {
    const shipping = getShippingOption(shippingId)
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    return {
      items,
      isOpen,
      setOpen,
      addItem,
      removeItem,
      incrementItem,
      decrementItem,
      clear,
      setMainPrice,
      shipping,
      extraDays: items.some((i) => i.customModel) ? CUSTOM_MODEL_EXTRA_DAYS : 0,
      setShipping,
      cep,
      setCep,
      subtotal,
      total: subtotal > 0 ? subtotal + shipping.price : 0,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
    }
  }, [items, isOpen, addItem, removeItem, incrementItem, decrementItem, clear, setMainPrice, shippingId, cep])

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
  setMainPrice: () => {},
  setOpen: () => {},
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
