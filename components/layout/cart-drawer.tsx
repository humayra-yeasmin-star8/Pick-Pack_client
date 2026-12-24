"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowRightIcon,
  LogInIcon,
  ShoppingBasketIcon,
  ShoppingCartIcon,
  StoreIcon,
  XIcon,
} from "lucide-react"

import { useAuth } from "@/components/providers/auth-provider"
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
import { formatBdt, groupCartItemsByStore } from "@/lib/cart/cart"
import { cn } from "@/lib/utils"
import { ChevronUpIcon, ChevronDownIcon } from "lucide-react"

type CartDrawerProps = {
  className?: string
}

export function CartDrawer({ className }: CartDrawerProps) {
  const pathname = usePathname()
  const { items, itemCount } = useCart()
  const { user } = useAuth()

  // Close the drawer automatically when the route changes without an
  // effect-driven state update.
  const [drawerState, setDrawerState] = React.useState({
    open: false,
    pathname,
  })
  const open = drawerState.open && drawerState.pathname === pathname
  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setDrawerState({ open: nextOpen, pathname })
    },
    [pathname]
  )

  const count = Number.isFinite(itemCount)
    ? Math.max(0, Math.trunc(itemCount))
    : 0
  const badgeLabel = count > 99 ? "99+" : String(count)
  const ariaLabel =
    count > 0
      ? `Cart, ${count} ${count === 1 ? "item" : "items"}`
      : "Cart, empty"

  const groups = React.useMemo(() => groupCartItemsByStore(items), [items])
  const estimatedTotal = React.useMemo(
    () => groups.reduce((total, group) => total + group.subtotal, 0),
    [groups]
  )
  const storeCount = groups.length

  // Render item row for a single cart item with quantity controls
  function ItemRow({ item }: { item: CartItem }) {
    const handleIncrement = React.useCallback(
      async () => {
        const success = await useCart().updateQuantity(item.id, item.quantity + 1)
        if (!success) {
          // Could show error toast here
        }
      },
      [item.id]
    )

    const handleDecrement = React.useCallback(
      async () => {
        if (item.quantity <= 1) {
          const success = await useCart().removeItem(item.id)
          if (!success) {
            // Could show error toast here
          }
          return
        }
        const success = await useCart().updateQuantity(item.id, item.quantity - 1)
        if (!success) {
          // Could show error toast here
        }
      },
      [item.id]
    )

    return (
      <li
        key={item.id}
        className="flex items-start gap-3 px-3.5 py-3"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow-soft text-brand-ink"
        >
          <ShoppingBasketIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-brand-ink">
            {item.name}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.storeName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDecrement}
            className={cn(
              "rounded-xl border px-2.5 py-1.5 text-[11px] font-bold text-danger hover:bg-red-50 hover:text-red-600 transition-colors",
              "size-10"
            )}
            disabled={item.quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="min-w-[40px] text-center font-semibold text-brand-ink">
            {item.quantity}
          </span>
          <button
            onClick={handleIncrement}
            className={cn(
              "rounded-xl border px-2.5 py-1.5 text-[11px] font-bold text-success hover:bg-green-50 hover:text-green-600 transition-colors",
              "size-10"
            )}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <p className="shrink-0 text-sm font-bold text-brand-ink">
          {formatBdt(item.unitPrice * item.quantity)}
        </p>
        <button
          onClick={() => useCart().removeItem(item.id)}
          className={cn(
            "rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-danger hover:bg-red-100 hover:text-red-600 transition-colors",
            "size-4"
          )}
          aria-label="Remove item"
        >
          <XIcon className="size-3" aria-hidden="true" />
        </button>
      </li>
    )
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger
        aria-label={ariaLabel}
        title={ariaLabel}
        className={cn(
          "group relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-brand-brand bg-card/80 text-brand-ink shadow-sm transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-brand-green/30 hover:bg-brand-green-soft hover:text-brand-green focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:-translate-y-0.5 aria-expanded:border-brand-green/40 aria-expanded:bg-brand-green-soft aria-expanded:text-brand-green",
          className
        )}
      >
        <ShoppingCartIcon
          className="size-5 transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange-strong px-1 text-[11px] leading-none font-bold text-white shadow-sm ring-2 ring-brand-cream"
          >
            {badgeLabel}
          </span>
        )}
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[min(92vw,27rem)] gap-0 border-l border-brand-brand bg-brand-cream p-0 text-brand-ink data-[side=right]:w-[min(92vw,27rem)] data-[side=right]:sm:max-w-[27rem]"
      >
        <SheetHeader className="flex flex-row items-center justify-between gap-3 border-b border-brand-border/80 px-4 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm"
            >
              <ShoppingCartIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <SheetTitle className="text-base font-extrabold text-brand-ink">
                Your cart
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {count > 0
                  ? `${count} ${count === 1 ? "item" : "items"}${
                      storeCount > 1
                        ? ` from ${storeCount} stores`
                        : storeCount === 1
                          ? " from 1 store"
                          : ""
                    }`
                  : "No items yet"}
              </SheetDescription>
            </div>
          </div>
          <SheetClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close cart"
                className="size-11 shrink-0 rounded-full text-brand-ink hover:bg-brand-green-soft hover:text-brand-green"
              />
            }
          >
            <XIcon className="size-5" aria-hidden="true" />
          </SheetClose>
        </SheetHeader>

        {groups.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <span
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green"
            >
              <ShoppingBasketIcon className="size-8" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-brand-ink">
              Your cart is empty
            </h2>
            <p className="mt-1.5 max-w-xs text-sm leading-6 text-muted-foreground">
              Products you add from your store will show up here, grouped by
              shop.
            </p>
            <SheetClose
              render={<Link href="/shop" />}
              nativeButton={false}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-5 h-11 rounded-full px-5 text-sm font-semibold shadow-sm shadow-brand-green/20"
              )}
            >
              <ShoppingBasketIcon className="size-4" aria-hidden="true" />
              Start shopping
            </SheetClose>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
            <div className="space-y-4">
              {groups.map((group) => (
                <section
                  key={group.storeId}
                  aria-label={`Items from ${group.storeName}`}
                  className="overflow-hidden rounded-2xl border border-brand-border bg-card shadow-sm"
                >
                  <div className="flex items-center gap-2.5 border-b border-brand-border/70 bg-brand-green-soft/60 px-3.5 py-2.5">
                    <StoreIcon
                      className="size-4 shrink-0 text-brand-green"
                      aria-hidden="true"
                    />
                    <h3 className="min-w-0 flex-1 truncate text-sm font-bold text-brand-ink">
                      {group.storeName}
                    </h3>
                    <span className="shrink-0 rounded-full bg-card px-2.5 py-1 text-[11px] leading-none font-bold text-muted-foreground">
                      {group.itemCount}{" "}
                      {group.itemCount === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <ul className="divide-y divide-brand-border/70">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-3 px-3.5 py-3"
                      >
                        <span
                          aria-hidden="true"
                          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow-soft text-brand-ink"
                        >
                          <ShoppingBasketIcon className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-brand-ink">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatBdt(item.unitPrice)} × {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => useCart().updateQuantity(item.id, item.quantity + 1)}
                            className={cn(
                              "rounded-xl border px-2.5 py-1.5 text-[11px] font-bold text-success hover:bg-green-50 hover:text-green-600 transition-colors",
                              "size-10"
                            )}
                            aria-label="Increase quantity"
                            disabled={item.quantity >= 99}
                          >
                            +
                          </button>
                          <span className="min-w-[40px] text-center font-semibold text-brand-ink">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => useCart().updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                            className={cn(
                              "rounded-xl border px-2.5 py-1.5 text-[11px] font-bold text-danger hover:bg-red-50 hover:text-red-600 transition-colors",
                              "size-10"
                            )}
                            aria-label="Decrease quantity"
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-brand-ink">
                          {formatBdt(item.unitPrice * item.quantity)}
                        </p>
                        <button
                          onClick={() => useCart().removeItem(item.id)}
                          className={cn(
                            "rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-danger hover:bg-red-100 hover:text-red-600 transition-colors",
                            "size-4"
                          )}
                          aria-label="Remove item"
                        >
                          <XIcon className="size-3" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        )}

        {groups.length > 0 && (
          <div className="mt-auto space-y-3 border-t border-brand-border/80 bg-card/70 px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-muted-foreground">
                Estimated total
              </span>
              <span className="text-base font-extrabold text-brand-ink">
                {formatBdt(estimatedTotal)}
              </span>
            </div>
            <p className="text-[11px] leading-4 text-muted-foreground">
              Final prices, discounts, and stock are confirmed at checkout.
            </p>
            {user ? (
              <SheetClose
                render={<Link href="/cart" />}
                nativeButton={false}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full justify-center gap-2 rounded-2xl px-4 text-base font-semibold shadow-sm shadow-brand-green/20"
                )}
              >
                View full cart
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </SheetClose>
            ) : (
              <SheetClose
                render={<Link href="/login" />}
                nativeButton={false}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full justify-center gap-2 rounded-2xl px-4 text-base font-semibold shadow-sm shadow-brand-green/20"
                )}
              >
                <LogInIcon className="size-5" aria-hidden="true" />
                Login to view cart
              </SheetClose>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
