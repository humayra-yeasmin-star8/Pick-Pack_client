import {
  HouseIcon,
  ShoppingBasketIcon,
  SparklesIcon,
  StoreIcon,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/lib/auth/types"

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  /** Match the exact path only (used for the home route). */
  exact?: boolean
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/", icon: HouseIcon, exact: true },
  { label: "Shop", href: "/shop", icon: ShoppingBasketIcon },
  { label: "Stores", href: "/stores", icon: StoreIcon },
  { label: "AI Assistant", href: "/ai-assistant", icon: SparklesIcon },
]

/**
 * Role-based dashboard destinations.
 * Route URLs are a navbar convention until the role-based route groups are
 * finalized in the auth/RBAC phase (see docs/design/ui-ux-design.md).
 */
export const DASHBOARD_PATH_BY_ROLE: Record<UserRole, string> = {
  customer: "/dashboard",
  store_manager: "/store-manager/dashboard",
  admin: "/admin/dashboard",
}

export const ROLE_LABEL_BY_ROLE: Record<UserRole, string> = {
  customer: "Customer",
  store_manager: "Store Manager",
  admin: "Admin",
}

export const ROLE_BADGE_CLASS_BY_ROLE: Record<UserRole, string> = {
  customer: "bg-brand-green-soft text-brand-green",
  store_manager: "bg-brand-orange-soft text-brand-orange-ink",
  admin: "bg-brand-yellow-soft text-brand-ink",
}

export function isNavItemActive(
  pathname: string,
  item: Pick<NavItem, "href" | "exact">
): boolean {
  if (item.exact) {
    return pathname === item.href
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function isRouteActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function getInitials(name: string, fallback = ""): string {
  const source = name.trim() || fallback.trim()

  if (!source) {
    return "?"
  }

  const initials = source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")

  return initials.toUpperCase()
}
