"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  EyeIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";

import { formatCurrency } from "@/lib/admin/format";
import { getStockLevel } from "@/lib/store-manager/dashboard-data";
import type { StoreManagerProduct } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";
import {
  DASHBOARD_CARD_CLASS,
  SectionEmptyState,
  SectionHeader,
  SKELETON_BLOCK_CLASS,
  StockQuantityText,
  StockStatusBadge,
  TextActionLink,
} from "./shared";

export function ProductShowcase({
  products,
  loading,
}: {
  products: StoreManagerProduct[];
  loading?: boolean;
}) {
  return (
    <section aria-labelledby="product-showcase-heading" className="space-y-4">
      <div id="product-showcase-heading">
        <SectionHeader
          title="Product showcase"
          subtitle="Fresh picks from your store catalog"
          icon={SparklesIcon}
          action={
            <>
              <TextActionLink href="/store-manager/products">
                View All Products
                <ArrowRightIcon aria-hidden="true" className="size-3.5" />
              </TextActionLink>
              <Link
                href="/store-manager/products?new=1"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-green-dark"
              >
                <PlusIcon aria-hidden="true" className="size-3.5" />
                Add New Product
              </Link>
            </>
          }
        />
      </div>

      {loading ? (
        <ProductShowcaseSkeleton />
      ) : products.length === 0 ? (
        <div className={DASHBOARD_CARD_CLASS}>
          <SectionEmptyState
            icon={PackageIcon}
            title="No products to showcase"
            description="Products you add to your store will appear here with pricing and live stock availability."
            action={
              <Link
                href="/store-manager/products?new=1"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green-dark"
              >
                <PlusIcon aria-hidden="true" className="size-3.5" />
                Add New Product
              </Link>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const level = getStockLevel(product);
            const price = product.discountedPrice ?? product.price;
            return (
              <article
                key={product.id}
                className={cn(
                  DASHBOARD_CARD_CLASS,
                  "group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-green/35 hover:shadow-[0_14px_28px_-20px_rgba(20,38,28,0.45)]",
                )}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-console-soft">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-console-muted">
                      <PackageIcon aria-hidden="true" className="size-10 opacity-60" />
                    </div>
                  )}

                  <div className="absolute top-3 left-3">
                    <StockStatusBadge
                      product={product}
                      className="bg-white/95 shadow-xs backdrop-blur-xs"
                    />
                  </div>
                  {product.discountedPrice !== null &&
                  product.discountedPrice < product.price ? (
                    <span className="absolute top-3 right-3 rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      Sale
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="min-w-0">
                    <h3
                      title={product.name}
                      className="line-clamp-2 text-sm font-extrabold tracking-tight text-brand-ink"
                    >
                      {product.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-console-muted">
                      {product.categoryName ?? "Uncategorized"}
                      {product.unit ? ` · per ${product.unit}` : ""}
                    </p>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold tracking-tight tabular-nums text-brand-green-dark">
                      {formatCurrency(price)}
                    </span>
                    {product.discountedPrice !== null &&
                    product.discountedPrice < product.price ? (
                      <span className="text-xs font-semibold text-console-muted line-through">
                        {formatCurrency(product.price)}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2 flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        level === "healthy" && "bg-brand-green",
                        level === "low" && "bg-amber-500",
                        level === "out" && "bg-red-500",
                        level === "inactive" && "bg-[#9aa79e]",
                      )}
                    />
                    <StockQuantityText product={product} />
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-console-line pt-3">
                    <Link
                      href={`/store-manager/products?edit=${encodeURIComponent(product.id)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-console-line bg-white px-3 py-2 text-xs font-bold text-[#4c5d52] transition hover:border-brand-green/35 hover:bg-brand-green-soft/40 hover:text-brand-green-dark"
                    >
                      <PencilIcon aria-hidden="true" className="size-3.5" />
                      Edit
                    </Link>
                    <Link
                      href={`/store-manager/products?view=${encodeURIComponent(product.id)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-console-soft px-3 py-2 text-xs font-bold text-brand-green-dark transition hover:bg-brand-green-soft"
                    >
                      <EyeIcon aria-hidden="true" className="size-3.5" />
                      View
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ProductShowcaseSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className={cn(DASHBOARD_CARD_CLASS, "overflow-hidden")}>
          <div className={cn("aspect-[4/3] w-full rounded-none", SKELETON_BLOCK_CLASS)} />
          <div className="space-y-3 p-4">
            <div className={cn("h-4 w-3/4 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-3 w-1/2 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-6 w-24 rounded-lg", SKELETON_BLOCK_CLASS)} />
            <div className="flex gap-2 border-t border-console-line pt-3">
              <div className={cn("h-8 flex-1 rounded-xl", SKELETON_BLOCK_CLASS)} />
              <div className={cn("h-8 flex-1 rounded-xl", SKELETON_BLOCK_CLASS)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
