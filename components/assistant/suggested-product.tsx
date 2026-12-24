import Link from "next/link"

import { AddToCartButton } from "@/components/cart/add-to-cart-button"
import { ProductImage } from "@/components/products/product-image"
import { formatBdt } from "@/lib/cart/cart"
import type { HomepageProduct } from "@/lib/homepage/types"

/** A small product card that fits inside the chat. */
export function SuggestedProduct({ product }: { product: HomepageProduct }) {
  return (
    <article className="flex h-full items-center gap-3 rounded-2xl border border-brand-border bg-white p-2.5">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-cream/60">
        <ProductImage
          src={product.imageUrl}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${encodeURIComponent(product.id)}`}
          className="line-clamp-2 text-sm font-bold text-brand-ink hover:text-brand-green"
        >
          {product.name}
        </Link>
        <p className="truncate text-xs text-muted-foreground">
          {[product.unit, product.storeName].filter(Boolean).join(" · ")}
        </p>
        <p className="text-sm font-extrabold text-brand-ink">
          {formatBdt(product.price)}
        </p>
      </div>
      <AddToCartButton
        product={product}
        label="Add"
        className="h-9 shrink-0 rounded-full px-3.5 text-xs font-bold"
      />
    </article>
  )
}
