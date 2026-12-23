"use client";

import { AdminShell } from "@/components/admin/admin-shell";
import { RequireAuth } from "@/components/auth/require-auth";

const ADMIN_ROLES = ["admin"] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth allowedRoles={ADMIN_ROLES}>
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
