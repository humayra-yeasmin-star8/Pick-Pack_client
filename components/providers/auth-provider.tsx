"use client"

import * as React from "react"

import type { AuthUser } from "@/lib/auth/types"

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

/**
 * Single integration seam for the app's authentication/session implementation.
 *
 * The auth module is not implemented in this repo yet (Execution Plan P1-T02 /
 * P1-T05), so this provider intentionally exposes a guest session only. When
 * the Better Auth session adapter lands, source `user` and `logout` from it
 * here; the navbar consumes `useAuth()` unchanged.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user] = React.useState<AuthUser | null>(null)

  const logout = React.useCallback(async () => {
    // Delegates to the auth adapter once the session module exists.
  }, [])

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, logout }),
    [user, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
