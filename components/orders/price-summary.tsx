import type { OrderPricing } from "@/lib/customer/types"
import { formatBdt } from "@/lib/utils"

/** Amounts come from the server; nothing is calculated here. */
export function PriceSummary({ pricing }: { pricing: OrderPricing }) {
  const rows = [
    { label: "Subtotal", value: formatBdt(pricing.subtotal) },
    ...(pricing.discountTotal > 0
      ? [{ label: "Discount", value: `−${formatBdt(pricing.discountTotal)}` }]
      : []),
    { label: "Delivery charge", value: formatBdt(pricing.deliveryCharge) },
  ]

  return (
    <dl className="space-y-2 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="font-semibold text-brand-ink">{row.value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3 border-t border-brand-border/70 pt-2 text-base">
        <dt className="font-semibold text-brand-ink">Total</dt>
        <dd className="font-extrabold text-brand-ink">
          {formatBdt(pricing.finalTotal)}
        </dd>
      </div>
    </dl>
  )
}
