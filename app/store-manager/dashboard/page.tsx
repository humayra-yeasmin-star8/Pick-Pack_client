"use client";

import Link from "next/link";
import * as React from "react";
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  ClockIcon,
  LayoutDashboardIcon,
  PackageCheckIcon,
  PackageIcon,
  PackageXIcon,
  RefreshCwIcon,
  ShoppingCartIcon,
  WalletIcon,
} from "lucide-react";

import { ErrorState } from "@/components/admin/data-states";
import { InventoryOverview } from "@/components/store-manager/dashboard/inventory-overview";
import { MetricCard, MetricSkeleton, StockHealthPanel } from "@/components/store-manager/dashboard/metrics";
import { ProductShowcase } from "@/components/store-manager/dashboard/product-showcase";
import { QuickActions } from "@/components/store-manager/dashboard/quick-actions";
import { RecentOrders } from "@/components/store-manager/dashboard/recent-orders";
import { SalesOverview } from "@/components/store-manager/dashboard/sales-overview";
import { StoreManagerApiError } from "@/lib/store-manager/api";
import { useStoreManager } from "@/lib/store-manager/useStoreManager";
import type {
  StoreManagerOrder,
  StoreManagerProduct,
  StoreManagerSummary,
} from "@/lib/store-manager/types";
import { formatCurrency, formatNumber } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { getDashboardSummary, listProducts, listOrders } = useStoreManager();
  const [summary, setSummary] = React.useState<StoreManagerSummary | null>(null);
  const [products, setProducts] = React.useState<StoreManagerProduct[]>([]);
  const [orders, setOrders] = React.useState<StoreManagerOrder[]>([]);
  const [status, setStatus] = React.useState<"loading" | "ready" | "error" | "no-store">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let active = true;

    Promise.all([
      getDashboardSummary(),
      listProducts({ page: 1, pageSize: 100 }),
      listOrders({ page: 1, pageSize: 100 }),
    ])
      .then(async ([summaryResult, productsResult, firstOrdersResult]) => {
        let loadedOrders = firstOrdersResult.data;
        if (firstOrdersResult.pagination?.hasNextPage) {
          try {
            const secondOrdersResult = await listOrders({
              page: 2,
              pageSize: 100,
            });
            loadedOrders = [...loadedOrders, ...secondOrdersResult.data];
          } catch {
            // Keep the first page; the sales chart notes its order basis.
          }
        }
        if (!active) return;
        setSummary(summaryResult.data);
        setProducts(productsResult.data);
        setOrders(loadedOrders);
        setErrorMessage(null);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof StoreManagerApiError && error.code === "STORE_NOT_FOUND") {
          setStatus("no-store");
          return;
        }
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
  }, [getDashboardSummary, listProducts, listOrders, reloadToken]);

  const refreshDashboard = () => {
    setIsRefreshing(true);
    setReloadToken((token) => token + 1);
  };

  const retryDashboard = () => {
    setStatus("loading");
    setReloadToken((token) => token + 1);
  };

  const totals = summary?.totals ?? null;
  const availableShare =
    totals && totals.totalProducts > 0
      ? Math.round((totals.availableProducts / totals.totalProducts) * 100)
      : 0;
  const loading = status === "loading" || !totals;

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

      {status === "no-store" ? (
        <div className="rounded-2xl border border-dashed border-console-line bg-white px-6 py-12 text-center">
          <p className="text-base font-bold text-brand-ink">Set up your store</p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-console-muted">
            Create your store first. You can add products once an admin approves it.
          </p>
          <Link
            href="/store-manager/store"
            className="mt-5 inline-flex items-center rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white"
          >
            Create store
          </Link>
        </div>
      ) : status === "error" ? (
        <ErrorState
          message={errorMessage ?? "Unable to load dashboard data."}
          onRetry={retryDashboard}
        />
      ) : (
        <>
          {loading || !totals ? (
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
          )}

          <ProductShowcase products={products.slice(0, 6)} loading={loading} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="min-w-0 space-y-6 xl:col-span-2">
              <RecentOrders orders={orders.slice(0, 6)} loading={loading} />
              <SalesOverview orders={orders} loading={loading} />
              <InventoryOverview
                products={products}
                totals={totals}
                loading={loading}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <QuickActions store={summary?.store ?? null} />
              {totals ? <StockHealthPanel totals={totals} /> : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
