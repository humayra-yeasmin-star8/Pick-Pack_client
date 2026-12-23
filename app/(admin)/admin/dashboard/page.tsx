import { RequireAuth } from "@/components/auth/require-auth"
import { RoutePlaceholder } from "@/components/common/route-placeholder"

const ADMIN_ROLES = ["admin"] as const

export default function AdminDashboardPage() {
  return (
    <RequireAuth allowedRoles={ADMIN_ROLES}>
      <RoutePlaceholder
        title="Admin Dashboard"
        description="Review stores, monitor orders and payments, and oversee platform activity from here. The admin dashboard is a placeholder for now."
      />
    </RequireAuth>
  )
}
