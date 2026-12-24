"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  ChartNoAxesCombinedIcon,
  WalletIcon,
} from "lucide-react";

import { BarChart } from "@/components/admin/charts";
import { formatCompactNumber, formatCurrency, formatNumber } from "@/lib/admin/format";
import {
  buildSalesBuckets,
  type SalesRange,
} from "@/lib/store-manager/dashboard-data";
import type { StoreManagerOrder } from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";
import {
  DASHBOARD_CARD_CLASS,
  SectionEmptyState,
  SectionHeader,
  SKELETON_BLOCK_CLASS,
  TextActionLink,
} from "./shared";

const RANGE_OPTIONS: Array<{ value: SalesRange; label: string }> = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "all", label: "All recent" },
];

function compactBdt(value: number): string {
  return `BDT ${formatCompactNumber(value)}`;
}

export function SalesOverview({
  orders,
  loading,
}: {
  orders: StoreManagerOrder[];
  loading?: boolean;
}) {
  const [range, setRange] = React.useState<SalesRange>("30d");
  const { buckets, salesTotal, orderCount } = React.useMemo(
    () => buildSalesBuckets(orders, range),
    [orders, range],
  );
  const averageOrder = orderCount > 0 ? salesTotal / orderCount : 0;

  return (
    <section aria-labelledby="sales-overview-heading" className="space-y-4">
      <div id="sales-overview-heading">
        <SectionHeader
          title="Sales overview"
          subtitle="Revenue trend from your store orders"
          icon={ChartNoAxesCombinedIcon}
          action={
            <div
              role="group"
              aria-label="Sales date range"
              className="inline-flex items-center gap-1 rounded-full border border-console-line bg-console-canvas p-1"
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={range === option.value}
                  onClick={() => setRange(option.value)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-bold transition",
                    range === option.value
                      ? "bg-brand-green text-white shadow-xs"
                      : "text-console-muted hover:text-brand-green-dark",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
        />
      </div>

      {loading ? (
        <SalesSkeleton />
      ) : (
        <div className={cn(DASHBOARD_CARD_CLASS, "p-5")}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-console-line bg-console-canvas/60 px-4 py-3">
              <p className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                Sales in range
              </p>
              <p className="mt-1 text-lg font-extrabold tracking-tight tabular-nums text-brand-green-dark">
                {formatCurrency(salesTotal)}
              </p>
            </div>
            <div className="rounded-xl border border-console-line bg-console-canvas/60 px-4 py-3">
              <p className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                Orders counted
              </p>
              <p className="mt-1 text-lg font-extrabold tracking-tight tabular-nums text-brand-ink">
                {formatNumber(orderCount)}
              </p>
            </div>
            <div className="rounded-xl border border-console-line bg-console-canvas/60 px-4 py-3">
              <p className="text-[10px] font-bold tracking-wide text-console-muted uppercase">
                Average order
              </p>
              <p className="mt-1 text-lg font-extrabold tracking-tight tabular-nums text-brand-ink">
                {formatCurrency(averageOrder)}
              </p>
            </div>
          </div>

          {buckets.length > 0 && salesTotal > 0 ? (
            <div className="mt-6">
              <BarChart
                data={buckets.map((bucket) => ({
                  label: bucket.label,
                  value: Math.round(bucket.value * 100) / 100,
                  hint: `${bucket.hint}: ${formatCurrency(bucket.value)} · ${bucket.orders} ${bucket.orders === 1 ? "order" : "orders"}`,
                }))}
                formatValue={compactBdt}
                ariaLabel={`Sales trend for the selected ${RANGE_OPTIONS.find((option) => option.value === range)?.label} range`}
              />
            </div>
          ) : (
            <SectionEmptyState
              icon={ChartNoAxesCombinedIcon}
              title="No sales in this range"
              description="Orders with a total appear here once customers place them. Cancelled orders are excluded."
              className="py-8"
            />
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-console-line pt-3 text-[11px] text-console-muted">
            <span className="flex items-center gap-1.5">
              <WalletIcon aria-hidden="true" className="size-3.5 text-brand-green" />
              Based on {formatNumber(orders.length)} most recent store
              {orders.length === 1 ? " order" : " orders"} · cancelled excluded
            </span>
            <TextActionLink href="/store-manager/orders">
              View orders
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </TextActionLink>
          </div>
        </div>
      )}
    </section>
  );
}

function SalesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading sales overview"
      className={cn(DASHBOARD_CARD_CLASS, "p-5")}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="rounded-xl border border-console-line bg-console-canvas/60 p-4"
          >
            <div className={cn("h-3 w-20 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("mt-3 h-6 w-24 rounded-lg", SKELETON_BLOCK_CLASS)} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex h-48 items-end gap-3">
        {Array.from({ length: 7 }, (_, index) => (
          <div
            key={index}
            style={{ height: `${30 + ((index * 17) % 60)}%` }}
            className={cn("flex-1 rounded-t-lg", SKELETON_BLOCK_CLASS)}
          />
        ))}
      </div>
    </div>
  );
}
