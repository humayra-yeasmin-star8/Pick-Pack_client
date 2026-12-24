"use client"

import Link from "next/link"
import { useEffect } from "react"

import { DashboardLink } from "@/components/common/dashboard-link"
import { SECONDARY_BUTTON, StatusPage } from "@/components/common/status-page"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage
      code="Oops"
      title="Something went wrong"
      description="This page couldn't load. Try again in a moment."
    >
      <button type="button" onClick={() => retry()} className={PRIMARY_BUTTON}>
        Try again
      </button>
      <Link href="/" className={SECONDARY_BUTTON}>
        Go to home page
      </Link>
      <DashboardLink />
    </StatusPage>
  )
}
