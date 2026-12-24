"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth/client";
import { isBlockedUser, toAuthUser, type AuthUser } from "@/lib/auth/types";

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isPending: boolean;
  /** Reloads the signed-in user after their details change. */
  refreshUser: () => void;
  logout: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const session = authClient.useSession();
  const isBlocked = isBlockedUser(session.data?.user);
  const user = isBlocked ? null : toAuthUser(session.data?.user);
  const { refetch } = session;

  // An account can be blocked while it is still logged in here.
  React.useEffect(() => {
    if (!isBlocked) return;
    void authClient.signOut().then(({ error }) => {
      if (!error) window.location.replace("/login?error=ACCOUNT_BLOCKED");
    });
  }, [isBlocked]);

  const logout = React.useCallback(async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }, [router]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isPending: session.isPending || isBlocked,
      refreshUser: () => void refetch(),
      logout,
    }),
    [user, session.isPending, isBlocked, refetch, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
