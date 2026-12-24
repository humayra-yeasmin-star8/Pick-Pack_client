import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { PageIntro, PublicPage } from "@/components/common/page-intro"
import { EmptyBlock } from "@/components/customer/page-shell"
import { ProductImage } from "@/components/products/product-image"
import { fetchCollections } from "@/lib/catalog/api"
import type { CatalogCollection } from "@/lib/catalog/types"
import { COLLECTIONS } from "@/lib/navigation"

export const metadata: Metadata = {
  title: "Collections",
  description: "Shop groceries by category or by theme.",
}

function CollectionCard({ collection }: { collection: CatalogCollection }) {
  return (
    <Link
      href={collection.href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm transition-all duration-300 outline-none hover:-translate-y-1 hover:shadow-xl focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-cream">
        <ProductImage
          src={collection.imageUrl}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-bold text-brand-ink transition-colors group-hover:text-brand-green">
          {collection.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {collection.description}
        </p>
        <p className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm font-semibold text-brand-green">
          {collection.itemCount}{" "}
          {collection.itemCount === 1 ? "product" : "products"}
          <ArrowRightIcon
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </p>
      </div>
    </Link>
  )
}

export default async function CollectionsPage() {
  const collections = await fetchCollections()

  return (
    <PublicPage>
      <PageIntro
        eyebrow="Browse"
        title="Collections"
        description="Start from a category, or pick a theme to see matching products from every store."
      />

      <section className="mt-8" aria-labelledby="themes">
        <h2 id="themes" className="text-xl font-extrabold text-brand-ink">
          Shop by theme
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {COLLECTIONS.map((theme) => (
            <Link
              key={theme.slug}
              href={theme.href}
              className="inline-flex h-10 items-center rounded-full border border-brand-border bg-white px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green"
            >
              {theme.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="categories">
        <h2 id="categories" className="text-xl font-extrabold text-brand-ink">
          Shop by category
        </h2>
        <div className="mt-4">
          {collections.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </div>
          ) : (
            <EmptyBlock
              message="No categories yet"
              description="You can still browse every product in the shop."
              actionLabel="Go to shop"
            />
          )}
        </div>
      </section>
    </PublicPage>
  )
}
