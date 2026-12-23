import Image from "next/image";
import Link from "next/link";
import { ClockIcon, MapPinIcon, StarIcon, StoreIcon } from "lucide-react";
import type { HomepageStore } from "@/lib/homepage/types";

type ShopByStoreProps = {
  stores: HomepageStore[];
};

export function ShopByStore({ stores }: ShopByStoreProps) {
  return (
    <section className="bg-brand-cream py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
              Trusted local vendors
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              Shop by Store
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Pick a store you love. Every order is packed by real people in your neighborhood.
            </p>
          </div>
          <Link
            href="/stores"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-brand-green underline-offset-4 transition-colors hover:underline"
          >
            <StoreIcon className="size-4" aria-hidden="true" />
            Browse all stores
          </Link>
        </div>

        {stores.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-brand-border bg-white/70 px-6 py-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Stores are coming soon. We are onboarding trusted local vendors.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {stores.map((store) => (
              <Link
                key={store.id}
                href={`/stores?store=${encodeURIComponent(store.slug)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <div className="relative h-40 overflow-hidden bg-brand-cream">
                  <Image
                    src={store.coverImageUrl}
                    alt={`${store.name} storefront`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/35 to-transparent" />
                  {store.isFeatured ? (
                    <span className="absolute top-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-brand-green uppercase shadow-sm">
                      Featured
                    </span>
                  ) : null}
                </div>

                <div className="relative flex flex-1 flex-col px-5 pt-0 pb-5">
                  <div className="-mt-7 mb-3 flex items-end justify-between gap-3">
                    <div className="relative size-14 overflow-hidden rounded-2xl border-4 border-white bg-brand-cream shadow-md">
                      <Image
                        src={store.logoUrl}
                        alt={`${store.name} logo`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="mb-1 flex items-center gap-1 rounded-full bg-brand-yellow-soft px-2.5 py-1 text-xs font-semibold text-brand-ink">
                      <StarIcon className="size-3.5 fill-brand-yellow text-brand-yellow" aria-hidden="true" />
                      <span>{store.rating.toFixed(1)}</span>
                      <span className="text-muted-foreground">({store.reviewCount})</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold tracking-tight text-brand-ink transition-colors group-hover:text-brand-green">
                    {store.name}
                  </h3>

                  <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPinIcon className="size-4 shrink-0 text-brand-orange" aria-hidden="true" />
                    <span className="truncate">{store.location}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-brand-border/60 pt-4 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-muted-foreground">
                      <ClockIcon className="size-3.5" aria-hidden="true" />
                      <span>{store.deliveryTime}</span>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {store.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-brand-green-soft px-2 py-0.5 font-semibold text-brand-green"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
