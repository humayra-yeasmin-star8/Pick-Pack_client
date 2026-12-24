"use client"

import Link from "next/link"
import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { useCart } from "@/components/providers/cart-provider"
import { ProductImage } from "@/components/products/product-image"
import { formatBdt } from "@/lib/cart/cart"
import type { CartItem } from "@/lib/cart/types"

const STEP_BUTTON =
  "flex size-8 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-green-soft hover:text-brand-green disabled:pointer-events-none disabled:opacity-40"

/** One cart row, shared by the cart page and the navbar drawer. */
export function CartLine({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem, isUpdating } = useCart()
  const overStock = item.available && item.quantity > item.stockQuantity

  return (
    <li className="flex gap-3 p-3.5">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-cream">
        <ProductImage
          src={item.imageUrl}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          {item.available ? (
            <Link
              href={`/products/${encodeURIComponent(item.productId)}`}
              className="line-clamp-2 text-sm font-semibold text-brand-ink hover:text-brand-green"
            >
              {item.name}
            </Link>
          ) : (
            <p className="line-clamp-2 text-sm font-semibold text-muted-foreground">
              {item.name}
            </p>
          )}
          <p className="shrink-0 text-sm font-bold text-brand-ink">
            {formatBdt(item.lineTotal)}
          </p>
        </div>

        {item.available ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatBdt(item.unitPrice)}
            {item.originalPrice > item.unitPrice ? (
              <s className="ml-1.5">{formatBdt(item.originalPrice)}</s>
            ) : null}
            {item.unit ? ` / ${item.unit}` : null}
          </p>
        ) : (
          <p className="mt-0.5 text-xs font-medium text-red-600">
            No longer available. Please remove it.
          </p>
        )}
        {overStock ? (
          <p className="mt-0.5 text-xs font-medium text-red-600">
            {item.stockQuantity > 0
              ? `Only ${item.stockQuantity} left in stock.`
              : "Out of stock. Please remove it."}
          </p>
        ) : null}

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-center rounded-full border border-brand-border bg-white">
            <button
              type="button"
              onClick={() =>
                updateQuantity(
                  item.productId,
                  // From above the stock limit, step straight down to it.
                  Math.min(item.quantity - 1, item.stockQuantity)
                )
              }
              disabled={
                isUpdating || item.quantity <= 1 || item.stockQuantity < 1
              }
              aria-label={`Decrease quantity of ${item.name}`}
              className={STEP_BUTTON}
            >
              <MinusIcon className="size-3.5" aria-hidden="true" />
            </button>
            <span
              aria-label={`Quantity ${item.quantity}`}
              className="min-w-7 text-center text-sm font-semibold text-brand-ink"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              disabled={isUpdating || item.quantity >= item.stockQuantity}
              aria-label={`Increase quantity of ${item.name}`}
              className={STEP_BUTTON}
            >
              <PlusIcon className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.productId)}
            disabled={isUpdating}
            aria-label={`Remove ${item.name}`}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40"
          >
            <Trash2Icon className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}
