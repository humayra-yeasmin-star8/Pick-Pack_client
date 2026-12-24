"use client"

import * as React from "react"

import { useAuth } from "@/components/providers/auth-provider"
import { useToast } from "@/components/ui/toast"
import { cartApi } from "@/lib/cart/api"
import type { Cart } from "@/lib/cart/types"

const EMPTY_CART: Cart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountTotal: 0,
  total: 0,
}

type CartContextValue = Cart & {
  status: "loading" | "ready" | "error"
  /** True while a change is being saved. */
  isUpdating: boolean
  reload: () => void
  /** Each change resolves to false, after showing the reason, if it failed. */
  addItem: (productId: string, quantity?: number) => Promise<boolean>
  updateQuantity: (productId: string, quantity: number) => Promise<boolean>
  removeItem: (productId: string) => Promise<boolean>
  clearCart: () => Promise<boolean>
}

const CartContext = React.createContext<CartContextValue | null>(null)

type LoadedCart = { userId: string; cart: Cart | null }

/** Loads the signed-in customer's cart. The server calculates every total. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isPending } = useAuth()
  const { showToast } = useToast()
  const userId = user?.role === "customer" ? user.id : null

  // Kept with its owner so one user's cart is never shown to the next.
  const [loaded, setLoaded] = React.useState<LoadedCart | null>(null)
  const [isUpdating, setIsUpdating] = React.useState(false)
  const [reloadToken, setReloadToken] = React.useState(0)

  React.useEffect(() => {
    if (!userId) return
    let active = true
    cartApi.get().then(
      (cart) => active && setLoaded({ userId, cart }),
      () => active && setLoaded({ userId, cart: null })
    )
    return () => {
      active = false
    }
  }, [userId, reloadToken])

  const change = React.useCallback(
    async (request: () => Promise<Cart>) => {
      if (!userId) return false
      setIsUpdating(true)
      try {
        const cart = await request()
        setLoaded({ userId, cart })
        return true
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Could not update your cart.",
          "error"
        )
        return false
      } finally {
        setIsUpdating(false)
      }
    },
    [userId, showToast]
  )

  const value = React.useMemo<CartContextValue>(() => {
    const current = loaded && loaded.userId === userId ? loaded : null
    const status =
      isPending || (userId && !current)
        ? "loading"
        : current && !current.cart
          ? "error"
          : "ready"
    return {
      ...(current?.cart ?? EMPTY_CART),
      status,
      isUpdating,
      reload: () => {
        setLoaded(null)
        setReloadToken((token) => token + 1)
      },
      addItem: (productId, quantity = 1) =>
        change(() => cartApi.add(productId, quantity)),
      updateQuantity: (productId, quantity) =>
        change(() => cartApi.setQuantity(productId, quantity)),
      removeItem: (productId) => change(() => cartApi.remove(productId)),
      clearCart: () => change(() => cartApi.clear()),
    }
  }, [loaded, userId, isPending, isUpdating, change])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = React.useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }

  return context
}
