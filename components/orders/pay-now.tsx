"use client"

import { useSearchParams } from "next/navigation"
import * as React from "react"

import { Spinner } from "@/components/common/skeletons"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"
import { customerApi } from "@/lib/customer/api"
import type { CustomerOrder } from "@/lib/customer/types"

/** What to tell a customer who just came back from SSLCommerz. */
const MESSAGES: Record<string, string> = {
  failed: "The payment did not go through. You can try again.",
  cancelled: "You cancelled the payment. You can still pay below.",
}

export function PayNow({ order }: { order: CustomerOrder }) {
  const result = useSearchParams().get("payment") ?? ""
  const [isOpening, setIsOpening] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  if (order.paymentMethod !== "sslcommerz") return null
  if (order.paymentStatus === "paid") {
    return result === "success" ? (
      <p role="status" className="mt-4 text-sm font-semibold text-brand-green">
        Payment received. Thank you!
      </p>
    ) : null
  }
  if (order.status !== "pending") return null

  async function pay() {
    setError(null)
    setIsOpening(true)
    try {
      window.location.assign(await customerApi.startPayment(order.id))
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not open the payment."
      )
      setIsOpening(false)
    }
  }

  const message = error ?? MESSAGES[result]
  return (
    <div className="mt-4">
      {message ? (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {message}
        </p>
      ) : null}
      <button
        type="button"
        onClick={pay}
        disabled={isOpening}
        className={`w-full ${PRIMARY_BUTTON}`}
      >
        {isOpening ? <Spinner /> : null}
        {isOpening ? "Opening payment..." : "Pay now"}
      </button>
    </div>
  )
}
