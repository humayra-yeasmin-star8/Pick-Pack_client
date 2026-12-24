"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import * as React from "react"
import {
  ArrowLeftIcon,
  MinusIcon,
  PlusIcon,
  StarIcon,
  StoreIcon,
} from "lucide-react"

import { ErrorState } from "@/components/admin/data-states"
import { RequireAuth } from "@/components/auth/require-auth"
import { AddToCartButton } from "@/components/cart/add-to-cart-button"
import { ProductDetailsSkeleton } from "@/components/common/skeletons"
import { EmptyBlock } from "@/components/customer/page-shell"
import { ProductImage } from "@/components/products/product-image"
import { formatBdt } from "@/lib/cart/cart"
import { CatalogApiError, fetchProduct } from "@/lib/catalog/api"
import type { CatalogProduct } from "@/lib/catalog/types"

const STEP_BUTTON =
  "flex size-10 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-green-soft hover:text-brand-green disabled:pointer-events-none disabled:opacity-40"

function ProductInfo({ product }: { product: CatalogProduct }) {
  const [quantity, setQuantity] = React.useState(1)

  return (
    <div className="grid gap-8 rounded-3xl border border-brand-border/70 bg-white p-5 shadow-sm sm:p-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-brand-cream">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
        {product.discountPercent ? (
          <span className="absolute top-4 left-4 rounded-full bg-brand-orange px-3 py-1.5 text-xs font-bold text-white">
            {product.discountPercent}% off
          </span>
        ) : null}
      </div>

      <div className="flex flex-col">
        <p className="text-xs font-bold tracking-[0.12em] text-brand-green uppercase">
          {product.categoryName}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-ink">
          {product.name}
        </h1>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <StoreIcon className="size-4 text-brand-green" aria-hidden="true" />
          Sold by{" "}
          <span className="font-semibold text-brand-ink">
            {product.storeName}
          </span>
        </p>
        {product.rating > 0 ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <StarIcon
              className="size-4 fill-brand-yellow text-brand-yellow"
              aria-hidden="true"
            />
            <span className="font-semibold text-brand-ink">
              {product.rating.toFixed(1)}
            </span>
            {product.reviewCount > 0
              ? `(${product.reviewCount} reviews)`
              : null}
          </p>
        ) : null}

        <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
          <span className="text-3xl font-extrabold text-brand-ink">
            {formatBdt(product.price)}
          </span>
          {product.originalPrice ? (
            <s className="text-lg text-muted-foreground">
              {formatBdt(product.originalPrice)}
            </s>
          ) : null}
          {product.unit ? (
            <span className="text-sm text-muted-foreground">
              per {product.unit}
            </span>
          ) : null}
        </p>
        <p
          className={`mt-2 text-sm font-semibold ${product.inStock ? "text-brand-green" : "text-red-600"}`}
        >
          {product.inStock
            ? `In stock (${product.stockQuantity} available)`
            : "Out of stock"}
        </p>

        {product.description ? (
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            {product.description}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          {product.inStock ? (
            <div className="flex items-center rounded-full border border-brand-border">
              <button
                type="button"
                onClick={() => setQuantity((q) => q - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className={STEP_BUTTON}
              >
                <MinusIcon className="size-4" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="min-w-8 text-center font-semibold text-brand-ink"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                disabled={quantity >= product.stockQuantity}
                aria-label="Increase quantity"
                className={STEP_BUTTON}
              >
                <PlusIcon className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
          <AddToCartButton
            product={product}
            quantity={quantity}
            className="h-11 rounded-full px-6 text-sm font-semibold"
          />
        </div>
      </div>
    </div>
  )
}

type LoadResult = { id: string; product?: CatalogProduct; failed?: boolean }

function ProductDetails() {
  const { productId } = useParams<{ productId: string }>()
  const id = decodeURIComponent(productId)
  const [result, setResult] = React.useState<LoadResult | null>(null)
  const [reloadToken, setReloadToken] = React.useState(0)

  React.useEffect(() => {
    let active = true
    fetchProduct(id).then(
      (product) => active && setResult({ id, product }),
      (error: unknown) =>
        active &&
        setResult({
          id,
          failed: !(error instanceof CatalogApiError && error.status === 404),
        })
    )
    return () => {
      active = false
    }
  }, [id, reloadToken])

  const current = result?.id === id ? result : null

  return (
    <div className="flex-1 bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/shop"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-green hover:underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Back to shop
        </Link>
        {!current ? (
          <ProductDetailsSkeleton />
        ) : current.failed ? (
          <ErrorState
            message="Could not load this product."
            onRetry={() => {
              setResult(null)
              setReloadToken((token) => token + 1)
            }}
          />
        ) : current.product ? (
          <ProductInfo key={id} product={current.product} />
        ) : (
          <EmptyBlock
            message="This product is not available"
            description="It may have been removed, or its store may be closed."
            actionLabel="Browse the shop"
          />
        )}
      </div>
    </div>
  )
}

/** Guests are sent to log in and then returned to this product. */
export default function ProductDetailsPage() {
  return (
    <RequireAuth>
      <ProductDetails />
    </RequireAuth>
  )
}
