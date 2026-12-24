import Link from "next/link"

export const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark disabled:pointer-events-none disabled:opacity-50"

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

export function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="h-48 animate-pulse rounded-2xl bg-brand-border/40"
    />
  )
}

export function EmptyBlock({
  message,
  actionLabel = "Start shopping",
  actionHref = "/shop",
}: {
  message: string
  actionLabel?: string
  actionHref?: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
      <p className="text-base font-bold text-brand-ink">{message}</p>
      <Link href={actionHref} className={`mt-5 ${PRIMARY_BUTTON}`}>
        {actionLabel}
      </Link>
    </div>
  )
}
