"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  ClipboardListIcon,
  EyeIcon,
  ShoppingBagIcon,
} from "lucide-react";

import { StatusBadge } from "@/components/admin/status-badge";
import { formatCurrency, formatDate, initials } from "@/lib/admin/format";
import {
  getOrderDate,
  orderStatusLabel,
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

export function RecentOrders({
  orders,
  loading,
}: {
  orders: StoreManagerOrder[];
  loading?: boolean;
}) {
  return (
    <section aria-labelledby="recent-orders-heading" className="space-y-4">
      <div id="recent-orders-heading">
        <SectionHeader
          title="Recent orders"
          subtitle="Latest activity from your customers"
          icon={ClipboardListIcon}
          action={
            <TextActionLink href="/store-manager/orders">
              View All Orders
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </TextActionLink>
          }
        />
      </div>

      {loading ? (
        <RecentOrdersSkeleton />
      ) : orders.length === 0 ? (
        <div className={DASHBOARD_CARD_CLASS}>
          <SectionEmptyState
            icon={ShoppingBagIcon}
            title="No orders yet"
            description="When customers place orders at your store, they will appear here with status and totals."
            action={
              <TextActionLink href="/store-manager/orders">
                Go to orders
                <ArrowRightIcon aria-hidden="true" className="size-3.5" />
              </TextActionLink>
            }
          />
        </div>
      ) : (
        <div className={cn(DASHBOARD_CARD_CLASS, "overflow-hidden")}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-console-line bg-console-canvas/70 text-[10px] font-bold tracking-wider text-console-muted uppercase">
                  <th scope="col" className="px-5 py-3">
                    Order ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Order date
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Total amount
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-console-line">
                {orders.map((order) => {
                  const date = getOrderDate(order);
                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-brand-green-soft/20"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/store-manager/orders?order=${encodeURIComponent(order.id)}`}
                          className="text-xs font-extrabold tracking-tight text-brand-green-dark transition hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-console-muted">
                          {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-console-soft text-[11px] font-bold text-brand-green-dark">
                            {initials(order.customerName ?? "")}
                          </span>
                          <span className="max-w-[160px] truncate text-xs font-semibold text-brand-ink">
                            {order.customerName ?? "Guest customer"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-[#4c5d52]">
                        {formatDate(date?.toISOString())}
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-extrabold tabular-nums whitespace-nowrap text-brand-ink">
                        {formatCurrency(order.finalTotal, order.currency || "BDT")}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={order.status}
                          label={orderStatusLabel(order.status, order.deliveryStatus)}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/store-manager/orders?order=${encodeURIComponent(order.id)}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-console-line bg-white px-3 py-1.5 text-[11px] font-bold text-brand-green-dark transition hover:border-brand-green/35 hover:bg-brand-green-soft/50"
                        >
                          <EyeIcon aria-hidden="true" className="size-3.5" />
                          View details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function RecentOrdersSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading recent orders"
      className={cn(DASHBOARD_CARD_CLASS, "overflow-hidden")}
    >
      <div className="flex items-center gap-4 border-b border-console-line bg-console-canvas/70 px-5 py-3">
        {[24, 24, 20, 20, 16, 16].map((width, index) => (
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
            <div className={cn("h-4 w-24 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-8 w-32 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-4 w-20 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("ml-auto h-4 w-16 rounded-full", SKELETON_BLOCK_CLASS)} />
            <div className={cn("h-6 w-20 rounded-full", SKELETON_BLOCK_CLASS)} />
          </div>
        ))}
      </div>
    </div>
  );
}
