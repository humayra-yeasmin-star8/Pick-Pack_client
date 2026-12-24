"use client";

import {
  AlertCircleIcon,
  InboxIcon,
  Loader2Icon,
  RefreshCwIcon,
} from "lucide-react";

import { Skeleton } from "@/components/common/skeletons";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand-border bg-white/60 p-8 text-sm text-[#6b7a70]",
        className,
      )}
    >
      <Loader2Icon className="size-6 animate-spin text-brand-green" />
      {label}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-8 text-center",
        className,
      )}
    >
      <AlertCircleIcon className="size-7 text-red-500" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-red-800">
          Something went wrong
        </p>
        <p className="mt-1 max-w-md text-sm text-red-700">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          <RefreshCwIcon className="size-3.5" />
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description,
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-border bg-white/60 p-8 text-center",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-[#f7f3e8] text-[#8a6a2f]">
        <InboxIcon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-brand-ink">{title}</p>
      {description ? (
        <p className="max-w-md text-sm text-[#6b7a70]">{description}</p>
      ) : null}
      {action}
    </div>
  );
}

/** Stands in for a list or table while its rows load. */
export function ListSkeleton({
  label,
  rows = 5,
  className,
}: {
  label: string;
  rows?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-white",
        className,
      )}
    >
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 p-4">
          <Skeleton className="size-12 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Stands in for a whole admin or store manager page. */
export function ConsoleSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-5">
      <Skeleton className="h-20 rounded-2xl" />
      <ListSkeleton label="Loading page" />
    </div>
  );
}
