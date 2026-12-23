import { RequireAuth } from "@/components/auth/require-auth"
import { RoutePlaceholder } from "@/components/common/route-placeholder"

const STORE_MANAGER_ROLES = ["store_manager"] as const

export default function StoreManagerDashboardPage() {
  return (
    <RequireAuth allowedRoles={STORE_MANAGER_ROLES}>
      <RoutePlaceholder
        title="Store Manager Dashboard"
        description="Manage store registration, products, inventory, and orders from here. The store manager dashboard is a placeholder for now."
      />
    </RequireAuth>
  )
}
