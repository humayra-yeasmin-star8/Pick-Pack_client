import Link from "next/link"

import { StatusBadge } from "@/components/admin/status-badge"
import { formatDate } from "@/lib/admin/format"
import type { CustomerOrder } from "@/lib/customer/types"
import { formatBdt } from "@/lib/utils"

/** One order in a list; the whole card opens the order. */
export function OrderCard({ order }: { order: CustomerOrder }) {
  return (
    <Link
      href={`/orders/${encodeURIComponent(order.id)}`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-sm transition-colors hover:border-brand-green/40 sm:p-5"
    >
      <div className="min-w-0">
        <p className="font-bold text-brand-ink">{order.orderNumber}</p>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {order.storeName ? `${order.storeName} · ` : null}
          {formatDate(order.placedAt)} · {order.itemCount}{" "}
          {order.itemCount === 1 ? "item" : "items"}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={order.status} />
        <p className="font-extrabold text-brand-ink">
          {formatBdt(order.pricing.finalTotal)}
        </p>
      </div>
    </Link>
  )
}
