import type { Metadata } from "next"
import { SearchIcon } from "lucide-react"

import { PageIntro, PublicPage } from "@/components/common/page-intro"
import { EmptyBlock } from "@/components/customer/page-shell"
import { StoreCard } from "@/components/stores/store-card"
import { Button } from "@/components/ui/button"
import { fetchStores } from "@/lib/catalog/api"

export const metadata: Metadata = {
  title: "Stores",
  description: "Browse the approved grocery stores on Pick&Pack.",
}

export default async function StoresPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const { q } = await searchParams
  const search = (Array.isArray(q) ? q[0] : q)?.trim() ?? ""
  const stores = await fetchStores(search)

  return (
    <PublicPage>
      <PageIntro
        eyebrow="Trusted local vendors"
        title="Stores"
        description="Every store here is checked and approved by Pick&Pack. Pick one to see what it sells."
      >
        <form
          action="/stores"
          role="search"
          aria-label="Search stores"
          className="relative w-full max-w-md"
        >
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            key={search}
            type="search"
            name="q"
            defaultValue={search}
            aria-label="Store name or area"
            placeholder="Store name or area"
            className="h-12 w-full rounded-full border border-brand-border bg-brand-cream/40 pr-28 pl-12 text-sm text-brand-ink outline-none focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
          />
          <Button
            type="submit"
            className="absolute top-1/2 right-1.5 h-9 -translate-y-1/2 px-4"
          >
            Search
          </Button>
        </form>
      </PageIntro>

      <div className="mt-8">
        {stores.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        ) : search ? (
          <EmptyBlock
            message={`No stores match "${search}"`}
            description="This box only finds stores. Looking for something to buy? Search the products instead."
            actionLabel="Search products"
            actionHref={`/shop?q=${encodeURIComponent(search)}`}
          />
        ) : (
          <EmptyBlock
            message="No stores are open yet"
            description="Approved stores will be listed here."
          />
        )}
      </div>
    </PublicPage>
  )
}
