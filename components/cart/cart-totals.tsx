"use client"

import { useCart } from "@/components/providers/cart-provider"
import { formatBdt } from "@/lib/cart/cart"

export function CartTotals() {
  const { subtotal, discountTotal, total } = useCart()

  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="font-semibold text-brand-ink">{formatBdt(subtotal)}</dd>
      </div>
      {discountTotal > 0 ? (
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Discount</dt>
          <dd className="font-semibold text-brand-green">
            −{formatBdt(discountTotal)}
          </dd>
        </div>
      ) : null}
      <div className="flex justify-between gap-3 border-t border-brand-border/70 pt-2 text-base">
        <dt className="font-semibold text-brand-ink">Total</dt>
        <dd className="font-extrabold text-brand-ink">{formatBdt(total)}</dd>
      </div>
    </dl>
  )
}
