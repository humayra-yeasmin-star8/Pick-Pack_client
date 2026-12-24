"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  BoxesIcon,
  CircleCheckIcon,
  PackageIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { formatNumber } from "@/lib/admin/format";
import {
  getStockLevel,
  LOW_STOCK_THRESHOLD,
} from "@/lib/store-manager/dashboard-data";
import type {
  StoreManagerProduct,
  StoreManagerSummary,
} from "@/lib/store-manager/types";
import { cn } from "@/lib/utils";
import {
  DASHBOARD_CARD_CLASS,
  SectionEmptyState,
  SectionHeader,
  SKELETON_BLOCK_CLASS,
  StockQuantityText,
  StockStatusBadge,
  TextActionLink,
} from "./shared";

const STOCK_BAR_CLASSES = {
  out: "bg-red-500",
  low: "bg-[#f59e0b]",
  healthy: "bg-brand-green",
  inactive: "bg-[#9aa79e]",
} as const;

const STOCK_SORT_ORDER = { out: 0, low: 1, healthy: 2, inactive: 3 } as const;

export function InventoryOverview({
  products,
  totals,
  loading,
}: {
  products: StoreManagerProduct[];
  totals: StoreManagerSummary["totals"] | null;
  loading?: boolean;
}) {
  const attentionCount =
    (totals?.lowStockProducts ?? 0) + (totals?.outOfStockProducts ?? 0);
  const sorted = [...products].sort((a, b) => {
    const diff =
      STOCK_SORT_ORDER[getStockLevel(a)] - STOCK_SORT_ORDER[getStockLevel(b)];
    return diff !== 0 ? diff : a.stockQuantity - b.stockQuantity;
  });
  const rows = sorted.slice(0, 6);
  const totalProducts = totals?.totalProducts ?? products.length;

  return (
    <section aria-labelledby="inventory-overview-heading" className="space-y-4">
      <div id="inventory-overview-heading">
        <SectionHeader
          title="Inventory overview"
          subtitle="Stock availability and restock alerts"
          icon={BoxesIcon}
          action={
            <TextActionLink href="/store-manager/products?stock=low">
              Manage Inventory
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </TextActionLink>
          }
        />
      </div>

      {loading ? (
        <InventorySkeleton />
      ) : (
        <div className={cn(DASHBOARD_CARD_CLASS, "overflow-hidden")}>
          {attentionCount > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2dda6] bg-brand-yellow-soft/50 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <TriangleAlertIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[#b45309]"
                />
                <p className="text-xs font-bold text-[#92400e]">
                  {formatNumber(attentionCount)}{" "}
                  {attentionCount === 1 ? "product needs" : "products need"}{" "}
                  attention
                  <span className="ml-1 font-medium">
                    ({formatNumber(totals?.lowStockProducts ?? 0)} low ·{" "}
                    {formatNumber(totals?.outOfStockProducts ?? 0)} out of stock)
                  </span>
                </p>
              </div>
              <Link
                href="/store-manager/products?stock=low"
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#92400e] shadow-xs transition hover:bg-brand-yellow-soft"
              >
                Review items
                <ArrowRightIcon aria-hidden="true" className="size-3" />
              </Link>
            </div>
          ) : products.length > 0 ? (
            <div className="flex items-center gap-2.5 border-b border-brand-green/15 bg-brand-green-soft/40 px-5 py-3">
              <CircleCheckIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-brand-green"
              />
              <p className="text-xs font-bold text-brand-green-dark">
                All stocked products are above the {LOW_STOCK_THRESHOLD}-unit
                restock threshold.
              </p>
            </div>
          ) : null}

          {products.length === 0 ? (
            <SectionEmptyState
              icon={PackageIcon}
              title="No inventory to track"
              description="Add products to your store to monitor stock availability and low-stock warnings here."
              action={
                <Link
                  href="/store-manager/products?new=1"
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-green-dark"
                >
                  Add New Product
                  <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                </Link>
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-console-line bg-console-canvas/70 text-[10px] font-bold tracking-wider text-console-muted uppercase">
                      <th scope="col" className="px-5 py-3">
                        Product
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Stock availability
                      </th>
                      <th scope="col" className="w-36 px-4 py-3">
                        Level
                      </th>
                      <th scope="col" className="px-5 py-3 text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-console-line">
                    {rows.map((product) => {
                      const level = getStockLevel(product);
                      const barShare = Math.min(
                        100,
                        Math.max(
                          product.stockQuantity > 0 ? 6 : 0,
                          (product.stockQuantity / 20) * 100,
                        ),
                      );
                      return (
                        <tr
                          key={product.id}
                          className="transition-colors hover:bg-console-canvas/60"
                        >
                          <td className="px-5 py-3.5">
                            <Link
                              href={`/store-manager/products?edit=${encodeURIComponent(product.id)}`}
                              className="block max-w-[240px] truncate text-xs font-bold text-brand-ink transition hover:text-brand-green-dark hover:underline"
                              title={product.name}
                            >
                              {product.name}
                            </Link>
                            <p className="mt-0.5 truncate text-[11px] text-console-muted">
                              {product.categoryName ?? "Uncategorized"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <StockQuantityText product={product} />
                          </td>
                          <td className="px-4 py-3.5">
                            <div
                              role="img"
                              aria-label={`Stock level ${barShare.toFixed(0)} percent`}
                              className="h-1.5 w-full overflow-hidden rounded-full bg-console-soft"
                            >
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-300",
                                  STOCK_BAR_CLASSES[level],
                                )}
                                style={{ width: `${barShare}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <StockStatusBadge product={product} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {totalProducts > rows.length ? (
                <p className="border-t border-console-line bg-console-canvas/50 px-5 py-2.5 text-[11px] font-medium text-console-muted">
                  Showing {rows.length} of {formatNumber(totalProducts)} products
                  · priority given to items needing restock
                </p>
              ) : null}
            </>
          )}
        </div>
      )}
    </section>
  );
}

function InventorySkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading inventory"
      className={cn(DASHBOARD_CARD_CLASS, "overflow-hidden")}
    >
      <div className="flex items-center gap-4 border-b border-console-line bg-console-canvas/70 px-5 py-3">
        {[35, 25, 20, 20].map((width, index) => (
          <div
            key={index}
            style={{ width: `${width}%` }}
            className={cn("h-3 rounded-full", SKELETON_BLOCK_CLASS)}
          />
        ))}
      </div>
      <div className="divide-y divide-console-line">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <div className={cn("h-4 w-1/3 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-4 w-20 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-2 flex-1 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-6 w-20 rounded-full", SKELETON_BLOCK_CLASS)} />
          </div>
        ))}
      </div>
    </div>
  );
}
