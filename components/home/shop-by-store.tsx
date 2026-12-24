import Link from "next/link";
import { StoreIcon } from "lucide-react";
import { StoreCard } from "@/components/stores/store-card";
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
              No stores are open right now. Please check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
