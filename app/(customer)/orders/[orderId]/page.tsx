"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import * as React from "react"
import { ArrowLeftIcon, CheckIcon } from "lucide-react"

import { ConfirmActionButton } from "@/components/admin/confirm-action-button"
import { ErrorState } from "@/components/admin/data-states"
import { StatusBadge } from "@/components/admin/status-badge"
import { RequireAuth } from "@/components/auth/require-auth"
import { CARD, LoadingBlock, PageShell } from "@/components/customer/page-shell"
import { PriceSummary } from "@/components/orders/price-summary"
import { ProductImage } from "@/components/products/product-image"
import { useToast } from "@/components/ui/toast"
import { formatDateTime, humanize, ORDER_STATUSES } from "@/lib/admin/format"
import { customerApi } from "@/lib/customer/api"
import type { CustomerOrder } from "@/lib/customer/types"
import { useLoad } from "@/lib/customer/use-load"
import { cn, formatBdt } from "@/lib/utils"

const CUSTOMER_ROLES = ["customer"] as const
const STEPS = ORDER_STATUSES.filter((status) => status !== "cancelled")

function Progress({ order }: { order: CustomerOrder }) {
  const current = STEPS.findIndex((step) => step === order.status)
  // The last entry wins when a status was recorded more than once.
  const times = new Map(
    order.statusHistory.map((event) => [event.status, event.at])
  )
  const cancelled = order.status === "cancelled"
  const steps = cancelled ? (["pending", "cancelled"] as const) : STEPS

  return (
    <ol className="space-y-4">
      {steps.map((step, index) => {
        const done = cancelled || index <= current
        const at = times.get(step) ?? (index === 0 ? order.placedAt : null)
        return (
          <li key={step} className="flex items-start gap-3">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border",
                step === "cancelled"
                  ? "border-red-500 bg-red-500 text-white"
                  : done
                    ? "border-brand-green bg-brand-green text-white"
                    : "border-brand-border bg-white"
              )}
            >
              {done ? (
                <CheckIcon className="size-3.5" aria-hidden="true" />
              ) : null}
            </span>
            <div>
              <p
                className={cn(
                  "text-sm font-semibold",
                  done ? "text-brand-ink" : "text-muted-foreground"
                )}
              >
                {index === 0 ? "Order placed" : humanize(step)}
              </p>
              {done && at ? (
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(at)}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function OrderContent({ orderId }: { orderId: string }) {
  const { showToast } = useToast()
  const {
    data: order,
    error,
    reload,
    setData,
  } = useLoad(orderId, () => customerApi.getOrder(orderId))

  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!order) return <LoadingBlock label="Loading your order" />

  async function cancel() {
    try {
      setData(await customerApi.cancelOrder(orderId))
      showToast("Your order was cancelled.", "success")
    } catch (cause) {
      showToast(
        cause instanceof Error ? cause.message : "Could not cancel the order.",
        "error"
      )
      reload()
    }
  }

  const address = order.deliveryAddress
  const addressLine = [
    address?.addressLine,
    address?.area,
    [address?.city, address?.postalCode].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="space-y-6">
      <section
        className={`${CARD} flex flex-wrap items-center justify-between gap-4`}
      >
        <div>
          <h2 className="text-lg font-extrabold text-brand-ink">
            {order.orderNumber}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.storeName ? `${order.storeName} · ` : null}
            {formatDateTime(order.placedAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={order.status} />
          {order.canCancel ? (
            <ConfirmActionButton
              label="Cancel order"
              confirmLabel="Yes, cancel it"
              tone="danger"
              onConfirm={cancel}
            />
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-6">
          <section className={CARD}>
            <h2 className="mb-3 text-base font-extrabold text-brand-ink">
              Items
            </h2>
            <ul className="divide-y divide-brand-border/70">
              {order.items.map((item, index) => (
                <li
                  key={`${item.productId}-${index}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-brand-cream">
                    <ProductImage
                      src={item.imageUrl}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-brand-ink">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatBdt(item.unitPrice)}
                      {item.unit ? ` / ${item.unit}` : null} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-brand-ink">
                    {formatBdt(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className={CARD}>
            <h2 className="mb-3 text-base font-extrabold text-brand-ink">
              Delivery address
            </h2>
            {address ? (
              <p className="text-sm leading-6 text-brand-ink">
                <span className="font-semibold">{address.fullName}</span>
                <br />
                {address.phone}
                <br />
                {addressLine}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Not recorded.</p>
            )}
            {order.customerNote ? (
              <p className="mt-3 border-t border-brand-border/70 pt-3 text-sm text-muted-foreground">
                Note: {order.customerNote}
              </p>
            ) : null}
          </section>
        </div>

        <div className="space-y-6">
          <section className={CARD}>
            <h2 className="mb-4 text-base font-extrabold text-brand-ink">
              Payment
            </h2>
            <PriceSummary pricing={order.pricing} />
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-brand-border/70 pt-4 text-sm">
              <span className="text-muted-foreground">
                {humanize(order.paymentMethod)}
              </span>
              <StatusBadge status={order.paymentStatus} />
            </div>
          </section>
          <section className={CARD}>
            <h2 className="mb-4 text-base font-extrabold text-brand-ink">
              Progress
            </h2>
            <Progress order={order} />
          </section>
        </div>
      </div>
    </div>
  )
}

export default function OrderPage() {
  const params = useParams<{ orderId: string }>()

  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <PageShell title="Order details">
        <Link
          href="/orders"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green hover:underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          All my orders
        </Link>
        <OrderContent orderId={decodeURIComponent(params.orderId)} />
      </PageShell>
    </RequireAuth>
  )
}
