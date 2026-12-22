"use client"

import * as React from "react"

import { getCartItemCount } from "@/lib/cart/cart"
import type { CartItem } from "@/lib/cart/types"

type CartContextValue = {
  /** Cart lines used by the navbar cart drawer, grouped by store in the UI. */
  items: readonly CartItem[]
  /** Total quantity of units in the active cart (not unique line items). */
  itemCount: number
}

const CartContext = React.createContext<CartContextValue | null>(null)

const EMPTY_CART_ITEMS: readonly CartItem[] = []

/**
 * Single integration seam for the cart state.
 *
 * The cart module/endpoints are not implemented in this repo yet, so this
 * provider exposes an empty cart. When the cart API (`/api/v1/cart`) lands,
 * replace `items` here; the navbar consumes `useCart()` unchanged.
 *
 * Note: approved MVP rule BR-001 allows only one store per cart. The drawer
 * groups lines by store for display, but backend validation still enforces
 * the one-store rule.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const value = React.useMemo<CartContextValue>(
    () => ({
      items: EMPTY_CART_ITEMS,
      itemCount: getCartItemCount(EMPTY_CART_ITEMS),
    }),
    []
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
