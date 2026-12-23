import { UsersManagement } from "@/components/admin/users-management";

export default function AdminCustomersPage() {
  return (
    <UsersManagement
      role="customer"
      title="Customers"
      description="Every customer account in MongoDB. Block an account to revoke its access immediately."
    />
  );
}
