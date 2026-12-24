"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { Pagination } from "@/components/admin/pagination"
import { PublicPage } from "@/components/common/page-intro"
import { CardGridSkeleton, Skeleton } from "@/components/common/skeletons"
import { EmptyBlock } from "@/components/customer/page-shell"
import { ProductCard } from "@/components/home/product-card"
import {
  BEST_MATCH,
  ShopFilters,
  SORT_OPTIONS,
} from "@/components/products/shop-filters"
import { Button } from "@/components/ui/button"
import { fetchCollections, fetchProducts, fetchStores } from "@/lib/catalog/api"
import type {
  CatalogCollection,
  CatalogPagination,
  CatalogProduct,
  ProductFilters,
} from "@/lib/catalog/types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 12

/** Something to show when nothing fits: the same search everywhere, else popular products. */
async function fetchSuggestions(filters: ProductFilters) {
  if (filters.q) {
    const { products } = await fetchProducts({ q: filters.q, pageSize: 8 })
    if (products.length > 0) return products
  }
  const popular = await fetchProducts({
    sortBy: "rating",
    sortOrder: "desc",
    inStock: true,
    pageSize: 8,
  })
  return popular.products
}

async function loadProducts(filters: ProductFilters) {
  const data = await fetchProducts(filters)
  const nothingFound = data.pagination?.totalItems === 0
  return {
    ...data,
    // Suggestions are a bonus, so the page still works without them.
    suggestions: nothingFound
      ? await fetchSuggestions(filters).catch(() => [])
      : [],
  }
}

/** Themed links from the menus, expressed as filters. */
const COLLECTION_FILTERS: Record<string, ProductFilters & { sort?: string }> = {
  "top-rated": { sort: "rating" },
  "best-sellers": { sort: "rating" },
  "special-offers": { onSale: true },
  "best-deals": { onSale: true },
  "freshly-picked": { category: "fruits-vegetables" },
  "fresh-picks": { category: "fruits-vegetables" },
  "daily-essentials": { category: "dairy-eggs-bakery-grains-rice" },
  "budget-friendly": { sort: "price-asc" },
  "new-arrivals": { sort: "newest" },
}

function ShopSearchForm({
  initialValue,
  onSubmit,
}: {
  initialValue: string
  onSubmit: (value: string) => void
}) {
  const [value, setValue] = useState(initialValue)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(value.trim())
      }}
      className="w-full max-w-xl"
      role="search"
      aria-label="Search products"
    >
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="shop-search"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search for products, categories, or stores..."
          autoComplete="off"
          className="h-12 w-full rounded-full border border-brand-border bg-brand-cream/40 py-3 pr-28 pl-12 text-sm text-brand-ink shadow-sm transition-all duration-200 outline-none placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
        />
        <Button
          type="submit"
          className="absolute top-1/2 right-1.5 h-9 -translate-y-1/2 px-4"
        >
          Search
        </Button>
      </div>
    </form>
  )
}

function ShopContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const qParam = searchParams.get("q") ?? ""
  const categoryParam = searchParams.get("category") ?? ""
  const collectionParam = searchParams.get("collection") ?? ""
  const storeParam = searchParams.get("store") ?? ""
  const minPrice = searchParams.get("minPrice") ?? ""
  const maxPrice = searchParams.get("maxPrice") ?? ""
  const inStock = searchParams.get("inStock") === "true"
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1)

  const theme = COLLECTION_FILTERS[collectionParam.toLowerCase()]
  const sortOption =
    SORT_OPTIONS.find(
      (o) => o.value === (searchParams.get("sort") ?? theme?.sort)
    ) ?? (qParam ? BEST_MATCH : SORT_OPTIONS[0])

  const [collections, setCollections] = useState<CatalogCollection[]>([])
  const [storeName, setStoreName] = useState("")
  const [reloadToken, setReloadToken] = useState(0)
  const [result, setResult] = useState<{
    key: string
    products: CatalogProduct[]
    pagination?: CatalogPagination
    suggestions?: CatalogProduct[]
    exactMatch?: boolean
    error?: string
  } | null>(null)

  useEffect(() => {
    // The collection buttons are optional; the products still load without them.
    fetchCollections().then(setCollections, () => undefined)
  }, [])

  useEffect(() => {
    if (!storeParam) return
    let active = true
    fetchStores().then(
      (stores) =>
        active &&
        setStoreName(
          stores.find((store) => store.id === storeParam)?.name ?? ""
        ),
      () => undefined
    )
    return () => {
      active = false
    }
  }, [storeParam])

  const filters: ProductFilters = {
    q: qParam,
    category: categoryParam || theme?.category,
    storeId: storeParam,
    onSale: theme?.onSale,
    minPrice,
    maxPrice,
    inStock,
    sortBy: sortOption.sortBy,
    sortOrder: sortOption.sortOrder,
    page,
    pageSize: PAGE_SIZE,
  }
  // Doubles as the request and the check that a result is for these filters.
  const requestKey = JSON.stringify([filters, reloadToken])

  useEffect(() => {
    let active = true
    const [requested] = JSON.parse(requestKey) as [ProductFilters]
    loadProducts(requested).then(
      (data) => active && setResult({ key: requestKey, ...data }),
      (err: unknown) =>
        active &&
        setResult({
          key: requestKey,
          products: [],
          error:
            err instanceof Error ? err.message : "Failed to load products.",
        })
    )
    return () => {
      active = false
    }
  }, [requestKey])

  const loading = result?.key !== requestKey
  const products = result?.products ?? []
  const suggestions = result?.suggestions ?? []
  const pagination = result?.pagination
  const error = loading ? undefined : result?.error
  const totalItems = pagination?.totalItems ?? 0

  const activeCollection = useMemo(() => {
    const value = (collectionParam || categoryParam).toLowerCase()
    return collections.find((c) => c.slug.toLowerCase() === value) ?? null
  }, [collections, collectionParam, categoryParam])

  /** Any filter change goes back to page 1 unless a page is given. */
  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("page")
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  function onSearchSubmit(value: string) {
    // A new search looks everywhere, not just inside the filters chosen before.
    updateParams({
      q: value,
      category: "",
      collection: "",
      minPrice: "",
      maxPrice: "",
      inStock: "",
      sort: "",
    })
  }

  function clearFilters() {
    router.push(pathname)
  }

  const hasActiveFilters = Boolean(
    qParam ||
    categoryParam ||
    collectionParam ||
    storeParam ||
    minPrice ||
    maxPrice ||
    inStock
  )

  const pageTitle = activeCollection?.name
    ? activeCollection.name
    : collectionParam
      ? collectionParam
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : categoryParam
        ? categoryParam
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase())
        : (storeParam && storeName) || "Shop"

  return (
    <div className="bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
            Pick&Pack shop
          </p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
                {pageTitle}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Browse fresh groceries from trusted local stores. Search, filter
                by collection, and find what you need.
              </p>
            </div>
            <ShopSearchForm
              key={qParam}
              initialValue={qParam}
              onSubmit={onSearchSubmit}
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-brand-border/70 pt-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
              <SlidersHorizontalIcon
                className="size-4 text-brand-green"
                aria-hidden="true"
              />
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
                    : "border-brand-border bg-white text-brand-ink hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green"
                )}
              >
                All products
              </button>
              {collections.map((collection) => {
                const active =
                  categoryParam === collection.slug ||
                  collectionParam === collection.slug
                return (
                  <button
                    key={collection.id}
                    type="button"
                    onClick={() =>
                      updateParams({
                        category: collection.slug,
                        collection: "",
                      })
                    }
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "border-brand-green bg-brand-green text-white"
                        : "border-brand-border bg-white text-brand-ink hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green"
                    )}
                  >
                    {collection.name}
                  </button>
                )
              })}
            </div>

            <div className="mt-2 border-t border-brand-border/70 pt-5">
              <ShopFilters
                minPrice={minPrice}
                maxPrice={maxPrice}
                inStock={inStock}
                sort={sortOption.value}
                searching={Boolean(qParam)}
                onChange={updateParams}
              />
            </div>

            {hasActiveFilters ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Active filters:
                </span>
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
                {storeParam ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green">
                    Store: {storeName || "selected"}
                  </span>
                ) : null}
                {minPrice || maxPrice ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-semibold text-brand-ink">
                    Price: BDT {minPrice || 0}{" "}
                    {maxPrice ? `to BDT ${maxPrice}` : "and up"}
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
              {loading
                ? "Loading products..."
                : error
                  ? ""
                  : qParam && totalItems > 0 && result?.exactMatch === false
                    ? `No exact match for "${qParam}". Showing ${totalItems} similar product${totalItems === 1 ? "" : "s"}.`
                    : `${totalItems} product${totalItems === 1 ? "" : "s"} found`}
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-red-700">
                Could not load products.
              </p>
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
            <CardGridSkeleton
              label="Loading products"
              imageClassName="aspect-[4/4.2]"
            />
          ) : products.length === 0 ? (
            <div className="space-y-8">
              <EmptyBlock
                message={
                  qParam ? `No products match "${qParam}"` : "No products found"
                }
                description={
                  hasActiveFilters
                    ? "Check the spelling, or clear the filters to see everything."
                    : "Products will appear here when stores add them."
                }
                actionLabel={
                  hasActiveFilters ? "Clear filters" : "Go to home page"
                }
                actionHref={hasActiveFilters ? "/shop" : "/"}
              />
              {suggestions.length > 0 ? (
                <section aria-labelledby="suggestions">
                  <h2
                    id="suggestions"
                    className="mb-4 text-xl font-extrabold text-brand-ink"
                  >
                    You might like these
                  </h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {suggestions.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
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
                onPageChange={(nextPage) =>
                  updateParams({ page: String(nextPage) })
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <PublicPage>
          <Skeleton className="h-80 rounded-3xl" />
          <CardGridSkeleton
            label="Loading products"
            imageClassName="aspect-[4/4.2]"
            className="mt-8"
          />
        </PublicPage>
      }
    >
      <ShopContent />
    </Suspense>
  )
}
