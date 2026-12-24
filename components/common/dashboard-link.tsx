"use client"

import Link from "next/link"

import { SECONDARY_BUTTON } from "@/components/common/status-page"
import { useAuth } from "@/components/providers/auth-provider"
import { DASHBOARD_PATH_BY_ROLE } from "@/lib/navigation"

/** Takes signed-in users back to their own dashboard; guests see nothing. */
export function DashboardLink() {
  const { user } = useAuth()
  if (!user) return null
  return (
    <Link href={DASHBOARD_PATH_BY_ROLE[user.role]} className={SECONDARY_BUTTON}>
      Go to dashboard
    </Link>
  )
}
