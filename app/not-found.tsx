import type { Metadata } from "next"
import Link from "next/link"

import { DashboardLink } from "@/components/common/dashboard-link"
import { SECONDARY_BUTTON, StatusPage } from "@/components/common/status-page"
import { PRIMARY_BUTTON } from "@/components/customer/page-shell"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="We can't find that page"
      description="The link may be old, or the address may have a typo."
    >
      <Link href="/shop" className={PRIMARY_BUTTON}>
        Browse the shop
      </Link>
      <Link href="/" className={SECONDARY_BUTTON}>
        Go to home page
      </Link>
      <DashboardLink />
    </StatusPage>
  )
}
