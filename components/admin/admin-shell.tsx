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
  TagsIcon,
  UserCogIcon,
  UsersIcon,
  CircleUserIcon,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { initials } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboardIcon },
  { label: "Customers", href: "/admin/customers", icon: UsersIcon },
  { label: "Store Managers", href: "/admin/managers", icon: UserCogIcon },
  { label: "Stores", href: "/admin/stores", icon: StoreIcon },
  { label: "Products", href: "/admin/products", icon: PackageIcon },
  { label: "Categories", href: "/admin/categories", icon: TagsIcon },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCartIcon },
  { label: "Transactions", href: "/admin/transactions", icon: CreditCardIcon },
  { label: "My Profile", href: "/admin/profile", icon: CircleUserIcon },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-yellow-neon text-[#0f2e1d]">
            <StoreIcon className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold text-white">
              Pick&amp;Pack
            </span>
            <span className="block text-[10px] font-bold tracking-[0.18em] text-[#a3e635] uppercase">
              Admin console
            </span>
          </span>
        </Link>
      </div>

      <nav
        aria-label="Admin sections"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
          Manage
        </p>
        <ul className="flex flex-col gap-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                    isActive
                      ? "bg-brand-yellow-neon/15 text-brand-yellow-neon"
                      : "text-white/70 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <item.icon
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0",
                      isActive
                        ? "text-brand-yellow-neon"
                        : "text-white/50 group-hover:text-white",
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-white/60 transition hover:bg-white/5 hover:text-white"
        >
          Back to storefront
          <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-svh flex-1 bg-[#f6f4ee]">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-[#0f2e1d] text-white lg:flex">
        <SidebarContent />
      </aside>

      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 max-w-[85vw] border-r-0 bg-[#0f2e1d] p-0 text-white"
        >
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Links to every admin management section.
          </SheetDescription>
          <SidebarContent onNavigate={() => setIsMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-brand-border bg-[#f6f4ee]/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="rounded-full border border-brand-border bg-white p-2 text-brand-ink transition hover:bg-[#f7f3e8] lg:hidden"
            >
              <MenuIcon className="size-4" />
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#8a978e] uppercase">
                Pick&amp;Pack
              </p>
              <p className="truncate text-sm font-bold text-brand-ink">
                Admin workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1.5 md:flex">
              <ShieldCheckIcon
                className="size-3.5 text-brand-green"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold text-[#5b6b60]">
                Admin access
              </span>
            </span>
            <div className="flex items-center gap-2 rounded-full border border-brand-border bg-white py-1 pr-1 pl-1.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-brand-green text-[10px] font-bold text-white">
                {initials(user?.name ?? "", user?.email ?? "A")}
              </span>
              <span className="hidden max-w-32 truncate text-xs font-semibold text-brand-ink sm:block">
                {user?.name ?? "Admin"}
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-full p-1.5 text-[#8a978e] transition hover:bg-[#f2eddf] hover:text-brand-ink"
              >
                <LogOutIcon className="size-3.5" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
