"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { BanknoteIcon, CreditCardIcon } from "lucide-react"

import { Spinner } from "@/components/common/skeletons"
import { ErrorState } from "@/components/admin/data-states"
import { RequireAuth } from "@/components/auth/require-auth"
import {
  AddressFields,
  FieldLabel,
  INPUT_CLASS,
  readAddress,
} from "@/components/customer/address-fields"
import {
  CARD,
  EmptyBlock,
  LoadingBlock,
  PageShell,
  PRIMARY_BUTTON,
} from "@/components/customer/page-shell"
import { PriceSummary } from "@/components/orders/price-summary"
import { useAuth } from "@/components/providers/auth-provider"
import { useCart } from "@/components/providers/cart-provider"
import { useToast } from "@/components/ui/toast"
import { customerApi, CustomerApiError } from "@/lib/customer/api"
import { useLoad } from "@/lib/customer/use-load"
import { formatBdt } from "@/lib/utils"

const CUSTOMER_ROLES = ["customer"] as const

/** Failures that say nothing about the cart, so the form stays as it is. */
const SERVER_TROUBLE = new Set(["NETWORK", "INTERNAL_ERROR", "REQUEST_FAILED"])

const PAYMENT_METHODS = [
  {
    value: "cod",
    label: "Cash on delivery",
    hint: "Pay in cash when your order arrives.",
    icon: BanknoteIcon,
  },
  {
    value: "sslcommerz",
    label: "Pay online",
    hint: "Card, bKash, Nagad and more, through SSLCommerz.",
    icon: CreditCardIcon,
  },
] as const

function CheckoutContent() {
  const router = useRouter()
  const { user } = useAuth()
  const { showToast } = useToast()
  const cart = useCart()
  // One key per visit, so pressing the button twice still makes one order.
  const [idempotencyKey] = React.useState(() => crypto.randomUUID())
  const [isPlacing, setIsPlacing] = React.useState(false)
  const [isPlaced, setIsPlaced] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const profile = useLoad("profile", customerApi.getProfile)
  const cartKey = cart.items
    .map((item) => `${item.productId}:${item.quantity}`)
    .join()
  const preview = useLoad(`${cart.status}|${cartKey}`, async () =>
    cart.status === "ready" && cart.items.length > 0
      ? customerApi.previewCheckout()
      : null
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!preview.data || isPlacing) return
    const form = new FormData(event.currentTarget)
    const deliveryAddress = readAddress(form)
    const paymentMethod =
      form.get("paymentMethod") === "sslcommerz" ? "sslcommerz" : "cod"

    setFormError(null)
    setIsPlacing(true)
    try {
      const order = await customerApi.placeOrder({
        deliveryAddress,
        customerNote: String(form.get("customerNote") ?? "").trim(),
        idempotencyKey,
        expectedTotal: preview.data.finalTotal,
        paymentMethod,
      })
      setIsPlaced(true)
      cart.reload()
      if (form.get("saveAddress")) {
        // The order is already placed, so a failure here is only mentioned.
        await customerApi
          .updateProfile({ deliveryAddress })
          .catch(() => showToast("Your address could not be saved.", "error"))
      }
      if (paymentMethod === "sslcommerz") {
        try {
          window.location.assign(await customerApi.startPayment(order.id))
          return
        } catch {
          // The order is saved, so the customer can pay from its page.
          showToast("Could not open the payment page. Try Pay now.", "error")
        }
      } else {
        showToast(`Order ${order.orderNumber} placed.`, "success")
      }
      router.replace(`/orders/${encodeURIComponent(order.id)}`)
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not place your order."
      )
      setIsPlacing(false)
      if (
        error instanceof CustomerApiError &&
        !SERVER_TROUBLE.has(error.code)
      ) {
        // Prices or stock may have moved; show what the server has now.
        cart.reload()
        preview.reload()
      }
    }
  }

  if (isPlaced) return <LoadingBlock label="Opening your order" />
  if (cart.status === "error") {
    return (
      <ErrorState message="Could not load your cart." onRetry={cart.reload} />
    )
  }
  // While placing, a cart refresh must not remove the form being filled in.
  if (profile.isLoading || (cart.status === "loading" && !formError)) {
    return <LoadingBlock label="Loading checkout" />
  }
  if (cart.status === "ready" && cart.items.length === 0) {
    return <EmptyBlock message="Your cart is empty" />
  }

  const saved = profile.data?.deliveryAddress
  const defaults = saved ?? {
    fullName: profile.data?.name ?? user?.name ?? "",
    phone: profile.data?.phone ?? "",
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start"
    >
      <div className="space-y-6">
        <section className={CARD}>
          <h2 className="mb-4 text-base font-extrabold text-brand-ink">
            Delivery details
          </h2>
          <AddressFields defaults={defaults} />
          <FieldLabel
            label="Note for the store"
            optional
            className="mt-4 block"
          >
            <textarea
              name="customerNote"
              rows={2}
              maxLength={500}
              className={`${INPUT_CLASS} h-auto py-2.5`}
            />
          </FieldLabel>
          <label className="mt-4 flex items-center gap-2.5 text-sm text-brand-ink">
            <input
              type="checkbox"
              name="saveAddress"
              defaultChecked={!saved}
              className="size-4 accent-brand-green"
            />
            Save this address to my profile
          </label>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 text-base font-extrabold text-brand-ink">
            Payment
          </h2>
          <div className="space-y-3">
            {PAYMENT_METHODS.map(({ value, label, hint, icon: Icon }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-border p-4 has-checked:border-brand-green/40 has-checked:bg-brand-green-soft/50"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  defaultChecked={value === "cod"}
                  className="size-4 accent-brand-green"
                />
                <Icon
                  className="size-5 shrink-0 text-brand-green"
                  aria-hidden="true"
                />
                <span>
                  <span className="block text-sm font-bold text-brand-ink">
                    {label}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <section className={CARD}>
        <h2 className="mb-4 text-base font-extrabold text-brand-ink">
          Your order
        </h2>
        <ul className="mb-4 space-y-2 border-b border-brand-border/70 pb-4 text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span className="min-w-0 text-brand-ink">
                {item.name}{" "}
                <span className="text-muted-foreground">× {item.quantity}</span>
              </span>
              <span className="shrink-0 font-semibold text-brand-ink">
                {formatBdt(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        {preview.data ? <PriceSummary pricing={preview.data} /> : null}
        {formError || preview.error ? (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            {formError ?? preview.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={!preview.data || isPlacing}
          className={`mt-5 w-full ${PRIMARY_BUTTON}`}
        >
          {isPlacing ? <Spinner /> : null}
          {isPlacing ? "Placing order..." : "Place order"}
        </button>
        <Link
          href="/cart"
          className="mt-3 block text-center text-sm font-semibold text-brand-green hover:underline"
        >
          Back to cart
        </Link>
      </section>
    </form>
  )
}

export default function CheckoutPage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <PageShell title="Checkout">
        <CheckoutContent />
      </PageShell>
    </RequireAuth>
  )
}
