"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboardIcon } from "lucide-react"

import { CartDrawer } from "@/components/layout/cart-drawer"
import { CollectionsMenu } from "@/components/layout/collections-menu"
import { MobileNav } from "@/components/layout/mobile-nav"
import { NavbarBrand } from "@/components/layout/navbar-brand"
import { NavbarSearch } from "@/components/layout/navbar-search"
import { UserMenu } from "@/components/layout/user-menu"
import { UtilityBar } from "@/components/layout/utility-bar"
import { useAuth } from "@/components/providers/auth-provider"
import { buttonVariants } from "@/components/ui/button"
import {
  DASHBOARD_PATH_BY_ROLE,
  NAV_ITEMS,
  isNavItemActive,
  isRouteActive,
} from "@/lib/navigation"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const dashboardHref = user ? DASHBOARD_PATH_BY_ROLE[user.role] : null
  const dashboardActive = dashboardHref
    ? isRouteActive(pathname, dashboardHref)
    : false

  return (
    <header className="sticky top-0 z-40 w-full">
      <UtilityBar />
      <div
        aria-hidden="true"
        className="h-1 w-full bg-linear-to-r from-brand-green via-brand-yellow-neon to-brand-orange shadow-[0_0_16px_#e6ff0099]"
      />
      <div className="border-b border-brand-border/80 bg-brand-cream/90 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-8 lg:px-8">
          <div className="flex min-w-0 items-center justify-start">
            <MobileNav
              pathname={pathname}
              user={user}
              dashboardHref={dashboardHref}
              onLogout={logout}
            />

            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 lg:flex"
            >
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(pathname, item)

                if (item.menu === "collections") {
                  return <CollectionsMenu key={item.href} active={active} />
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 xl:px-4",
                      active
                        ? "bg-brand-green-dark text-white shadow-sm"
                        : "text-brand-ink/80 hover:bg-brand-yellow-neon/35 hover:text-brand-ink"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <NavbarBrand className="justify-self-center" />

          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-2.5 lg:gap-3">
            <NavbarSearch className="hidden w-full max-w-[240px] md:block xl:max-w-[300px]" />
            <CartDrawer />

            {user ? (
              <>
                <Link
                  href={DASHBOARD_PATH_BY_ROLE[user.role]}
                  aria-current={dashboardActive ? "page" : undefined}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "hidden h-11 items-center gap-2 rounded-full border-brand-border bg-card/80 px-4 text-sm font-semibold text-brand-ink shadow-sm transition-all duration-200 hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green lg:inline-flex",
                    dashboardActive &&
                      "border-brand-green/40 bg-brand-green-soft text-brand-green"
                  )}
                >
                  <LayoutDashboardIcon className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <div className="hidden lg:block">
                  <UserMenu user={user} />
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-full border-2 border-brand-ink bg-transparent px-4 text-sm font-semibold text-brand-ink hover:bg-blue-200 hover:text-black"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 rounded-full px-5 text-sm font-semibold shadow-sm shadow-brand-green/20 transition-transform duration-200 hover:-translate-y-0.5"
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-brand-border/60 px-4 py-2.5 md:hidden">
          <div className="mx-auto max-w-7xl">
            <NavbarSearch />
          </div>
        </div>
      </div>
    </header>
  )
}
