"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { BadgePercentIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type SaleMessage = {
  id: string
  product: string
  offer: string
}

/**
 * Static placeholder sale messages until the product catalog/offers API is
 * available. Pass `messages` from real catalog data once it exists.
 */
export const PLACEHOLDER_SALE_MESSAGES: readonly SaleMessage[] = [
  { id: "mangoes", product: "Fresh mangoes", offer: "save ৳40 today" },
  { id: "rice", product: "Miniket rice 5kg", offer: "10% off" },
  { id: "eggs", product: "Farm eggs (12 pcs)", offer: "buy 1 get 1" },
  { id: "milk", product: "Fresh milk 1L", offer: "save ৳15" },
  { id: "oil", product: "Bottled mustard oil", offer: "15% off" },
]

type SaleTickerProps = {
  messages?: readonly SaleMessage[]
  intervalMs?: number
  className?: string
}

export function SaleTicker({
  messages = PLACEHOLDER_SALE_MESSAGES,
  intervalMs = 4500,
  className,
}: SaleTickerProps) {
  const prefersReducedMotion = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const count = messages.length
  const activeIndex = count > 0 ? index % count : 0

  React.useEffect(() => {
    if (count <= 1 || paused || prefersReducedMotion) {
      return
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count)
    }, intervalMs)

    return () => window.clearInterval(timer)
  }, [count, intervalMs, paused, prefersReducedMotion])

  if (count === 0) {
    return null
  }

  const message = messages[activeIndex]
  const label = `${message.product} — ${message.offer}`

  return (
    <div
      role="group"
      aria-label="Current sale"
      title={label}
      className={cn(
        "flex min-w-0 items-center justify-center gap-1.5 overflow-hidden text-xs",
        className
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <BadgePercentIcon
        aria-hidden="true"
        className="size-3.5 shrink-0 text-brand-yellow-neon"
      />
      <span className="relative flex h-5 min-w-0 flex-1 items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={message.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: "easeOut" }
            }
            className="block max-w-full truncate leading-none"
          >
            <span className="font-semibold text-white">{message.product}</span>
            <span aria-hidden="true" className="mx-1.5 text-white/50">
              ·
            </span>{" "}
            <span className="font-bold text-brand-yellow-neon">
              {message.offer}
            </span>
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  )
}
