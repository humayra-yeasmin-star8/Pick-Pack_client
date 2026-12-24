"use client"

import { useRouter } from "next/navigation"

import { ErrorState } from "@/components/admin/data-states"

/** Replaces the product sections when the server can't be reached. */
export function HomeUnavailable() {
  const router = useRouter()
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <ErrorState
        message="We couldn't load our products and stores right now. Please try again in a moment."
        onRetry={() => router.refresh()}
      />
    </div>
  )
}
