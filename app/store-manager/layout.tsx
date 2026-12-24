import { RequireAuth } from "@/components/auth/require-auth";
import { StoreManagerShell } from "@/components/store-manager/store-manager-shell";

const STORE_MANAGER_ROLES = ["store_manager"] as const;

export const metadata = {
  title: "Pick&Pack - Store Manager",
  description: "Store Manager Dashboard",
};

export default function StoreManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth allowedRoles={STORE_MANAGER_ROLES}>
      <StoreManagerShell>{children}</StoreManagerShell>
    </RequireAuth>
  );
}
