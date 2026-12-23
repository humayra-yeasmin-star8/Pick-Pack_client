import { RequireAuth } from "@/components/auth/require-auth"
import { RoutePlaceholder } from "@/components/common/route-placeholder"

export default function ProfilePage() {
  return (
    <RequireAuth>
      <RoutePlaceholder
        title="Profile"
        description="Your account details will live here once the profile and authentication pages are implemented."
      />
    </RequireAuth>
  )
}
