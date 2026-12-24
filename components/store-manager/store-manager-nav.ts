import {
  BarChart3Icon,
  BoxesIcon,
  CircleUserIcon,
  LayoutDashboardIcon,
  PackageIcon,
  Settings2Icon,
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
  /** Listed in navigation while its destination is built in a later phase. */
  soon?: boolean;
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
    subtitle: "Store identity and fulfillment details.",
    icon: StoreIcon,
    group: "Workspace",
    soon: true,
  },
  {
    label: "Products",
    href: "/store-manager/products",
    subtitle: "Manage your catalog, pricing and product details.",
    icon: PackageIcon,
    group: "Operations",
  },
  {
    label: "Inventory",
    href: "/store-manager/inventory",
    subtitle: "Track stock levels and restock alerts.",
    icon: BoxesIcon,
    group: "Operations",
    soon: true,
  },
  {
    label: "Orders",
    href: "/store-manager/orders",
    subtitle: "Review customer orders and update their status.",
    icon: ShoppingCartIcon,
    group: "Operations",
  },
  {
    label: "Sales / Analytics",
    href: "/store-manager/analytics",
    subtitle: "Sales performance and order trends.",
    icon: BarChart3Icon,
    group: "Operations",
    soon: true,
  },
  {
    label: "Store Settings",
    href: "/store-manager/settings",
    subtitle: "Configure store preferences and policies.",
    icon: Settings2Icon,
    group: "Account",
    soon: true,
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
