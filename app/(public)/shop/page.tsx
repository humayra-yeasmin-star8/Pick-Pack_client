"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";

import { ProductCard } from "@/components/home/product-card";
import { Button } from "@/components/ui/button";
import { fetchCollections, fetchProducts } from "@/lib/catalog/api";
import type { CatalogCollection, CatalogProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const PRODUCT_IMAGE_FALLBACK =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function matchesCollectionRule(product: CatalogProduct, collectionSlug: string): boolean {
  const slug = collectionSlug.toLowerCase();
  const haystack = `${product.name} ${product.description} ${product.categoryName} ${product.tag ?? ""}`.toLowerCase();

  if (slug === "special-offers" || slug === "best-deals") {
    return (product.discountPercent ?? 0) > 0 || (product.originalPrice ?? 0) > product.price;
  }
  if (slug === "freshly-picked" || slug === "fresh-picks") {
    return ["fruit", "vegetable", "fresh", "green", "leaf", "veg"].some((k) => haystack.includes(k));
  }
  if (slug === "new-arrivals") {
    return true;
  }
  if (slug === "best-sellers" || slug === "popular") {
    return true;
  }

  return false;
}

function isMerchandisingCollection(slug: string): boolean {
  return [
    "best-sellers",
    "popular",
    "freshly-picked",
    "fresh-picks",
    "daily-essentials",
    "budget-friendly",
    "healthy-choices",
    "new-arrivals",
    "special-offers",
    "best-deals",
    "seasonal-favorites",
  ].includes(slug.toLowerCase());
}

function productMatchesQuery(product: CatalogProduct, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [product.name, product.description, product.categoryName, product.storeName, product.unit, product.tag ?? ""]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function productMatchesCategory(product: CatalogProduct, category: string, collections: CatalogCollection[]): boolean {
  const value = category.trim().toLowerCase();
  if (!value) return true;

  const matchedCollection = collections.find(
    (c) => c.slug.toLowerCase() === value || c.id.toLowerCase() === value || slugify(c.name) === value,
  );

  if (matchedCollection) {
    const byId = product.categoryId && product.categoryId === matchedCollection.id;
    const byName = slugify(product.categoryName) === matchedCollection.slug || slugify(product.categoryName) === slugify(matchedCollection.name);
    if (byId || byName) return true;
  }

  const productCategorySlug = slugify(product.categoryName);
  return productCategorySlug === value || product.categoryId?.toLowerCase() === value || productCategorySlug.includes(value);
}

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
  const productParam = searchParams.get("product") ?? "";

  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [collections, setCollections] = useState<CatalogCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [productResult, collectionResult] = await Promise.all([fetchProducts(), fetchCollections()]);
        if (!mounted) return;
        setProducts(productResult);
        setCollections(collectionResult);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load products.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const activeCollection = useMemo(() => {
    const value = (collectionParam || categoryParam).toLowerCase();
    if (!value) return null;
    return collections.find((c) => c.slug.toLowerCase() === value || c.id.toLowerCase() === value) ?? null;
  }, [collections, collectionParam, categoryParam]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (productParam) {
      result = result.filter((p) => p.id === productParam);
    }

    if (qParam.trim()) {
      result = result.filter((p) => productMatchesQuery(p, qParam));
    }

    if (categoryParam) {
      result = result.filter((p) => productMatchesCategory(p, categoryParam, collections));
    }

    if (collectionParam) {
      const slug = collectionParam.toLowerCase();
      const matched = collections.find((c) => c.slug.toLowerCase() === slug || c.id.toLowerCase() === slug);
      if (matched) {
        result = result.filter((p) => {
          const byId = p.categoryId && p.categoryId === matched.id;
          const byName = slugify(p.categoryName) === matched.slug || slugify(p.categoryName) === slugify(matched.name);
          return byId || byName;
        });
      } else if (isMerchandisingCollection(slug)) {
        const ruleMatched = result.filter((p) => matchesCollectionRule(p, slug));
        // For merchandising collections, keep real matching products; if none match the rule, show all real products.
        if (ruleMatched.length > 0) result = ruleMatched;
      } else {
        result = result.filter((p) => slugify(p.categoryName) === slug || p.categoryId?.toLowerCase() === slug);
      }
    }

    return result;
  }, [products, productParam, qParam, categoryParam, collectionParam, collections]);

  function updateParams(next: { q?: string; category?: string; collection?: string; product?: string }) {
    const params = new URLSearchParams(searchParams.toString());

    (Object.keys(next) as Array<keyof typeof next>).forEach((key) => {
      const value = next[key];
      if (value === undefined) return;
      if (value === "") params.delete(key);
      else params.set(key, value);
    });

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function onSearchSubmit(value: string) {
    updateParams({ q: value, product: "" });
  }

  function clearFilters() {
    router.push(pathname);
  }

  const hasActiveFilters = Boolean(qParam || categoryParam || collectionParam || productParam);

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
                onClick={() => updateParams({ category: "", collection: "", product: "" })}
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
                    onClick={() => updateParams({ category: collection.slug, collection: "", product: "" })}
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
                {productParam ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-semibold text-brand-ink">
                    Selected product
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
              {loading ? "Loading products..." : `${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"} found`}
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-red-700">Could not load products.</p>
              <p className="mt-2 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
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
          ) : filteredProducts.length === 0 ? (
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
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    imageUrl: product.imageUrl || PRODUCT_IMAGE_FALLBACK,
                  }}
                />
              ))}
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
