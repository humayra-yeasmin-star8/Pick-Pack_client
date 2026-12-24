import { UsersManagement } from "@/components/admin/users-management";

export default function AdminManagersPage() {
  return (
    <UsersManagement
      role="store_manager"
      title="Store Managers"
      description="Manage store-manager access. Blocking a manager also hides their store and stops new orders until you reactivate them."
    />
  );
}
