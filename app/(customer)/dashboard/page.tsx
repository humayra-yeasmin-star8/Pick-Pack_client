"use client"

import Link from "next/link"
import {
  ArrowRightIcon,
  LayoutGridIcon,
  MapPinIcon,
  PackageIcon,
  ShoppingBagIcon,
  UserRoundIcon,
} from "lucide-react"

import { BarChart, StatusBreakdown } from "@/components/admin/charts"
import { ErrorState } from "@/components/admin/data-states"
import { StatCard } from "@/components/admin/stat-card"
import { RequireAuth } from "@/components/auth/require-auth"
import { SearchBar } from "@/components/common/search-bar"
import {
  CARD,
  EmptyBlock,
  LoadingBlock,
} from "@/components/customer/page-shell"
import { OrderCard } from "@/components/orders/order-card"
import { useAuth } from "@/components/providers/auth-provider"
import { customerApi } from "@/lib/customer/api"
import type { DeliveryAddress, OrderStats } from "@/lib/customer/types"
import { useLoad } from "@/lib/customer/use-load"
import { formatBdt, formatNumber } from "@/lib/utils"

const CUSTOMER_ROLES = ["customer"] as const

const QUICK_LINKS = [
  { label: "Shop", href: "/shop", icon: ShoppingBagIcon },
  { label: "Categories", href: "/collections", icon: LayoutGridIcon },
  { label: "My orders", href: "/orders", icon: PackageIcon },
  { label: "My profile", href: "/profile", icon: UserRoundIcon },
] as const

function AddressCard({ address }: { address?: DeliveryAddress | null }) {
  return (
    <section className={CARD}>
      <h2 className="flex items-center gap-2 text-base font-extrabold text-brand-ink">
        <MapPinIcon className="size-4 text-brand-green" aria-hidden="true" />
        Delivery address
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {address ? (
          <>
            <span className="font-semibold text-brand-ink">
              {address.fullName}
            </span>
            <br />
            {address.addressLine}, {address.area}, {address.city}
          </>
        ) : (
          "Save your address to make checkout faster."
        )}
      </p>
      <Link
        href="/profile"
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green hover:underline"
      >
        {address ? "Change address" : "Add address"}
        <ArrowRightIcon className="size-4" aria-hidden="true" />
      </Link>
    </section>
  )
}

function Overview({ stats }: { stats: OrderStats }) {
  const breakdown = [
    { status: "pending", count: stats.pendingOrders },
    { status: "in_progress", count: stats.activeOrders },
    { status: "delivered", count: stats.completedOrders },
    { status: "cancelled", count: stats.cancelledOrders },
  ].filter((row) => row.count > 0)

  return (
    <>
      <section
        aria-label="Order totals"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Orders"
          value={formatNumber(stats.totalOrders)}
          icon={PackageIcon}
        />
        <StatCard
          label="In progress"
          value={formatNumber(stats.pendingOrders + stats.activeOrders)}
          icon={ShoppingBagIcon}
          tone="orange"
        />
        <StatCard
          label="Delivered"
          value={formatNumber(stats.completedOrders)}
          icon={PackageIcon}
          tone="lime"
        />
        <StatCard
          label="Total spent"
          value={`৳${formatNumber(stats.totalSpent)}`}
          icon={ShoppingBagIcon}
          tone="cream"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className={CARD}>
          <h2 className="text-base font-extrabold text-brand-ink">
            Spending by month
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            The last six months, without cancelled orders
          </p>
          <BarChart
            ariaLabel="Spending in each of the last six months"
            className="mt-5"
            data={stats.monthly.map((month) => ({
              label: month.label,
              value: month.spent,
              hint: `${month.label}: ${formatBdt(month.spent)}, ${month.orders} order${month.orders === 1 ? "" : "s"}`,
            }))}
            formatValue={formatBdt}
          />
        </section>
        <section className={CARD}>
          <h2 className="mb-5 text-base font-extrabold text-brand-ink">
            Orders by status
          </h2>
          <StatusBreakdown
            ariaLabel="Number of orders by status"
            data={breakdown}
          />
        </section>
      </div>
    </>
  )
}

function DashboardContent() {
  const { user } = useAuth()
  const stats = useLoad("stats", customerApi.getStats)
  const recent = useLoad("recent", () =>
    customerApi.listOrders({ pageSize: 5 })
  )
  const profile = useLoad("profile", customerApi.getProfile)
  const firstName = user?.name.trim().split(/\s+/)[0] || "there"

  return (
    <div className="flex-1 bg-brand-cream/40">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section className={CARD}>
            <h1 className="mb-5 text-3xl font-extrabold tracking-tight text-brand-ink">
              Welcome back, {firstName}
            </h1>
            <SearchBar />
            <div className="mt-5 flex flex-wrap gap-2">
              {QUICK_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-cream/60 px-3.5 py-2 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green"
                >
                  <item.icon className="size-3.5" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </div>
          </section>
          <AddressCard address={profile.data?.deliveryAddress} />
        </div>

        {stats.error ? (
          <ErrorState message={stats.error} onRetry={stats.reload} />
        ) : stats.data ? (
          <Overview stats={stats.data} />
        ) : (
          <LoadingBlock label="Loading your numbers" />
        )}

        <section aria-labelledby="recent-orders" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="recent-orders"
              className="text-xl font-extrabold text-brand-ink"
            >
              Recent orders
            </h2>
            <Link
              href="/orders"
              className="text-sm font-semibold text-brand-green hover:underline"
            >
              View all
            </Link>
          </div>
          {recent.error ? (
            <ErrorState message={recent.error} onRetry={recent.reload} />
          ) : !recent.data ? (
            <LoadingBlock label="Loading recent orders" />
          ) : recent.data.orders.length === 0 ? (
            <EmptyBlock message="You have no orders yet" />
          ) : (
            recent.data.orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))
          )}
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
