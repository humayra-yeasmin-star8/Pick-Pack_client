import Link from "next/link"
import { ArrowRightIcon, MapPinIcon, StoreIcon } from "lucide-react"

import { ProductImage } from "@/components/products/product-image"
import type { PublicStore } from "@/lib/catalog/types"

/** One approved store; the whole card opens its products in the shop. */
export function StoreCard({ store }: { store: PublicStore }) {
  return (
    <Link
      href={`/shop?store=${encodeURIComponent(store.id)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm transition-all duration-300 outline-none hover:-translate-y-1 hover:shadow-xl focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative h-40 overflow-hidden bg-brand-cream">
        <ProductImage
          src={store.coverImageUrl}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="relative flex flex-1 flex-col px-5 pb-5">
        <span className="relative -mt-7 flex size-14 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-brand-green-soft text-brand-green shadow-md">
          {store.logoUrl ? (
            <ProductImage
              src={store.logoUrl}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <StoreIcon className="size-6" aria-hidden="true" />
          )}
        </span>
        <h3 className="mt-3 text-lg font-bold tracking-tight text-brand-ink transition-colors group-hover:text-brand-green">
          {store.name}
        </h3>
        {store.location ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPinIcon
              className="size-4 shrink-0 text-brand-orange"
              aria-hidden="true"
            />
            <span className="truncate">{store.location}</span>
          </p>
        ) : null}
        {store.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {store.description}
          </p>
        ) : null}
        <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm font-semibold text-brand-green">
          {store.productCount}{" "}
          {store.productCount === 1 ? "product" : "products"}
          <ArrowRightIcon
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </p>
      </div>
    </Link>
  )
}
