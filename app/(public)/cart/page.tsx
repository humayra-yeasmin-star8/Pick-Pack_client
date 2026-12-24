"use client"

import Link from "next/link"
import { StoreIcon } from "lucide-react"

import { ErrorState } from "@/components/admin/data-states"
import { RequireAuth } from "@/components/auth/require-auth"
import { CartLine } from "@/components/cart/cart-line"
import { CartTotals } from "@/components/cart/cart-totals"
import {
  EmptyBlock,
  LoadingBlock,
  PRIMARY_BUTTON,
} from "@/components/customer/page-shell"
import { useCart } from "@/components/providers/cart-provider"
import { groupCartItemsByStore } from "@/lib/cart/cart"

const CUSTOMER_ROLES = ["customer"] as const

function CartContent() {
  const { items, itemCount, status, isUpdating, clearCart, reload } = useCart()
  const needsFix = items.some(
    (item) => !item.available || item.quantity > item.stockQuantity
  )

  if (status === "loading") {
    return <LoadingBlock label="Loading your cart" />
  }
  if (status === "error") {
    return <ErrorState message="Could not load your cart." onRetry={reload} />
  }
  if (items.length === 0) {
    return (
      <EmptyBlock
        message="Your cart is empty"
        description="Products you add will wait here until you check out."
      />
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
