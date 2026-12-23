import { UsersManagement } from "@/components/admin/users-management";

export default function AdminManagersPage() {
  return (
    <UsersManagement
      role="store_manager"
      title="Store Managers"
      description="Manage store-manager access. Deactivating a manager blocks every protected manager route until the account is reactivated."
    />
  );
}
