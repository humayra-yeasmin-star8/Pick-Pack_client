"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoxesIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  ClockIcon,
  LayoutDashboardIcon,
  PackageCheckIcon,
  PackageIcon,
  PackageXIcon,
  RefreshCwIcon,
  ShoppingCartIcon,
  StoreIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";

import { ErrorState } from "@/components/admin/data-states";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type {
  StoreManagerProduct,
  StoreManagerSummary,
} from "@/lib/store-manager/types";
import { formatCurrency, formatNumber } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

type MetricTone =
  | "plain"
  | "green"
  | "amber"
  | "rose"
  | "dark"
  | "cream"
  | "feature";

type MetricCardProps = {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone: MetricTone;
  href?: string;
  badge?: string;
  footer?: React.ReactNode;
};

const METRIC_TONES: Record<
  MetricTone,
  { card: string; icon: string; label: string; caption: string; value: string }
> = {
  plain: {
    card: "border-console-line bg-white hover:border-brand-green/30",
    icon: "bg-console-soft text-brand-green",
    label: "text-console-muted",
    caption: "text-console-muted",
    value: "text-brand-ink",
  },
  green: {
    card: "border-brand-green/20 bg-brand-green-soft/45 hover:border-brand-green/40",
    icon: "bg-white text-brand-green shadow-xs",
    label: "text-brand-green-dark",
    caption: "text-[#4f6a57]",
    value: "text-brand-green-dark",
  },
  amber: {
    card: "border-[#f2dda6] bg-brand-yellow-soft/45 hover:border-[#e5c46f]",
    icon: "bg-white text-[#b45309] shadow-xs",
    label: "text-[#92400e]",
    caption: "text-[#8a6a2f]",
    value: "text-[#92400e]",
  },
  rose: {
    card: "border-red-200/80 bg-red-50/60 hover:border-red-300",
    icon: "bg-white text-red-600 shadow-xs",
    label: "text-red-800",
    caption: "text-red-700/80",
    value: "text-red-800",
  },
  dark: {
    card: "border-brand-green-dark bg-brand-green-dark text-white hover:bg-[#145328]",
    icon: "bg-white/15 text-brand-green-soft",
    label: "text-brand-green-soft/90",
    caption: "text-brand-green-soft/75",
    value: "text-white",
  },
  cream: {
    card: "border-[#ecdfc6] bg-brand-cream hover:border-[#dfcaa5]",
    icon: "bg-white text-[#9a3412] shadow-xs",
    label: "text-[#7c4a1d]",
    caption: "text-[#8a6a2f]",
    value: "text-brand-ink",
  },
  feature: {
    card: "border-brand-green/35 bg-white shadow-[0_12px_28px_-20px_rgba(21,128,61,0.55)] hover:border-brand-green/55",
    icon: "bg-brand-green text-white",
    label: "text-brand-green-dark",
    caption: "text-console-muted",
    value: "text-brand-green-dark",
  },
};

function MetricCard({
  label,
  value,
  caption,
  icon: Icon,
  tone,
  href,
  badge,
  footer,
}: MetricCardProps) {
  const styles = METRIC_TONES[tone];
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
            styles.icon,
          )}
        >
          <Icon className="size-5" />
        </span>
        {badge ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
              tone === "dark"
                ? "bg-white/15 text-brand-green-soft"
                : "bg-console-soft text-console-muted",
            )}
          >
            {badge}
          </span>
        ) : href ? (
          <ArrowUpRightIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
              tone === "dark" ? "text-brand-green-soft/80" : "text-console-muted",
            )}
          />
        ) : null}
      </div>

      <div className="mt-4">
        <p className={cn("text-xs font-bold tracking-wide uppercase", styles.label)}>
          {label}
        </p>
        <p
          className={cn(
            "mt-1 text-3xl font-extrabold tracking-tight tabular-nums",
            styles.value,
          )}
        >
          {value}
        </p>
        <p className={cn("mt-1 text-xs leading-5", styles.caption)}>{caption}</p>
      </div>

      {footer ? <div className="mt-4">{footer}</div> : null}
    </>
  );

  const className = cn(
    "group relative flex min-h-44 flex-col overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-22px_rgba(20,38,28,0.45)]",
    styles.card,
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

function MetricSkeleton({ accent }: { accent?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-44 flex-col rounded-2xl border border-console-line bg-white p-5"
    >
      <div className="size-10 animate-pulse rounded-xl bg-console-soft" />
      <div className="mt-4 h-3 w-24 animate-pulse rounded-full bg-console-soft" />
      <div className="mt-3 h-8 w-16 animate-pulse rounded-lg bg-console-soft" />
      <div className="mt-3 h-3 w-32 animate-pulse rounded-full bg-console-soft" />
      {accent ? (
        <div className="mt-5 h-1.5 w-full animate-pulse rounded-full bg-console-soft" />
      ) : null}
    </div>
  );
}

function stockTone(quantity: number): {
  label: string;
  className: string;
} {
  if (quantity <= 0) {
    return {
      label: "Out of stock",
      className: "bg-red-50 text-red-700 border-red-200/80",
    };
  }
  if (quantity <= 5) {
    return {
      label: "Low stock",
      className: "bg-brand-yellow-soft/70 text-[#92400e] border-[#f2dda6]",
    };
  }
  return {
    label: "In stock",
    className: "bg-brand-green-soft/70 text-brand-green-dark border-brand-green/20",
  };
}

function StockHealthPanel({ totals }: { totals: StoreManagerSummary["totals"] }) {
  const { totalProducts, availableProducts, lowStockProducts, outOfStockProducts } =
    totals;
  const share = (value: number) =>
    totalProducts > 0 ? Math.round((value / totalProducts) * 100) : 0;

  const segments = [
    {
      label: "Available",
      count: availableProducts,
      color: "bg-brand-green",
      dot: "bg-brand-green",
    },
    {
      label: "Low stock",
      count: lowStockProducts,
      color: "bg-[#f59e0b]",
      dot: "bg-[#f59e0b]",
    },
    {
      label: "Out of stock",
      count: outOfStockProducts,
      color: "bg-red-500",
      dot: "bg-red-500",
    },
  ];

  return (
    <section className="rounded-2xl border border-console-line bg-white p-5 shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
            Stock health
          </h2>
          <p className="mt-0.5 text-xs text-console-muted">
            Distribution across your active catalog
          </p>
        </div>
        <BoxesIcon aria-hidden="true" className="size-4.5 text-brand-green" />
      </div>

      {totalProducts > 0 ? (
        <>
          <div
            aria-label="Stock health distribution"
            className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-console-soft"
          >
            {segments.map((segment) => (
              <div
                key={segment.label}
                className={cn("h-full transition-all duration-300", segment.color)}
                style={{ width: `${share(segment.count)}%` }}
              />
            ))}
          </div>

          <ul className="mt-5 space-y-3">
            {segments.map((segment) => (
              <li
                key={segment.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 font-semibold text-[#4c5d52]">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", segment.dot)}
                  />
                  {segment.label}
                </span>
                <span className="font-bold tabular-nums text-brand-ink">
                  {formatNumber(segment.count)}
                  <span className="ml-1.5 font-medium text-console-muted">
                    ({share(segment.count)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-5 rounded-xl bg-console-soft px-3 py-4 text-xs text-console-muted">
          No products in your catalog yet.
        </p>
      )}
    </section>
  );
}

function CatalogSnapshot({ products }: { products: StoreManagerProduct[] }) {
  return (
    <section className="rounded-2xl border border-console-line bg-white shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-console-line px-5 py-4">
        <div>
          <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
            Catalog snapshot
          </h2>
          <p className="mt-0.5 text-xs text-console-muted">
            Your most recently listed products
          </p>
        </div>
        <Link
          href="/store-manager/products"
          className="inline-flex items-center gap-1.5 rounded-full bg-console-soft px-3 py-1.5 text-xs font-bold text-brand-green-dark transition hover:bg-brand-green-soft"
        >
          Manage products
          <ArrowRightIcon aria-hidden="true" className="size-3.5" />
        </Link>
      </div>

      {products.length > 0 ? (
        <ul className="divide-y divide-console-line">
          {products.map((product) => {
            const tone = stockTone(product.stockQuantity);
            const price = product.discountedPrice ?? product.price;
            return (
              <li
                key={product.id}
                className="flex items-center gap-3 px-5 py-3 transition hover:bg-console-canvas/70"
              >
                <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-console-line bg-console-soft">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={40}
                      height={40}
                      unoptimized
                      className="size-full object-cover"
                    />
                  ) : (
                    <PackageIcon
                      aria-hidden="true"
                      className="size-4.5 text-console-muted"
                    />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-brand-ink">
                    {product.name}
                  </p>
                  <p className="truncate text-xs text-console-muted">
                    {product.categoryName ?? "Uncategorized"} ·{" "}
                    {formatNumber(product.stockQuantity)} {product.unit || "units"}
                  </p>
                </div>

                <span
                  className={cn(
                    "hidden rounded-full border px-2.5 py-0.5 text-[10px] font-bold sm:inline-flex",
                    tone.className,
                  )}
                >
                  {tone.label}
                </span>

                <span className="min-w-20 text-right text-sm font-extrabold tabular-nums text-brand-ink">
                  {formatCurrency(price)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-5 py-10 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-console-soft text-brand-green">
            <PackageIcon aria-hidden="true" className="size-5" />
          </span>
          <p className="mt-3 text-sm font-bold text-brand-ink">
            No products yet
          </p>
          <p className="mt-1 text-xs text-console-muted">
            Add your first product to start building your store catalog.
          </p>
          <Link
            href="/store-manager/products"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green-dark"
          >
            Add a product
            <ArrowRightIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}

function QuickActions({ store }: { store: StoreManagerSummary["store"] }) {
  const actions = [
    {
      label: "Manage products",
      description: "Edit listings, prices and availability",
      href: "/store-manager/products",
      icon: PackageIcon,
    },
    {
      label: "Review orders",
      description: "Track and update customer orders",
      href: "/store-manager/orders",
      icon: ShoppingCartIcon,
    },
    {
      label: "Account profile",
      description: "Keep your manager details current",
      href: "/store-manager/profile",
      icon: StoreIcon,
    },
  ];

  return (
    <section className="rounded-2xl border border-console-line bg-white p-5 shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)]">
      <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
        Quick actions
      </h2>
      <p className="mt-0.5 text-xs text-console-muted">
        Shortcuts to your daily tasks
      </p>

      <ul className="mt-4 space-y-2">
        {actions.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="group flex items-center gap-3 rounded-xl border border-console-line bg-console-canvas/60 px-3 py-2.5 transition hover:border-brand-green/30 hover:bg-brand-green-soft/40"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-green shadow-xs">
                <action.icon aria-hidden="true" className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-brand-ink">
                  {action.label}
                </span>
                <span className="block truncate text-[11px] text-console-muted">
                  {action.description}
                </span>
              </span>
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-console-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-green"
              />
            </Link>
          </li>
        ))}
      </ul>

      {store ? (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-console-line bg-console-soft/70 px-3 py-2.5 text-xs">
          <span className="min-w-0 truncate font-semibold text-[#4c5d52]">
            {store.name}
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
              store.status.toLowerCase() === "active"
                ? "bg-brand-green-soft text-brand-green-dark"
                : "bg-brand-yellow-soft text-[#92400e]",
            )}
          >
            {store.status}
          </span>
        </div>
      ) : null}
    </section>
  );
}

export default function DashboardPage() {
  const { getDashboardSummary, listProducts } = useStoreManager();
  const [summary, setSummary] = React.useState<StoreManagerSummary | null>(null);
  const [products, setProducts] = React.useState<StoreManagerProduct[]>([]);
  const [status, setStatus] = React.useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      getDashboardSummary(),
      listProducts({ page: 1, pageSize: 10 }),
    ])
      .then(([summaryResult, productsResult]) => {
        if (!active) return;
        setSummary(summaryResult.data);
        setProducts(productsResult.data);
        setErrorMessage(null);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Store manager dashboard error:", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your dashboard right now.",
        );
        setStatus("error");
      })
      .finally(() => {
        if (active) setIsRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, [getDashboardSummary, listProducts, reloadToken]);

  const refreshDashboard = () => {
    setIsRefreshing(true);
    setReloadToken((token) => token + 1);
  };

  const retryDashboard = () => {
    setStatus("loading");
    setReloadToken((token) => token + 1);
  };

  const totals = summary?.totals;
  const availableShare =
    totals && totals.totalProducts > 0
      ? Math.round((totals.availableProducts / totals.totalProducts) * 100)
      : 0;

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-console-line bg-white px-5 py-4 shadow-[0_6px_20px_-18px_rgba(20,38,28,0.35)] sm:px-6">
        <div className="flex items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green">
            <LayoutDashboardIcon aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold tracking-tight text-brand-ink sm:text-lg">
                {summary?.store?.name ?? "Your store at a glance"}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green-soft px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-green-dark uppercase">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-brand-green"
                />
                Live
              </span>
            </div>
            <p className="mt-0.5 text-xs text-console-muted">
              Real-time catalog, order and revenue metrics for your store.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshDashboard}
          disabled={isRefreshing || status === "loading"}
          className="inline-flex items-center gap-2 rounded-full border border-console-line bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-green/40 hover:bg-brand-green-soft/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCwIcon
            aria-hidden="true"
            className={cn("size-3.5 text-brand-green", isRefreshing && "animate-spin")}
          />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </section>

      {status === "error" ? (
        <ErrorState
          message={errorMessage ?? "Unable to load dashboard data."}
          onRetry={retryDashboard}
        />
      ) : status === "loading" || !totals ? (
        <div
          aria-busy="true"
          aria-label="Loading dashboard metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <MetricSkeleton key={index} accent={index === 1} />
          ))}
        </div>
      ) : (
        <>
          <section aria-label="Store metrics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Total Products"
                value={formatNumber(totals.totalProducts)}
                caption="Listings across your catalog"
                icon={PackageIcon}
                tone="plain"
                href="/store-manager/products"
              />

              <MetricCard
                label="Available Products"
                value={formatNumber(totals.availableProducts)}
                caption={`${availableShare}% of your catalog ready to sell`}
                icon={PackageCheckIcon}
                tone="green"
                footer={
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-brand-green transition-all duration-300"
                      style={{ width: `${availableShare}%` }}
                    />
                  </div>
                }
              />

              <MetricCard
                label="Low Stock Products"
                value={formatNumber(totals.lowStockProducts)}
                caption="5 units or fewer remaining"
                icon={CircleAlertIcon}
                tone="amber"
                badge="Restock soon"
              />

              <MetricCard
                label="Out of Stock"
                value={formatNumber(totals.outOfStockProducts)}
                caption="Unavailable to customers"
                icon={PackageXIcon}
                tone="rose"
                badge="Needs action"
              />

              <MetricCard
                label="Total Orders"
                value={formatNumber(totals.totalOrders)}
                caption="All orders placed for your store"
                icon={ShoppingCartIcon}
                tone="plain"
                href="/store-manager/orders"
                badge="All time"
              />

              <MetricCard
                label="Pending Orders"
                value={formatNumber(totals.pendingOrders)}
                caption="Waiting to be processed"
                icon={ClockIcon}
                tone="dark"
                href="/store-manager/orders"
              />

              <MetricCard
                label="Completed Orders"
                value={formatNumber(totals.completedOrders)}
                caption="Successfully fulfilled"
                icon={CheckCircle2Icon}
                tone="cream"
                badge="Fulfilled"
              />

              <MetricCard
                label="Total Sales"
                value={formatCurrency(totals.totalSales)}
                caption="Excludes cancelled orders"
                icon={WalletIcon}
                tone="feature"
              />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <CatalogSnapshot products={products} />
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <StockHealthPanel totals={totals} />
              <QuickActions store={summary?.store ?? null} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
