"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth/client";
import { toAuthUser, type AuthUser } from "@/lib/auth/types";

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
  const user = toAuthUser(session.data?.user);
  const { refetch } = session;

  const logout = React.useCallback(async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }, [router]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isPending: session.isPending,
      refreshUser: () => void refetch(),
      logout,
    }),
    [user, session.isPending, refetch, logout],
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
