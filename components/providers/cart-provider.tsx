"use client"

import * as React from "react"

import { getCurrentCart, updateCartItemQuantity, removeCartItem, clearCart } from "@/lib/cart/api"
import type { CartItem } from "@/lib/cart/types"

type CartContextValue = {
  /** Cart lines used by the navbar cart drawer, grouped by store in the UI. */
  items: CartItem[]
  /** Total quantity of units in the active cart (not unique line items). */
  itemCount: number
  /** Load cart from server. Returns true if successful. */
  loadCart: () => Promise<boolean>
  /** Update quantity of a cart item. */
  updateQuantity: (productId: string, quantity: number) => Promise<boolean>
  /** Remove a cart item. */
  removeItem: (productId: string) => Promise<boolean>
  /** Clear the entire cart. */
  clearCart: () => Promise<boolean>
}

const CartContext = React.createContext<CartContextValue | null>(null)

const EMPTY_CART_ITEMS: readonly CartItem[] = []

/**
 * Single integration seam for the cart state.
 *
 * Fetches the active cart from the backend API (`GET /api/v1/cart`),
 * and provides mutations to update quantities and remove items.
 * When the cart API fully replaces the placeholder, the drawer and
 * navbar consume `useCart()` unchanged.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>(EMPTY_CART_ITEMS)
  const [itemCount, setItemCount] = React.useState(0)
  const [loading, setLoading] = React.useState(true)

  const loadCart = React.useCallback(async () => {
    try {
      const cart = await getCurrentCart()
      setItems(cart.items)
      setItemCount(cart.itemCount ?? cart.items.reduce((total, item) => total + item.quantity, 0))
    } catch (error) {
      console.error("Failed to load cart:", error)
      setItems(EMPTY_CART_ITEMS)
      setItemCount(0)
    } finally {
      setLoading(false)
    }
  }, [])

  const updateQuantity = React.useCallback(
    async (productId: string, quantity: number) => {
      try {
        const result = await updateCartItemQuantity(productId, quantity)
        setItems(result.items)
        setItemCount(result.items.reduce((total, item) => total + item.quantity, 0))
        return true
      } catch (error) {
        console.error("Failed to update cart item quantity:", error)
        return false
      }
    },
    []
  )

  const removeItem = React.useCallback(
    async (productId: string) => {
      try {
        const result = await removeCartItem(productId)
        setItems(result.items)
        setItemCount(result.items.reduce((total, item) => total + item.quantity, 0))
        return true
      } catch (error) {
        console.error("Failed to remove cart item:", error)
        return false
      }
    },
    []
  )

  const clear = React.useCallback(async () => {
    try {
      const result = await clearCart()
      setItems(result.items)
      setItemCount(result.items.reduce((total, item) => total + item.quantity, 0))
      return true
    } catch (error) {
      console.error("Failed to clear cart:", error)
      return false
    }
  }, [])

  // Initial load
  React.useEffect(() => {
    loadCart()
  }, [loadCart])

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: Number.isFinite(itemCount) ? Math.max(0, Math.trunc(itemCount)) : 0,
      loadCart,
      updateQuantity,
      removeItem,
      clearCart: clear,
    }),
    [items, itemCount, loadCart, updateQuantity, removeItem, clear]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = React.useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }

  return context
}
