"use client"

import { ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type BackToTopProps = {
  className?: string
}

export function BackToTop({ className }: BackToTopProps) {
  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "group inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-yellow-neon text-brand-ink shadow-lg shadow-black/25 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-brand-cream focus-visible:ring-3 focus-visible:ring-brand-cream/80",
        className
      )}
    >
      <ArrowUpIcon
        aria-hidden="true"
        className="size-5 transition-transform duration-200 group-hover:-translate-y-0.5"
      />
    </button>
  )
}
