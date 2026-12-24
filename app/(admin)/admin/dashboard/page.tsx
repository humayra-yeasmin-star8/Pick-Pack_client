"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  PackageIcon,
  ShoppingCartIcon,
  StoreIcon,
  TruckIcon,
  UserCogIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";

import { BarChart, StatusBreakdown } from "@/components/admin/charts";
import { DataTable, type DataTableColumn } from "@/components/admin/data-table";
import { ErrorState, LoadingState } from "@/components/admin/data-states";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { adminApi } from "@/lib/admin/api";
import {
  formatCurrency,
  formatDate,
  formatNumber,
} from "@/lib/admin/format";
import type { AdminOrder, DashboardSummary } from "@/lib/admin/types";

const recentOrderColumns: Array<DataTableColumn<AdminOrder>> = [
  {
    key: "order",
    header: "Order",
    cell: (order) => (
      <div className="min-w-0">
        <p className="truncate font-bold text-brand-ink">
          {order.orderNumber}
        </p>
        <p className="truncate text-xs text-[#7a877e]">
          {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
        </p>
      </div>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (order) => (
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-brand-ink">
          {order.customerName ?? "Unknown customer"}
        </p>
        <p className="truncate text-xs text-[#7a877e]">
          {order.customerEmail ?? order.customerId}
        </p>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (order) => <StatusBadge status={order.status} />,
  },
  {
    key: "payment",
    header: "Payment",
    cell: (order) => <StatusBadge status={order.paymentStatus} />,
  },
  {
    key: "total",
    header: "Total",
    className: "text-right",
    cell: (order) => (
      <span className="font-bold whitespace-nowrap text-brand-ink">
        {formatCurrency(order.finalTotal, order.currency)}
      </span>
    ),
  },
  {
    key: "placed",
    header: "Placed",
    cell: (order) => (
      <span className="text-xs whitespace-nowrap text-[#6b7a70]">
        {formatDate(order.placedAt ?? order.createdAt)}
      </span>
    ),
  },
];

export default function AdminDashboardPage() {
  const [summary, setSummary] = React.useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    adminApi
      .getDashboardSummary()
      .then((result) => {
        if (!cancelled) setSummary(result.data);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load the dashboard summary.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const retry = () => setReloadToken((token) => token + 1);

  if (isLoading && !summary) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <PageHeader
          eyebrow="Admin"
          title="Dashboard overview"
          description="Live marketplace health from MongoDB."
        />
        <LoadingState label="Loading dashboard metrics…" />
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <PageHeader eyebrow="Admin" title="Dashboard overview" />
        <ErrorState message={error} onRetry={retry} />
      </div>
    );
  }

  if (!summary) return null;

  const totals = summary.totals;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Dashboard overview"
        description="Live marketplace health, revenue and order activity from MongoDB."
        actions={
          <button
            type="button"
            onClick={retry}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:bg-[#f7f3e8] disabled:opacity-50"
          >
            <ArrowUpRightIcon className="size-3.5" />
            {isLoading ? "Refreshing…" : "Refresh"}
          </button>
        }
      />

      {error ? <ErrorState message={error} onRetry={retry} /> : null}

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatCurrency(totals.revenue)}
          hint={`${formatNumber(totals.paidTransactions)} successful payment${totals.paidTransactions === 1 ? "" : "s"}`}
          icon={WalletIcon}
          tone="green"
        />
        <StatCard
          label="Orders"
          value={formatNumber(totals.orders)}
          hint={`${formatNumber(totals.pendingOrders)} pending · ${formatNumber(totals.deliveredOrders)} delivered`}
          icon={ShoppingCartIcon}
          tone="lime"
        />
        <StatCard
          label="Customers"
          value={formatNumber(totals.customers)}
          hint="Registered customer accounts"
          icon={UsersIcon}
          tone="cream"
        />
        <StatCard
          label="Store managers"
          value={formatNumber(totals.managers)}
          hint="Accounts managing marketplace stores"
          icon={UserCogIcon}
          tone="orange"
        />
      </section>

      <section aria-label="Marketplace totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Stores"
          value={formatNumber(totals.stores)}
          hint="Store records in MongoDB"
          icon={StoreIcon}
          tone="green"
        />
        <StatCard
          label="Products"
          value={formatNumber(totals.products)}
          hint="Catalog products across stores"
          icon={PackageIcon}
          tone="lime"
        />
        <StatCard
          label="Pending orders"
          value={formatNumber(totals.pendingOrders)}
          hint="Awaiting confirmation or processing"
          icon={ClockIcon}
          tone="orange"
        />
        <StatCard
          label="Delivered orders"
          value={formatNumber(totals.deliveredOrders)}
          hint="Completed deliveries"
          icon={TruckIcon}
          tone="cream"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <article className="min-w-0 rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(20,38,28,0.04)]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
                Revenue trend
              </h2>
              <p className="mt-0.5 text-xs text-[#6b7a70]">
                Successful payments over the last 6 months
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green-soft px-2.5 py-1 text-[10px] font-bold tracking-wider text-brand-green uppercase">
              <CheckCircle2Icon className="size-3" />
              Paid only
            </span>
          </div>
          <BarChart
            ariaLabel="Monthly revenue from successful payments"
            className="mt-5"
            data={summary.revenueByMonth.map((month) => ({
              label: month.label,
              value: month.revenue,
              hint: `${month.label}: ${formatCurrency(month.revenue)} from ${month.orders} payment${month.orders === 1 ? "" : "s"}`,
            }))}
            formatValue={(value) => formatCurrency(value)}
          />
        </article>

        <article className="min-w-0 rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(20,38,28,0.04)]">
          <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
            Orders by status
          </h2>
          <p className="mt-0.5 text-xs text-[#6b7a70]">
            Current order pipeline distribution
          </p>
          <div className="mt-5">
            <StatusBreakdown
              ariaLabel="Order counts by status"
              data={summary.ordersByStatus}
            />
          </div>
        </article>
      </section>

      <section
        aria-label="Recent orders"
        className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(20,38,28,0.04)]"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold tracking-tight text-brand-ink">
              Recent orders
            </h2>
            <p className="mt-0.5 text-xs text-[#6b7a70]">
              The five most recently created orders
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-bold text-brand-ink transition hover:bg-[#f7f3e8]"
          >
            View all orders
            <ArrowUpRightIcon className="size-3.5" />
          </Link>
        </div>
        <DataTable
          caption="Recent orders"
          columns={recentOrderColumns}
          rows={summary.recentOrders}
          getRowKey={(order) => order.id}
          emptyTitle="No orders yet"
          emptyDescription="Orders will appear here as soon as customers place them."
          skeletonRows={3}
        />
      </section>
    </div>
  );
}
