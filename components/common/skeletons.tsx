import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Small spinner for buttons; the button text says what is happening. */
export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2Icon
      aria-hidden="true"
      className={cn("size-4 shrink-0 animate-spin", className)}
    />
  )
}

/** Centered spinner for a whole page or section. */
export function LoadingScreen({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-sm font-medium text-muted-foreground"
    >
      <Spinner className="size-8 text-brand-green" />
      {label}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-brand-border/40", className)}
    />
  )
}

/** Stands in for a grid of product, store or collection cards. */
export function CardGridSkeleton({
  label,
  count = 8,
  imageClassName = "aspect-[4/3]",
  className,
}: {
  label: string
  count?: number
  imageClassName?: string
  className?: string
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-4", className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-sm"
        >
          <Skeleton className={cn("rounded-none", imageClassName)} />
          <div className="space-y-3 p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ProductDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product"
      className="grid gap-8 rounded-3xl border border-brand-border/70 bg-white p-5 shadow-sm sm:p-8 md:grid-cols-2"
    >
      <Skeleton className="aspect-square rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-11 w-44 rounded-full" />
      </div>
    </div>
  )
}
