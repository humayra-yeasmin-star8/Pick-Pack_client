import {
  HouseIcon,
  LayoutGridIcon,
  LifeBuoyIcon,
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
  /** Render a rich hover/click menu instead of a plain link on desktop. */
  menu?: "collections"
}

export type CollectionItem = {
  slug: string
  label: string
  href: string
}

export type UtilityNavItem = {
  label: string
  href: string
  icon?: LucideIcon
  exact?: boolean
  /** Hide the link below this breakpoint to keep the utility bar compact. */
  minBreakpoint?: "sm" | "md"
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/", icon: HouseIcon, exact: true },
  { label: "Shop", href: "/shop", icon: ShoppingBasketIcon },
  {
    label: "Collections",
    href: "/collections",
    icon: LayoutGridIcon,
    menu: "collections",
  },
]

/**
 * Collection links shown in the desktop Collections dropdown and the mobile
 * drawer. Destinations use the shop route query until catalog collection
 * pages are finalized.
 */
export const COLLECTIONS: readonly CollectionItem[] = [
  {
    slug: "best-sellers",
    label: "Best Sellers",
    href: "/shop?collection=best-sellers",
  },
  {
    slug: "freshly-picked",
    label: "Freshly Picked",
    href: "/shop?collection=freshly-picked",
  },
  {
    slug: "daily-essentials",
    label: "Daily Essentials",
    href: "/shop?collection=daily-essentials",
  },
  {
    slug: "budget-friendly",
    label: "Budget Friendly",
    href: "/shop?collection=budget-friendly",
  },
  {
    slug: "healthy-choices",
    label: "Healthy Choices",
    href: "/shop?collection=healthy-choices",
  },
  {
    slug: "new-arrivals",
    label: "New Arrivals",
    href: "/shop?collection=new-arrivals",
  },
  {
    slug: "special-offers",
    label: "Special Offers",
    href: "/shop?collection=special-offers",
  },
  {
    slug: "seasonal-favorites",
    label: "Seasonal Favorites",
    href: "/shop?collection=seasonal-favorites",
  },
]

/**
 * Top utility bar links. AI Assistant lives here instead of the primary
 * navigation so it stays one click away on every breakpoint.
 */
export const UTILITY_NAV_ITEMS: readonly UtilityNavItem[] = [
  { label: "Support", href: "/support", icon: LifeBuoyIcon },
  {
    label: "Find A Store",
    href: "/stores",
    icon: StoreIcon,
    minBreakpoint: "sm",
  },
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
