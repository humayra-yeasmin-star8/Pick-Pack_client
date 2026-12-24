import Link from "next/link"
import { ShoppingBasketIcon } from "lucide-react"

import { Skeleton } from "@/components/common/skeletons"

export const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition-colors outline-none hover:bg-brand-green-dark focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"

export const CARD =
  "min-w-0 rounded-2xl border border-brand-border bg-white p-5 shadow-sm sm:p-6"

export function PageShell({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex-1 bg-brand-cream/40">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-brand-ink">
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}

/** Placeholder rows while a customer page loads its data. */
export function LoadingBlock({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex items-center justify-between gap-4 rounded-2xl border border-brand-border bg-white p-5"
        >
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function EmptyBlock({
  message,
  description,
  actionLabel = "Start shopping",
  actionHref = "/shop",
}: {
  message: string
  description?: string
  actionLabel?: string
  actionHref?: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green">
        <ShoppingBasketIcon className="size-7" aria-hidden="true" />
      </span>
      <p className="text-base font-bold text-brand-ink">{message}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}
      <Link href={actionHref} className={`mt-5 ${PRIMARY_BUTTON}`}>
        {actionLabel}
      </Link>
    </div>
  )
}
