"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowRightIcon, LayoutGridIcon } from "lucide-react";

import { ProductCard } from "@/components/home/product-card";
import { fetchCollections, fetchProducts } from "@/lib/catalog/api";
import type { CatalogCollection, CatalogProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

function SkeletonCollectionCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border/60 bg-white shadow-sm">
      <div className="aspect-[4/3] animate-pulse bg-brand-border/40" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded bg-brand-border/40" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-brand-border/40" />
      </div>
    </div>
  );
}

function CollectionsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedSlug = searchParams.get("category") ?? searchParams.get("collection") ?? "";

  const [collections, setCollections] = useState<CatalogCollection[]>([]);
  const [loadedProducts, setLoadedProducts] = useState<{
    slug: string;
    products: CatalogProduct[];
    total: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const collectionResult = await fetchCollections();
        if (!mounted) return;
        setCollections(collectionResult);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load collections.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedCollection = useMemo(() => {
    if (!selectedSlug) return null;
    const value = selectedSlug.toLowerCase();
    return collections.find((c) => c.slug.toLowerCase() === value || c.id.toLowerCase() === value) ?? null;
  }, [collections, selectedSlug]);

  const activeSlug = selectedCollection?.slug;
  useEffect(() => {
    if (!activeSlug) return;
    let active = true;
    fetchProducts({ category: activeSlug, pageSize: 8 }).then(
      ({ products, pagination }) =>
        active &&
        setLoadedProducts({
          slug: activeSlug,
          products,
          total: pagination?.totalItems ?? products.length,
        }),
      () => active && setLoadedProducts({ slug: activeSlug, products: [], total: 0 }),
    );
    return () => {
      active = false;
    };
  }, [activeSlug]);

  const productsReady = loadedProducts?.slug === activeSlug;
  const selectedProducts = productsReady ? (loadedProducts?.products ?? []) : [];

  function selectCollection(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedSlug === slug) {
      params.delete("category");
      params.delete("collection");
    } else {
      params.set("category", slug);
      params.delete("collection");
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">Browse collections</p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">Collections</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Explore real product collections from Pick&Pack. Pick a collection to see matching products.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 self-start rounded-full bg-brand-green-soft px-4 py-2 text-sm font-semibold text-brand-green transition-all duration-200 hover:bg-brand-green hover:text-white"
            >
              Browse all products
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <section className="mt-8" aria-labelledby="collections-grid-heading">
          <div className="flex items-center gap-2">
            <LayoutGridIcon className="size-5 text-brand-green" aria-hidden="true" />
            <h2 id="collections-grid-heading" className="text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl">
              Shop by collection
            </h2>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-red-700">Could not load collections.</p>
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
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCollectionCard key={i} />
              ))}
            </div>
          ) : collections.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
              <p className="text-base font-bold text-brand-ink">No collections available</p>
              <p className="mt-2 text-sm text-muted-foreground">Collections will appear here when they are available.</p>
              <Link
                href="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
              >
                Go to shop
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((collection) => {
                const active = selectedCollection?.id === collection.id;
                return (
                  <div
                    key={collection.id}
                    className={cn(
                      "group overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
                      active ? "border-brand-green ring-2 ring-brand-green/20" : "border-brand-border/60",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => selectCollection(collection.slug)}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-brand-cream text-left"
                      aria-pressed={active}
                      aria-label={`Select ${collection.name} collection`}
                    >
                      <Image
                        src={collection.imageUrl}
                        alt={collection.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/75 via-brand-ink/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-lg font-bold leading-tight text-white">{collection.name}</p>
                        <p className="mt-1 text-xs font-medium text-white/85">{collection.itemCount} items</p>
                      </div>
                    </button>
                    <div className="flex items-center justify-between gap-3 p-4">
                      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {collection.description || "Explore products in this collection."}
                      </p>
                      <Link
                        href={collection.href || `/shop?category=${encodeURIComponent(collection.slug)}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-green-soft px-3 py-2 text-xs font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-white"
                      >
                        Explore
                        <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {selectedCollection ? (
          <section className="mt-12 sm:mt-14" aria-labelledby="selected-collection-products">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-brand-green uppercase">Selected collection</p>
                <h2 id="selected-collection-products" className="mt-2 text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
                  {selectedCollection.name}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {!productsReady
                    ? "Loading products..."
                    : selectedProducts.length > 0
                      ? `Showing ${selectedProducts.length} of ${loadedProducts?.total ?? 0} products in this collection.`
                      : "No products are available in this collection yet."}
                </p>
              </div>
              <Link
                href={selectedCollection.href || `/shop?category=${encodeURIComponent(selectedCollection.slug)}`}
                className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-green shadow-sm transition-all duration-200 hover:bg-brand-green hover:text-white"
              >
                View in shop
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {selectedProducts.length > 0 ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {selectedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-brand-border bg-white px-6 py-10 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  You can still explore this collection in the shop.
                </p>
                <Link
                  href={selectedCollection.href || `/shop?category=${encodeURIComponent(selectedCollection.slug)}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Explore {selectedCollection.name}
                  <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-brand-cream/40">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
              <div className="h-4 w-28 animate-pulse rounded bg-brand-border/40" />
              <div className="mt-4 h-10 w-56 animate-pulse rounded bg-brand-border/40" />
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-brand-border/60 bg-white shadow-sm">
                  <div className="aspect-[4/3] animate-pulse bg-brand-border/40" />
                  <div className="space-y-2 p-4">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-brand-border/40" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-brand-border/40" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <CollectionsContent />
    </Suspense>
  );
}
