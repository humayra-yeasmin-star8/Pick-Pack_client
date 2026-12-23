"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { GlobeIcon } from "lucide-react"

import { SaleTicker } from "@/components/layout/sale-ticker"
import { fetchActiveDiscounts, type SaleMessage } from "@/lib/discounts"
import { UTILITY_NAV_ITEMS, isNavItemActive } from "@/lib/navigation"
import { cn } from "@/lib/utils"

const BREAKPOINT_VISIBILITY = {
  sm: "hidden sm:inline-flex",
  md: "hidden md:inline-flex",
} as const

export function UtilityBar() {
  const pathname = usePathname()
  const [saleMessages, setSaleMessages] = React.useState<
    readonly SaleMessage[]
  >([])

  React.useEffect(() => {
    const controller = new AbortController()

    fetchActiveDiscounts(controller.signal)
      .then((messages) => {
        setSaleMessages(messages)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }

        console.error("Failed to load active discounts", error)
      })

    return () => controller.abort()
  }, [])

  return (
    <div className="border-b border-white/10 bg-brand-green-dark text-white">
      <div className="mx-auto flex h-9 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:grid lg:h-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)_minmax(0,1fr)] lg:gap-4 lg:px-8">
        <nav
          aria-label="Utility"
          className="flex shrink-0 items-center gap-3 lg:justify-self-start"
        >
          {UTILITY_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item)
            const Icon = item.icon

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "items-center gap-1.5 rounded-full text-xs font-semibold transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow-neon/80",
                  item.minBreakpoint
                    ? BREAKPOINT_VISIBILITY[item.minBreakpoint]
                    : "inline-flex",
                  active
                    ? "text-brand-yellow-neon"
                    : "text-white/85 hover:text-white"
                )}
              >
                {Icon && (
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 shrink-0",
                      item.href === "/ai-assistant" && !active
                        ? "text-brand-yellow-neon"
                        : undefined
                    )}
                  />
                )}
                {item.label}
              </Link>
            )
          })}
        </nav>

        <SaleTicker
          messages={saleMessages}
          className="min-w-0 flex-1 lg:w-full lg:justify-self-center"
        />

        <div className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-white/85 lg:flex lg:justify-self-end">
          <GlobeIcon aria-hidden="true" className="size-3.5 text-white/70" />
          <span>Bangladesh</span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span className="font-semibold text-white">BDT ৳</span>
        </div>
      </div>
    </div>
  )
}
