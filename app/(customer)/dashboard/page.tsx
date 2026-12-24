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
import { StatusBadge } from "@/components/admin/status-badge"
import { useAuth } from "@/components/providers/auth-provider"
import { formatBdt, formatNumber } from "@/lib/utils"
import { getOrderStats, getRecentOrders } from "@/lib/customer/api"
import type { OrderStats, RecentOrder } from "@/lib/customer/types"
import { cn } from "@/lib/utils"
import { SearchBar } from "@/components/common/search-bar"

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

function StatsCard({ value, label, subtitle, tone }: { value: string | number; label: string; subtitle: string; tone: "green" | "orange" | "neutral" }) {
  const toneClass = tone === "green"
    ? "border-green-500 text-green-600 bg-green-50"
    : tone === "orange"
      ? "border-orange-500 text-orange-600 bg-orange-50"
      : "border-brand-border bg-white text-brand-ink"

  return (
    <div className={cn(
      "rounded-2xl border p-4 flex flex-col items-start gap-2 min-w-24",
      toneClass,
    )}>
      <p className="text-xs font-bold uppercase tracking-widest">{label}</p>
      <p className={cn("text-3xl font-extrabold", tone === "neutral" ? "text-brand-ink" : "")}>
        {typeof value === "number" ? formatNumber(Number(value)) : value}
      </p>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
    </div>
  )
}

function RecentOrderRow({ order }: { order: RecentOrder }) {
  const statusTone: "success" | "warning" | "danger" | "neutral" = order.status.includes("deliver") || order.status === "completed"
    ? "success"
    : order.status === "pending" || order.status === "pending_confirmation"
      ? "warning"
      : order.status === "cancelled" || order.status === "canceled"
        ? "danger"
        : "neutral"

  return (
    <div className="rounded-xl border p-4 flex items-start gap-4 hover:border-brand-border/50 transition-colors">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-cream/60">
        <PackageIcon className="size-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-brand-ink truncate">
          {order.orderNumber}
        </p>
        <p className="text-sm text-muted-foreground truncate">
          {new Date(order.date).toLocaleDateString("en-BD", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <StatusBadge status={order.status} className="size-3" />
        <span className="text-xs text-muted-foreground">
          {formatNumber(order.itemsCount)} items
        </span>
      </div>
    </div>
  )
}

function EmptyState(): JSX.Element {
  return (
    <div className="rounded-2xl border border-dashed border-brand-border bg-white/80 px-8 py-12 text-center">
      <PackageIcon className="size-6 mb-4 text-muted-foreground" />
      <h3 className="text-base font-bold text-brand-ink">No recent orders to show</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Your orders will appear here once you place an order.
      </p>
    </div>
  )
}

function DashboardContent() {
  const { user } = useAuth()
  const [data, setData] = React.useState<CustomerOverviewData | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true

    Promise.all([
      getOrderStats().then((stats) => {
        if (mounted) setData((d) => d ? { ...d, stats } : { stats, recentOrders: [] })
      }),
      getRecentOrders(5).then((orders) => {
        if (mounted) setData((d) => d ? { ...d, recentOrders: orders } : { stats: { totalOrders: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0 }, recentOrders: orders })
      }),
    ]).finally(() => {
      if (mounted) setLoading(false)
    })

    return () => {
      mounted = false
    }
  }, [])

  const name = user?.name ? firstName(user.name) : "there"
  const stats = data?.stats ?? { totalOrders: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0 }
  const recentOrders = data?.recentOrders ?? []

  const dealCount = 0 // Not used in this view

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
            <SearchBar />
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
                <p className="text-xs font-bold tracking-[0.18em] text-green-600 uppercase">
                  Delivery location
                </p>
                <h2 className="mt-3 text-xl font-extrabold tracking-tight text-brand-ink">
                  Save your address in your profile to make checkout faster.
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Add your address from your profile when address details are supported. For now, you can still browse and place orders from the shop.
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-green-500 text-white">
                <MapPinIcon className="size-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-6 rounded-2xl bg-cream/70 p-4">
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
                <div className="flex items-center gap-2 text-green-500">
                  <TruckIcon className="size-4" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">Delivery</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-brand-ink">From local stores</p>
              </div>
              <div className="rounded-2xl border border-brand-border/70 bg-white p-3">
                <div className="flex items-center gap-2 text-orange-500">
                  <Clock3Icon className="size-4" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">Freshness</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-brand-ink">Picked with care</p>
              </div>
            </div>
          </section>
        </div>

        {/* Customer Overview Statistics */}
        <section className="mt-12 sm:mt-14" aria-labelledby="customer-overview">
          <SectionHeading
            id="customer-overview"
            eyebrow="Your overview"
            title="Customer Overview"
            description="Your order statistics and recent activity"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {/* Total Orders */}
            <StatsCard
              value={stats.totalOrders}
              label="Total Orders"
              subtitle="Placed orders"
              tone="neutral"
            />
            {/* Pending Orders */}
            <StatsCard
              value={stats.pendingOrders}
              label="Pending Orders"
              subtitle="Awaiting confirmation"
              tone="warning"
            />
            {/* Completed Orders */}
            <StatsCard
              value={stats.completedOrders}
              label="Completed Orders"
              subtitle="Delivered successfully"
              tone="success"
            />
            {/* Cancelled Orders */}
            <StatsCard
              value={stats.cancelledOrders}
              label="Cancelled Orders"
              subtitle="Cancelled/refunded"
              tone="danger"
            />
          </div>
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
                    {recentOrders.length > 0 ? `${recentOrders.length} recent order${recentOrders.length !== 1 ? "s" : ""}` : "No recent orders to show"}
                  </h3>
                  <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                    Your order ID, date, total, status, and tracking will appear here.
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
              {recentOrders.length > 0 ? (
                <div className="px-4 py-8 text-left text-sm text-muted-foreground">
                  {recentOrders.map((order, index) => (
                    <div
                      key={order.orderId}
                      className="border-b border-brand-border/70 pb-6 last-child:pb-0"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-cream/60 text-brand-ink">
                          <PackageIcon className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-medium text-brand-ink truncate">
                            {order.orderNumber}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {new Date(order.date).toLocaleDateString("en-BD", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={order.status} className="size-3" />
                          <span className="text-xs text-muted-foreground">
                            {order.itemsCount} items
                          </span>
                        </div>
                        <p className="text-right font-medium text-brand-ink">
                          {formatBdt(order.total)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                EmptyState()
              )}
            </div>
          </div>
        </section>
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
