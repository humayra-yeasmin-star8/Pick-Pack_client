"use client"

import Image from "next/image"
import Link from "next/link"
import * as React from "react"
import {
  ArrowRightIcon,
  Clock3Icon,
  LayoutGridIcon,
  MapPinIcon,
  PackageIcon,
  SearchIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TruckIcon,
} from "lucide-react"

import { RequireAuth } from "@/components/auth/require-auth"
import { ProductCard } from "@/components/home/product-card"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { getHomepageData } from "@/lib/homepage/api"
import type { HomepageCollection, HomepageData, HomepageProduct } from "@/lib/homepage/types"
import { cn } from "@/lib/utils"

const CUSTOMER_ROLES = ["customer"] as const

const QUICK_LINKS = [
  { label: "Home", href: "/", icon: ShoppingBagIcon },
  { label: "Shop", href: "/shop", icon: SearchIcon },
  { label: "Categories", href: "/collections", icon: LayoutGridIcon },
  { label: "My Orders", href: "#recent-orders", icon: PackageIcon },
  { label: "My Profile", href: "/profile", icon: MapPinIcon },
] as const

function firstName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return "there"
  return trimmed.split(/\s+/)[0] ?? "there"
}

function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-2xl bg-brand-border/50", className)} />
}

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
  tone = "green",
}: {
  id: string
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
  tone?: "green" | "orange"
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p
          className={cn(
            "text-xs font-bold tracking-[0.18em] uppercase",
            tone === "orange" ? "text-brand-orange" : "text-brand-green"
          )}
        >
          {eyebrow}
        </p>
        <h2 id={id} className="mt-3 text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

function EmptyCard({ message, actionLabel, actionHref }: { message: string; actionLabel: string; actionHref: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-border bg-white/80 px-6 py-10 text-center">
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
      <Link
        href={actionHref}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-green-soft px-4 py-2 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-white"
      >
        {actionLabel}
        <ArrowRightIcon className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

function SearchBar() {
  const [value, setValue] = React.useState("")

  return (
    <form action="/shop" role="search" aria-label="Search products" className="w-full">
      <label htmlFor="dashboard-search" className="sr-only">
        Search for groceries
      </label>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="dashboard-search"
          type="search"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search for fruits, vegetables, snacks..."
          autoComplete="off"
          className="h-14 w-full rounded-2xl border border-brand-border bg-white py-3 pr-32 pl-12 text-sm text-brand-ink shadow-sm outline-none transition-all duration-200 placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50 sm:text-base"
        />
        <Button
          type="submit"
          className="absolute top-1/2 right-2 h-10 -translate-y-1/2 rounded-xl px-4 text-sm font-bold shadow-sm"
        >
          Search
        </Button>
      </div>
    </form>
  )
}

function PromoBanner({ banners }: { banners: HomepageData["heroBanners"] }) {
  const banner = banners[0]
  if (!banner) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-green-dark p-8 text-white sm:p-10">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,#ffffff_1px,transparent_0)] [background-size:20px_20px]" />
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-[0.14em] uppercase">
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            Fresh deals
          </p>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Fresh groceries, picked and packed for you
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/85 sm:text-base">
            Discover everyday essentials and fresh picks from trusted local stores.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-brand-green transition-transform duration-200 hover:-translate-y-0.5"
          >
            Shop now
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-brand-border/70 bg-brand-green-dark text-white shadow-lg shadow-brand-green/10">
      <div className="absolute inset-0">
        <Image
          src={banner.imageUrl}
          alt={banner.title}
          fill
          sizes="(max-width: 1280px) 100vw, 1200px"
          className="object-cover"
          priority={false}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-ink/80 via-brand-ink/55 to-brand-ink/10" />
      </div>
      <div className="relative max-w-2xl p-8 sm:p-10 lg:p-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-[0.14em] uppercase backdrop-blur">
          <SparklesIcon className="size-3.5 text-brand-yellow-neon" aria-hidden="true" />
          {banner.badge || "Special offer"}
        </p>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {banner.title}
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
          {banner.description}
        </p>
        <Link
          href={banner.ctaHref || "/shop"}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-yellow-neon px-5 py-3 text-sm font-bold text-brand-ink shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
        >
          {banner.ctaLabel || "Shop now"}
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function CategoryCard({ collection }: { collection: HomepageCollection }) {
  return (
    <Link
      href={collection.href}
      className="group relative flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl border border-brand-border/60 bg-brand-cream p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-48"
    >
      <Image
        src={collection.imageUrl}
        alt={collection.name}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/80 via-brand-ink/25 to-transparent" />
      <div className="relative">
        <p className="text-sm font-bold leading-tight text-white sm:text-base">{collection.name}</p>
        <p className="mt-1 text-[11px] font-medium text-white/80">{collection.itemCount} items</p>
      </div>
    </Link>
  )
}

function ProductGrid({ products, emptyMessage }: { products: HomepageProduct[]; emptyMessage: string }) {
  if (products.length === 0) {
    return <EmptyCard message={emptyMessage} actionLabel="Browse shop" actionHref="/shop" />
  }
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading dashboard">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Skeleton className="h-52 rounded-3xl" />
        <Skeleton className="h-52 rounded-3xl" />
      </div>
      <Skeleton className="h-56 rounded-3xl" />
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-80" />
        ))}
      </div>
    </div>
  )
}

function DashboardContent() {
  const { user } = useAuth()
  const [data, setData] = React.useState<HomepageData | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    getHomepageData()
      .then((result) => {
        if (mounted) setData(result)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const name = user?.name ? firstName(user.name) : "there"
  const collections = data?.collections ?? []
  const popular = data?.popularProducts ?? []
  const featured = data?.newArrivals ?? []
  const deals = data?.bestDeals ?? []
  const banners = data?.heroBanners ?? []

  const dealCount = deals.filter((p) => typeof p.discountPercent === "number" || (typeof p.originalPrice === "number" && p.originalPrice > p.price)).length

  return (
    <div className="bg-brand-cream/40">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Welcome + Search */}
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-stretch">
          <section className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
              Your grocery dashboard
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              Welcome back, {name}
              <span className="text-brand-green">.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              What would you like to pick up today? Search fresh groceries, explore categories, and
              restock your favorites.
            </p>
            <div className="mt-6">
              <SearchBar />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-cream/60 px-3.5 py-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green"
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-brand-border/70 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-brand-green uppercase">
                  Delivery
                </p>
                <h2 className="mt-3 text-xl font-extrabold tracking-tight text-brand-ink">
                  Delivery location
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Save your address in your profile to make checkout faster.
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green">
                <MapPinIcon className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-6 rounded-2xl bg-brand-cream/70 p-4">
              <p className="text-sm font-semibold text-brand-ink">No saved delivery location yet.</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Add your address from your profile when address details are supported. For now, you can still browse and place orders from the shop.
              </p>
              <Link
                href="/profile"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-green underline-offset-4 hover:underline"
              >
                Go to profile
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-brand-border/70 bg-white p-3">
                <div className="flex items-center gap-2 text-brand-green">
                  <TruckIcon className="size-4" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">Delivery</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-brand-ink">From local stores</p>
              </div>
              <div className="rounded-2xl border border-brand-border/70 bg-white p-3">
                <div className="flex items-center gap-2 text-brand-orange">
                  <Clock3Icon className="size-4" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">Freshness</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-brand-ink">Picked with care</p>
              </div>
            </div>
          </section>
        </div>

        {loading ? (
          <div className="mt-8">
            <DashboardSkeleton />
          </div>
        ) : (
          <>
            {/* Promotional Banner */}
            <section className="mt-8" aria-label="Promotions">
              <PromoBanner banners={banners} />
            </section>

            {/* Categories */}
            <section className="mt-12 sm:mt-14" aria-labelledby="shop-by-category">
              <SectionHeading
                id="shop-by-category"
                eyebrow="Browse by category"
                title="Shop by Category"
                description="Find what you need faster with fresh, everyday grocery categories."
                action={
                  <Link
                    href="/collections"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-green shadow-sm transition-all duration-200 hover:bg-brand-green hover:text-white"
                  >
                    View all
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
              {collections.length === 0 ? (
                <div className="mt-8">
                  <EmptyCard message="No categories are available right now." actionLabel="Go to shop" actionHref="/shop" />
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {collections.slice(0, 6).map((collection) => (
                    <CategoryCard key={collection.id} collection={collection} />
                  ))}
                </div>
              )}
            </section>

            {/* Featured Products */}
            <section className="mt-12 sm:mt-14" aria-labelledby="featured-products">
              <SectionHeading
                id="featured-products"
                eyebrow="Handpicked for you"
                title="Featured Products"
                description="New and noteworthy picks ready to be packed for your day."
                action={
                  <Link
                    href="/shop?collection=new-arrivals"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-green shadow-sm transition-all duration-200 hover:bg-brand-green hover:text-white"
                  >
                    View all
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
              <ProductGrid products={featured.slice(0, 4)} emptyMessage="No featured products are available right now." />
            </section>

            {/* Popular Products */}
            <section className="mt-12 rounded-3xl bg-white px-5 py-8 shadow-sm ring-1 ring-brand-border/50 sm:mt-14 sm:px-8 sm:py-10" aria-labelledby="popular-products">
              <SectionHeading
                id="popular-products"
                eyebrow="Customer favorites"
                title="Popular Products"
                description="Best-selling picks loved by shoppers across our stores."
                action={
                  <Link
                    href="/shop?collection=best-sellers"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-green-soft px-4 py-2 text-sm font-semibold text-brand-green transition-all duration-200 hover:bg-brand-green hover:text-white"
                  >
                    View all
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
              <ProductGrid products={popular.slice(0, 4)} emptyMessage="No popular products are available yet." />
            </section>

            {/* Special Offers */}
            <section className="mt-12 sm:mt-14" aria-labelledby="special-offers">
              <SectionHeading
                id="special-offers"
                eyebrow="Save more"
                title="Special Offers"
                description={dealCount > 0 ? `${dealCount} deal${dealCount === 1 ? "" : "s"} available right now. Stock up and save in BDT.` : "Discounted products and promotions will appear here when available."}
                tone="orange"
                action={
                  <Link
                    href="/shop?collection=special-offers"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-orange shadow-sm transition-all duration-200 hover:bg-brand-orange hover:text-white"
                  >
                    View all
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
              <ProductGrid products={deals.slice(0, 4)} emptyMessage="No special offers are available right now." />
            </section>

            {/* Recent Orders */}
            <section id="recent-orders" className="mt-12 scroll-mt-24 sm:mt-14" aria-labelledby="recent-orders-heading">
              <SectionHeading
                id="recent-orders-heading"
                eyebrow="Your activity"
                title="Recent Orders"
                description="Track your recent grocery orders and reorder your essentials."
                action={
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-green shadow-sm transition-all duration-200 hover:bg-brand-green hover:text-white"
                  >
                    Start shopping
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
              <div className="mt-8 rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green">
                      <PackageIcon className="size-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-brand-ink">
                        No recent orders to show
                      </h3>
                      <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                        You don&apos;t have any orders to display yet. When customer order history is available, your order ID, date, total, status, and tracking will appear here.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    Browse products
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <div className="mt-6 overflow-hidden rounded-xl border border-brand-border/70">
                  <div className="hidden grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-4 bg-brand-cream/70 px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground md:grid">
                    <span>Order ID</span>
                    <span>Date</span>
                    <span>Total</span>
                    <span>Status</span>
                    <span className="text-right">Action</span>
                  </div>
                  <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Your orders will be listed here.
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}

export default function CustomerDashboardPage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <DashboardContent />
    </RequireAuth>
  )
}

