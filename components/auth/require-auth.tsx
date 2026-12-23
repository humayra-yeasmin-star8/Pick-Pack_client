"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import type { UserRole } from "@/lib/auth/types";
import { DASHBOARD_PATH_BY_ROLE } from "@/lib/navigation";

type RequireAuthProps = {
  children: React.ReactNode;
  /** Optional role allow-list; omit to allow any authenticated user. */
  allowedRoles?: readonly UserRole[];
};

/**
 * Client-side route guard for authenticated/role-scoped pages.
 *
 * This is UX protection only: the API must still enforce authentication and
 * authorization on every protected endpoint. Protected content is not rendered
 * until the session is resolved and the user is authorized.
 */
export function RequireAuth({ children, allowedRoles }: RequireAuthProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPending } = useAuth();

  const roleAllowed =
    !allowedRoles || (user ? allowedRoles.includes(user.role) : false);

  React.useEffect(() => {
    if (isPending) return;

    if (!user) {
      const next =
        pathname && pathname !== "/"
          ? `?next=${encodeURIComponent(pathname)}`
          : "";
      router.replace(`/login${next}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(DASHBOARD_PATH_BY_ROLE[user.role] ?? "/");
    }
  }, [isPending, user, allowedRoles, pathname, router]);

  if (isPending || !user || !roleAllowed) {
    return (
      <section
        aria-busy="true"
        aria-live="polite"
        className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-16 sm:px-6 lg:px-8"
      >
        <p className="text-sm text-muted-foreground">
          {isPending ? "Checking your session..." : "Redirecting..."}
        </p>
      </section>
    );
  }

  return <>{children}</>;
}
