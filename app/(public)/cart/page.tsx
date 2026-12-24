"use client"

import Link from "next/link"
import { StoreIcon } from "lucide-react"

import { RequireAuth } from "@/components/auth/require-auth"
import { CartLine } from "@/components/cart/cart-line"
import { CartTotals } from "@/components/cart/cart-totals"
import { useCart } from "@/components/providers/cart-provider"
import { groupCartItemsByStore } from "@/lib/cart/cart"

const CUSTOMER_ROLES = ["customer"] as const

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"

function CartContent() {
  const { items, itemCount, status, isUpdating, clearCart, reload } = useCart()
  const needsFix = items.some(
    (item) => !item.available || item.quantity > item.stockQuantity
  )

  if (status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading your cart"
        className="h-48 animate-pulse rounded-2xl bg-brand-border/40"
      />
    )
  }
  if (status === "error") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
        <p className="text-sm font-semibold text-red-700">
          Could not load your cart.
        </p>
        <button
          type="button"
          onClick={reload}
          className={`mt-4 ${PRIMARY_BUTTON}`}
        >
          Try again
        </button>
      </div>
    )
  }
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
        <p className="text-base font-bold text-brand-ink">Your cart is empty</p>
        <Link href="/shop" className={`mt-5 ${PRIMARY_BUTTON}`}>
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="space-y-4">
        {groupCartItemsByStore(items).map((group) => (
          <section
            key={group.storeId}
            className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm"
          >
            <h2 className="flex items-center gap-2 border-b border-brand-border/70 bg-brand-green-soft/60 px-3.5 py-2.5 text-sm font-bold text-brand-ink">
              <StoreIcon
                className="size-4 text-brand-green"
                aria-hidden="true"
              />
              {group.storeName || "Store"}
            </h2>
            <ul className="divide-y divide-brand-border/70">
              {group.items.map((item) => (
                <CartLine key={item.id} item={item} />
              ))}
            </ul>
          </section>
        ))}
        <button
          type="button"
          onClick={clearCart}
          disabled={isUpdating}
          className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-40"
        >
          Clear cart
        </button>
      </div>

      <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-brand-ink">
          Order summary ({itemCount} {itemCount === 1 ? "item" : "items"})
        </h2>
        <CartTotals />
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          The delivery charge is added at checkout.
        </p>
        {needsFix ? (
          <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">
            Fix the items marked in red to continue.
          </p>
        ) : (
          <Link href="/checkout" className={`mt-4 w-full ${PRIMARY_BUTTON}`}>
            Go to checkout
          </Link>
        )}
      </section>
    </div>
  )
}

export default function CartPage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <div className="flex-1 bg-brand-cream/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-brand-ink">
            Your cart
          </h1>
          <CartContent />
        </div>
      </div>
    </RequireAuth>
  )
}
