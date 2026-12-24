"use client"

import * as React from "react"
import Link from "next/link"
import {
  LayoutDashboardIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  ShoppingCartIcon,
  UserPlusIcon,
  UserRoundIcon,
  XIcon,
} from "lucide-react"

import { NavbarBrand } from "@/components/layout/navbar-brand"
import { RoleBadge } from "@/components/layout/role-badge"
import { useCart } from "@/components/providers/cart-provider"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { AuthUser } from "@/lib/auth/types"
import {
  COLLECTIONS,
  NAV_ITEMS,
  PROFILE_PATH_BY_ROLE,
  getInitials,
  isNavItemActive,
  isRouteActive,
} from "@/lib/navigation"
import { cn } from "@/lib/utils"

type MobileNavProps = {
  pathname: string
  user: AuthUser | null
  dashboardHref: string | null
  onLogout: () => Promise<void>
}

export function MobileNav({
  pathname,
  user,
  dashboardHref,
  onLogout,
}: MobileNavProps) {
  const { itemCount } = useCart()
  const count = Number.isFinite(itemCount)
    ? Math.max(0, Math.trunc(itemCount))
    : 0

  // Track which route the drawer was opened on so a pathname change closes it
  // without an effect-driven state update.
  const [navState, setNavState] = React.useState({ open: false, pathname })
  const open = navState.open && navState.pathname === pathname

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setNavState({ open: nextOpen, pathname })
    },
    [pathname]
  )

  const closeDrawer = React.useCallback(() => {
    setNavState({ open: false, pathname })
  }, [pathname])

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger
        aria-label="Open navigation menu"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-card/80 text-brand-ink shadow-sm transition-all duration-200 outline-none hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:border-brand-green/40 aria-expanded:bg-brand-green-soft lg:hidden"
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[min(90vw,24rem)] gap-0 border-l border-brand-border bg-brand-cream p-0 text-brand-ink data-[side=right]:w-[min(90vw,24rem)] data-[side=right]:sm:max-w-[24rem]"
      >
        <SheetHeader className="flex flex-row items-center justify-between gap-3 border-b border-brand-border/80 px-4 py-3">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SheetDescription className="sr-only">
            Browse Pick&amp;Pack and manage your account.
          </SheetDescription>
          <NavbarBrand className="min-w-0" onNavigate={closeDrawer} />
          <SheetClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                className="size-11 shrink-0 rounded-full text-brand-ink hover:bg-brand-green-soft hover:text-brand-green"
              />
            }
          >
            <XIcon className="size-5" aria-hidden="true" />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
          <nav aria-label="Mobile primary" className="flex flex-col gap-1.5">
            <p className="px-3 pb-1 text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Explore
            </p>
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(pathname, item)
              const Icon = item.icon

              return (
                <SheetClose
                  key={item.href}
                  render={<Link href={item.href} />}
                  nativeButton={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-base font-semibold transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "bg-brand-green-dark text-white shadow-sm"
                      : "text-brand-ink/85 hover:bg-brand-yellow-neon/25 hover:text-brand-ink"
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-5 shrink-0",
                      active ? "" : "text-muted-foreground"
                    )}
                  />
                  {item.label}
                </SheetClose>
              )
            })}
          </nav>

          <div className="mt-4 space-y-1.5">
            <p className="px-3 pb-0.5 text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Shop by collection
            </p>
            <div className="rounded-2xl border border-brand-border bg-card p-1.5 shadow-sm">
              {COLLECTIONS.map((collection) => (
                <SheetClose
                  key={collection.slug}
                  render={<Link href={collection.href} />}
                  nativeButton={false}
                  className="flex min-h-11 w-full items-center rounded-xl px-3 text-sm font-semibold text-brand-ink transition-colors duration-200 outline-none hover:bg-brand-green-soft focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {collection.label}
                </SheetClose>
              ))}
            </div>
          </div>

          <div aria-hidden="true" className="my-5 h-px bg-brand-border/80" />

          {user && dashboardHref ? (
            <div className="space-y-2.5">
              <p className="px-1 pb-0.5 text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Account
              </p>
              <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-card p-3 shadow-sm">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
                >
                  {getInitials(user.name, user.email)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-brand-ink">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <RoleBadge role={user.role} />
              </div>

              <SheetClose
                render={<Link href={dashboardHref} />}
                nativeButton={false}
                aria-current={
                  isRouteActive(pathname, dashboardHref) ? "page" : undefined
                }
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full justify-start gap-3 rounded-2xl px-4 text-base font-semibold shadow-sm"
                )}
              >
                <LayoutDashboardIcon className="size-5" aria-hidden="true" />
                Dashboard
              </SheetClose>

              {user.role === "customer" && (
                <SheetClose
                  render={<Link href="/cart" />}
                  nativeButton={false}
                  aria-current={
                    isRouteActive(pathname, "/cart") ? "page" : undefined
                  }
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 w-full justify-start gap-3 rounded-2xl border-brand-border bg-card px-4 text-base font-semibold text-brand-ink hover:bg-brand-green-soft hover:text-brand-green",
                    isRouteActive(pathname, "/cart") &&
                      "border-brand-green/40 bg-brand-green-soft text-brand-green"
                  )}
                >
                  <ShoppingCartIcon className="size-5" aria-hidden="true" />
                  Cart
                  {count > 0 && (
                    <span className="ml-auto rounded-full bg-brand-orange-soft px-2.5 py-1 text-xs leading-none font-bold text-brand-orange-ink">
                      {count > 99 ? "99+" : count}
                    </span>
                  )}
                </SheetClose>
              )}

              <SheetClose
                render={<Link href={PROFILE_PATH_BY_ROLE[user.role]} />}
                nativeButton={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 w-full justify-start gap-3 rounded-2xl border-brand-border bg-card px-4 text-base font-semibold text-brand-ink hover:bg-brand-green-soft hover:text-brand-green"
                )}
              >
                <UserRoundIcon className="size-5" aria-hidden="true" />
                Profile
              </SheetClose>

              <SheetClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-12 w-full justify-start gap-3 rounded-2xl border-brand-orange/30 bg-brand-orange-soft px-4 text-base font-semibold text-brand-orange-ink shadow-none hover:bg-brand-orange-soft/70 hover:text-brand-orange-ink"
                  />
                }
                onClick={() => void onLogout()}
              >
                <LogOutIcon className="size-5" aria-hidden="true" />
                Logout
              </SheetClose>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="px-1 pb-0.5 text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Account
              </p>
              <SheetClose
                render={<Link href="/login" />}
                nativeButton={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 w-full justify-center gap-2.5 rounded-2xl border-brand-border bg-card px-4 text-base font-semibold text-brand-ink hover:bg-brand-green-soft hover:text-brand-green"
                )}
              >
                <LogInIcon className="size-5" aria-hidden="true" />
                Login
              </SheetClose>
              <SheetClose
                render={<Link href="/register" />}
                nativeButton={false}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full justify-center gap-2.5 rounded-2xl px-4 text-base font-semibold shadow-sm shadow-brand-green/20"
                )}
              >
                <UserPlusIcon className="size-5" aria-hidden="true" />
                Register
              </SheetClose>
            </div>
          )}

          <p className="mt-auto px-1 pt-8 text-xs leading-5 text-muted-foreground">
            Fresh groceries from trusted local stores, picked and packed with
            care.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
