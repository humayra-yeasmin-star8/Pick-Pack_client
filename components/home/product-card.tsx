"use client";

import Link from "next/link";
import { StarIcon } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ProductImage } from "@/components/products/product-image";
import { formatBdt } from "@/lib/cart/cart";
import type { HomepageProduct } from "@/lib/homepage/types";

type ProductCardProps = {
  product: HomepageProduct;
};

export function ProductCard({ product }: ProductCardProps) {
  const reduceMotion = useReducedMotion();
  const detailsHref = `/products/${encodeURIComponent(product.id)}`;
  const hasDiscount =
    typeof product.originalPrice === "number" && product.originalPrice > product.price;

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
    >
      <Link
        href={detailsHref}
        className="relative block aspect-[4/4.2] overflow-hidden bg-brand-cream/60"
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {product.discountPercent ? (
            <span className="rounded-full bg-brand-orange px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {product.discountPercent}% off
            </span>
          ) : null}
          {product.tag && !product.discountPercent ? (
            <span className="rounded-full bg-brand-green px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {product.tag}
            </span>
          ) : null}
          {product.tag && product.discountPercent ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-ink shadow-sm">
              {product.tag}
            </span>
          ) : null}
        </div>
        {!product.inStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-ink/35">
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-ink">
              Out of stock
            </span>
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-semibold tracking-[0.08em] text-brand-green uppercase">
            {product.categoryName}
          </p>
          {product.rating > 0 ? (
            <div className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              <StarIcon className="size-3.5 fill-brand-yellow text-brand-yellow" aria-hidden="true" />
              <span className="font-semibold text-brand-ink/80">{product.rating.toFixed(1)}</span>
              <span className="sr-only">Rating</span>
            </div>
          ) : null}
        </div>

        <Link
          href={detailsHref}
          className="mt-2 line-clamp-2 text-base font-bold tracking-tight text-brand-ink transition-colors hover:text-brand-green"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-muted-foreground">
          {product.storeName} · {product.unit}
        </p>

        <div className="mt-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-lg font-extrabold text-brand-ink">
                {formatBdt(product.price)}
              </span>
              {hasDiscount ? (
                <span className="text-sm text-muted-foreground line-through">
                  {formatBdt(product.originalPrice ?? 0)}
                </span>
              ) : null}
            </div>
            {product.reviewCount > 0 ? (
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {product.reviewCount} reviews
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Link
            href={detailsHref}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-full border border-brand-border px-3 text-xs font-bold whitespace-nowrap text-brand-ink transition-colors hover:border-brand-green/40 hover:bg-brand-green-soft hover:text-brand-green"
          >
            View Details
          </Link>
          <AddToCartButton
            product={product}
            className="h-9 flex-1 rounded-full px-3 text-xs font-bold"
          />
        </div>
      </div>
    </motion.article>
  );
}
