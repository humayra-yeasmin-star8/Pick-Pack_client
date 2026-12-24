import {
  CircleUserIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingCartIcon,
  StoreIcon,
  type LucideIcon,
} from "lucide-react";

export type StoreManagerNavGroup = "Workspace" | "Operations" | "Account";

export type StoreManagerNavItem = {
  label: string;
  href: string;
  subtitle: string;
  icon: LucideIcon;
  group: StoreManagerNavGroup;
};

export const STORE_MANAGER_NAV_GROUPS: readonly StoreManagerNavGroup[] = [
  "Workspace",
  "Operations",
  "Account",
];

export const STORE_MANAGER_NAV_ITEMS: readonly StoreManagerNavItem[] = [
  {
    label: "Dashboard Overview",
    href: "/store-manager/dashboard",
    subtitle: "Live snapshot of your store's catalog, orders and sales.",
    icon: LayoutDashboardIcon,
    group: "Workspace",
  },
  {
    label: "My Store",
    href: "/store-manager/store",
    subtitle: "View your assigned store information and status.",
    icon: StoreIcon,
    group: "Workspace",
  },
  {
    label: "Products",
    href: "/store-manager/products",
    subtitle: "Manage your catalog, pricing and product details.",
    icon: PackageIcon,
    group: "Operations",
  },
  {
    label: "Orders",
    href: "/store-manager/orders",
    subtitle: "Review customer orders and update their status.",
    icon: ShoppingCartIcon,
    group: "Operations",
  },
  {
    label: "Profile",
    href: "/store-manager/profile",
    subtitle: "Update your account and contact details.",
    icon: CircleUserIcon,
    group: "Account",
  },
];

export function findStoreManagerNav(
  pathname: string | null,
): StoreManagerNavItem | undefined {
  if (!pathname) return undefined;
  return STORE_MANAGER_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
