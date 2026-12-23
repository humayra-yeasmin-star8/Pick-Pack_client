"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRightIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  StoreIcon,
  UserCogIcon,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

type StoreManagerNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const STORE_MANAGER_NAV_ITEMS: readonly StoreManagerNavItem[] = [
  { label: "Dashboard", href: "/store-manager/dashboard", icon: LayoutDashboardIcon },
  { label: "Products", href: "/store-manager/products", icon: PackageIcon },
  { label: "Orders", href: "/store-manager/orders", icon: ShoppingCartIcon },
  { label: "Profile", href: "/store-manager/profile", icon: UserCogIcon },
];

export function StoreManagerShell() {
  const { user } = useAuth();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || (href.startsWith("/store-manager/") && pathname.startsWith(href));

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-50 border-r border-slate-200 p-4 flex-shrink-0">
      <nav className="space-y-2">
        {STORE_MANAGER_NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => {}}
            className=`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive(item.href)
                ? "bg-primary-600 text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
            }`,
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-8 text-sm text-slate-500">
        <span>Welcome,</span>
        {user?.name || user?.email || "Store Manager"}
      </div>

      <div className="mt-8">
        <button
          onClick={() => {}}
          className="w-full rounded-md px-3 py-2 text-xs font-medium text-slate-500 border border-slate-200 hover:border-slate-300"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}