"use client"

import Link from "next/link"
import {
  ChevronDownIcon,
  LogOutIcon,
  PackageIcon,
  ShieldIcon,
  ShoppingCartIcon,
  StoreIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react"

import { RoleBadge } from "@/components/layout/role-badge"
import { useAuth } from "@/components/providers/auth-provider"
import { useCart } from "@/components/providers/cart-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AuthUser, UserRole } from "@/lib/auth/types"
import { ROLE_LABEL_BY_ROLE, getInitials } from "@/lib/navigation"

const PROFILE_PATH_BY_ROLE: Record<UserRole, string> = {
  customer: "/profile",
  store_manager: "/store-manager/profile",
  admin: "/admin/profile",
}

type UserMenuProps = {
  user: AuthUser
}

const ROLE_ICON_BY_ROLE: Record<UserRole, LucideIcon> = {
  customer: UserRoundIcon,
  store_manager: StoreIcon,
  admin: ShieldIcon,
}

export function UserMenu({ user }: UserMenuProps) {
  const { logout } = useAuth()
  const { itemCount } = useCart()
  const initials = getInitials(user.name, user.email)
  const RoleIcon = ROLE_ICON_BY_ROLE[user.role]
  const count = Number.isFinite(itemCount)
    ? Math.max(0, Math.trunc(itemCount))
    : 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Open account menu for ${user.name}`}
        title={user.name}
        className="group inline-flex h-11 items-center gap-2 rounded-full border border-brand-border bg-card/80 pr-3 pl-1.5 text-sm font-semibold text-brand-ink shadow-sm transition-all duration-200 outline-none hover:border-brand-green/30 hover:bg-brand-green-soft focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:border-brand-green/40 aria-expanded:bg-brand-green-soft"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
        >
          {initials}
        </span>
        <span className="hidden max-w-28 truncate xl:block">{user.name}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-2xl border border-brand-border bg-popover p-2 shadow-xl ring-brand-border/70"
      >
        <DropdownMenuGroup>
          <div className="flex items-center gap-2 px-2 py-2">
            <RoleIcon aria-hidden="true" className="size-4" />
            <span className="text-sm font-semibold text-brand-ink">
              {ROLE_LABEL_BY_ROLE[user.role]}
            </span>
          </div>
          <div className="flex items-center gap-3 px-2 py-2">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-brand-ink">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
          <div className="px-2 pb-1.5">
            <RoleBadge role={user.role} />
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1.5 bg-brand-border" />
        {user.role === "customer" && (
          <DropdownMenuItem
            render={<Link href="/orders" />}
            className="min-h-10 cursor-pointer gap-2.5 rounded-xl px-2.5 text-sm font-semibold focus:bg-brand-green-soft focus:text-brand-green"
          >
            <PackageIcon aria-hidden="true" />
            My orders
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          render={<Link href="/cart" />}
          className="min-h-10 cursor-pointer gap-2.5 rounded-xl px-2.5 text-sm font-semibold focus:bg-brand-green-soft focus:text-brand-green"
        >
          <ShoppingCartIcon aria-hidden="true" />
          Cart
          {count > 0 && (
            <span className="ml-auto rounded-full bg-brand-orange-soft px-2 py-0.5 text-[11px] leading-none font-bold text-brand-orange-ink">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href={PROFILE_PATH_BY_ROLE[user.role]} />}
          className="min-h-10 cursor-pointer gap-2.5 rounded-xl px-2.5 text-sm font-semibold focus:bg-brand-green-soft focus:text-brand-green"
        >
          <UserRoundIcon aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => void logout()}
          className="min-h-10 cursor-pointer gap-2.5 rounded-xl px-2.5 text-sm font-semibold text-brand-orange-ink focus:bg-brand-orange-soft focus:text-brand-orange-ink dark:text-brand-orange"
        >
          <LogOutIcon aria-hidden="true" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
