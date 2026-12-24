import {
  BotIcon,
  HouseIcon,
  LayoutGridIcon,
  LifeBuoyIcon,
  ShoppingBasketIcon,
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
  { label: "AI Assistant", href: "/ai-assistant", icon: BotIcon },
]

/** Themes the shop knows how to filter (see COLLECTION_FILTERS there). */
export const COLLECTIONS: readonly CollectionItem[] = [
  { slug: "top-rated", label: "Top Rated" },
  { slug: "new-arrivals", label: "New Arrivals" },
  { slug: "special-offers", label: "Special Offers" },
  { slug: "freshly-picked", label: "Freshly Picked" },
  { slug: "daily-essentials", label: "Daily Essentials" },
  { slug: "budget-friendly", label: "Budget Friendly" },
].map((item) => ({ ...item, href: `/shop?collection=${item.slug}` }))

export type FooterLinkItem = {
  label: string
  href: string
}

export type FooterSection = {
  title: string
  links: readonly FooterLinkItem[]
}

function collectionHref(slug: string): string {
  return (
    COLLECTIONS.find((collection) => collection.slug === slug)?.href ?? "/shop"
  )
}

/**
 * Footer navigation. Only routes that exist in `app/` are listed; content
 * pages without an approved route (e.g. About Us) stay omitted until added.
 */
export const FOOTER_SECTIONS: readonly FooterSection[] = [
  {
    title: "Quick Links",
    links: [
      { label: "Shop", href: "/shop" },
      { label: "Categories", href: "/collections" },
      { label: "Top Rated", href: collectionHref("top-rated") },
      { label: "New Arrivals", href: collectionHref("new-arrivals") },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Stores", href: "/stores" },
      { label: "Contact Us", href: "/support" },
      { label: "Become a Store Manager", href: "/register" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "My Account", href: "/profile" },
      { label: "Orders", href: "/orders" },
      { label: "Delivery Information", href: "/support#delivery" },
      { label: "FAQs", href: "/support#ordering" },
      { label: "AI Assistant", href: "/ai-assistant" },
    ],
  },
]

/** Optional; the Support page shows it when set. */
export const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null

export type SocialPlatform = "facebook" | "instagram" | "youtube" | "x"

export type SocialLinkItem = {
  platform: SocialPlatform
  label: string
  /** Platform URL from env config, falling back to the official platform home. */
  href: string
}

/**
 * Social links default to the official platform homes so the icons work
 * immediately. Set the matching NEXT_PUBLIC_SOCIAL_*_URL value to point at
 * the approved Pick&Pack profiles instead.
 */
export const SOCIAL_LINKS: readonly SocialLinkItem[] = [
  {
    platform: "facebook",
    label: "Facebook",
    href:
      process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK_URL?.trim() ||
      "https://www.facebook.com/",
  },
  {
    platform: "instagram",
    label: "Instagram",
    href:
      process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL?.trim() ||
      "https://www.instagram.com/",
  },
  {
    platform: "youtube",
    label: "YouTube",
    href:
      process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE_URL?.trim() ||
      "https://www.youtube.com/",
  },
  {
    platform: "x",
    label: "X (Twitter)",
    href: process.env.NEXT_PUBLIC_SOCIAL_X_URL?.trim() || "https://x.com/",
  },
]

/** Top utility bar links. */
export const UTILITY_NAV_ITEMS: readonly UtilityNavItem[] = [
  { label: "Support", href: "/support", icon: LifeBuoyIcon },
  { label: "Find A Store", href: "/stores", icon: StoreIcon },
  { label: "AI Assistant", href: "/ai-assistant", icon: BotIcon },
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

export const PROFILE_PATH_BY_ROLE: Record<UserRole, string> = {
  customer: "/profile",
  store_manager: "/store-manager/profile",
  admin: "/admin/profile",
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
