import { RequireAuth } from "@/components/auth/require-auth"
import { RoutePlaceholder } from "@/components/common/route-placeholder"

const CUSTOMER_ROLES = ["customer"] as const

export default function CustomerDashboardPage() {
  return (
    <RequireAuth allowedRoles={CUSTOMER_ROLES}>
      <RoutePlaceholder
        title="Customer Dashboard"
        description="Orders, saved addresses, and account activity will live here. The customer dashboard is a placeholder for now."
      />
    </RequireAuth>
  )
}
