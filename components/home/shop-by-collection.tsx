import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import type { HomepageCollection } from "@/lib/homepage/types";

type ShopByCollectionProps = {
  collections: HomepageCollection[];
};

export function ShopByCollection({ collections }: ShopByCollectionProps) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
              Browse by collection
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              Shop by Collection
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              From farm-fresh produce to pantry staples, find everything your kitchen needs.
            </p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-brand-green underline-offset-4 transition-colors hover:underline"
          >
            View all collections
            <ArrowUpRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {collections.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-brand-border bg-brand-cream/60 px-6 py-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Collections are being stocked. Please check back soon.
            </p>
          </div>
        ) : (
          <div
            className="-mx-4 mt-10 flex gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] snap-x snap-mandatory scroll-smooth sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
            aria-label="Product collections"
            tabIndex={0}
          >
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={collection.href}
                className="group relative flex min-h-48 w-[168px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl border border-brand-border/60 bg-brand-cream p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-56 sm:w-[200px] lg:w-[220px]"
              >
                <Image
                  src={collection.imageUrl}
                  alt={collection.name}
                  fill
                  sizes="(max-width: 640px) 168px, (max-width: 1024px) 200px, 220px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-brand-ink/25 to-brand-ink/5" />
                <div className="relative">
                  <p className="text-sm font-bold leading-tight text-white sm:text-base">
                    {collection.name}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-white/80">
                    {collection.itemCount} items
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
