"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";

import { Pagination } from "@/components/admin/pagination";
import { ProductCard } from "@/components/home/product-card";
import { ShopFilters, SORT_OPTIONS } from "@/components/products/shop-filters";
import { Button } from "@/components/ui/button";
import { fetchCollections, fetchProducts } from "@/lib/catalog/api";
import type {
  CatalogCollection,
  CatalogPagination,
  CatalogProduct,
  ProductFilters,
} from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

/** Themed links from the menus, expressed as filters. Others show everything. */
const COLLECTION_FILTERS: Record<string, ProductFilters & { sort?: string }> = {
  "special-offers": { onSale: true },
  "best-deals": { onSale: true },
  "freshly-picked": { category: "fruits-vegetables" },
  "fresh-picks": { category: "fruits-vegetables" },
  "budget-friendly": { sort: "price-asc" },
  "new-arrivals": { sort: "newest" },
};

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm">
      <div className="aspect-[4/4.2] animate-pulse bg-brand-border/40" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-brand-border/40" />
        <div className="h-4 w-full animate-pulse rounded bg-brand-border/40" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-brand-border/40" />
        <div className="h-9 w-full animate-pulse rounded-full bg-brand-border/40" />
      </div>
    </div>
  );
}

function ShopSearchForm({
  initialValue,
  onSubmit,
}: {
  initialValue: string;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value.trim());
      }}
      className="w-full max-w-xl"
      role="search"
      aria-label="Search products"
    >
      <label htmlFor="shop-search" className="sr-only">Search products</label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id="shop-search"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search for products, categories, or stores..."
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-brand-border bg-brand-cream/40 py-3 pr-28 pl-12 text-sm text-brand-ink shadow-sm outline-none transition-all duration-200 placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
        />
        <Button type="submit" className="absolute top-1/2 right-2 h-9 -translate-y-1/2 rounded-xl px-4 text-sm font-bold">
          Search
        </Button>
      </div>
    </form>
  );
}

function ShopContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const qParam = searchParams.get("q") ?? "";
  const categoryParam = searchParams.get("category") ?? "";
  const collectionParam = searchParams.get("collection") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const inStock = searchParams.get("inStock") === "true";
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1);

  const theme = COLLECTION_FILTERS[collectionParam.toLowerCase()];
  const sortOption =
    SORT_OPTIONS.find((o) => o.value === (searchParams.get("sort") ?? theme?.sort)) ?? SORT_OPTIONS[0];

  const [collections, setCollections] = useState<CatalogCollection[]>([]);
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    products: CatalogProduct[];
    pagination?: CatalogPagination;
    error?: string;
  } | null>(null);

  useEffect(() => {
    // The collection buttons are optional; the products still load without them.
    fetchCollections().then(setCollections, () => undefined);
  }, []);

  const filters: ProductFilters = {
    q: qParam,
    category: categoryParam || theme?.category,
    onSale: theme?.onSale,
    minPrice,
    maxPrice,
    inStock,
    sortBy: sortOption.sortBy,
    sortOrder: sortOption.sortOrder,
    page,
    pageSize: PAGE_SIZE,
  };
  // Doubles as the request and the check that a result is for these filters.
  const requestKey = JSON.stringify([filters, reloadToken]);

  useEffect(() => {
    let active = true;
    const [requested] = JSON.parse(requestKey) as [ProductFilters];
    fetchProducts(requested).then(
      (data) => active && setResult({ key: requestKey, ...data }),
      (err: unknown) =>
        active &&
        setResult({
          key: requestKey,
          products: [],
          error: err instanceof Error ? err.message : "Failed to load products.",
        }),
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const loading = result?.key !== requestKey;
  const products = result?.products ?? [];
  const pagination = result?.pagination;
  const error = loading ? undefined : result?.error;
  const totalItems = pagination?.totalItems ?? 0;

  const activeCollection = useMemo(() => {
    const value = (collectionParam || categoryParam).toLowerCase();
    return collections.find((c) => c.slug.toLowerCase() === value) ?? null;
  }, [collections, collectionParam, categoryParam]);

  /** Any filter change goes back to page 1 unless a page is given. */
  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function onSearchSubmit(value: string) {
    updateParams({ q: value });
  }

  function clearFilters() {
    router.push(pathname);
  }

  const hasActiveFilters = Boolean(
    qParam || categoryParam || collectionParam || minPrice || maxPrice || inStock,
  );

  const pageTitle = activeCollection?.name
    ? activeCollection.name
    : collectionParam
      ? collectionParam.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : categoryParam
        ? categoryParam.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
        : "Shop";

  return (
    <div className="bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">Pick&Pack shop</p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">{pageTitle}</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Browse fresh groceries from trusted local stores. Search, filter by collection, and find what you need.
              </p>
            </div>
            <ShopSearchForm key={qParam} initialValue={qParam} onSubmit={onSearchSubmit} />
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-brand-border/70 pt-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
              <SlidersHorizontalIcon className="size-4 text-brand-green" aria-hidden="true" />
              Filter by collection
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateParams({ category: "", collection: "" })}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
                  !categoryParam && !collectionParam
                    ? "border-brand-green bg-brand-green text-white"
                    : "border-brand-border bg-white text-brand-ink hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green",
                )}
              >
                All products
              </button>
              {collections.map((collection) => {
                const active = categoryParam === collection.slug || collectionParam === collection.slug;
                return (
                  <button
                    key={collection.id}
                    type="button"
                    onClick={() => updateParams({ category: collection.slug, collection: "" })}
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "border-brand-green bg-brand-green text-white"
                        : "border-brand-border bg-white text-brand-ink hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green",
                    )}
                  >
                    {collection.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 border-t border-brand-border/70 pt-5">
              <ShopFilters
                minPrice={minPrice}
                maxPrice={maxPrice}
                inStock={inStock}
                sort={sortOption.value}
                onChange={updateParams}
              />
            </div>

            {hasActiveFilters ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
                {qParam ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green">
                    Search: {qParam}
                  </span>
                ) : null}
                {categoryParam ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green">
                    Category: {categoryParam.replace(/-/g, " ")}
                  </span>
                ) : null}
                {collectionParam ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange-soft px-3 py-1 text-xs font-semibold text-brand-orange-ink">
                    Collection: {collectionParam.replace(/-/g, " ")}
                  </span>
                ) : null}
                {minPrice || maxPrice ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-semibold text-brand-ink">
                    Price: ৳{minPrice || 0} {maxPrice ? `to ৳${maxPrice}` : "and up"}
                  </span>
                ) : null}
                {inStock ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green">
                    In stock
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-border px-3 py-1 text-xs font-semibold text-brand-ink transition-colors hover:bg-brand-orange-soft hover:text-brand-orange-ink"
                >
                  <XIcon className="size-3.5" aria-hidden="true" />
                  Clear
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {loading ? "Loading products..." : `${totalItems} product${totalItems === 1 ? "" : "s"} found`}
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-red-700">Could not load products.</p>
              <p className="mt-2 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="mt-4 inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
              <p className="text-base font-bold text-brand-ink">No products found</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try a different search term or clear your filters to see more products."
                  : "Products will appear here when they are available."}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-brand-cream/40">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
              <div className="h-4 w-24 animate-pulse rounded bg-brand-border/40" />
              <div className="mt-4 h-10 w-48 animate-pulse rounded bg-brand-border/40" />
              <div className="mt-4 h-12 w-full max-w-xl animate-pulse rounded-2xl bg-brand-border/40" />
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm">
                  <div className="aspect-[4/4.2] animate-pulse bg-brand-border/40" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-20 animate-pulse rounded bg-brand-border/40" />
                    <div className="h-4 w-full animate-pulse rounded bg-brand-border/40" />
                    <div className="h-9 w-full animate-pulse rounded-full bg-brand-border/40" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
