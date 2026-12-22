import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

type NavbarBrandProps = {
  className?: string
  onNavigate?: () => void
}

export function NavbarBrand({ className, onNavigate }: NavbarBrandProps) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-brand-green/15 transition-transform duration-200 group-hover:scale-[1.04] sm:size-11">
        <Image
          src="/logo.png"
          alt=""
          width={2000}
          height={2000}
          loading="eager"
          className="pointer-events-none absolute top-1/2 left-1/2 w-[200%] max-w-none -translate-x-[45.3%] -translate-y-[50.7%]"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight whitespace-nowrap text-brand-ink sm:text-[1.375rem]">
          Pick<span className="text-brand-orange">&amp;</span>
          <span className="text-brand-green">Pack</span>
        </span>
        <span className="mt-1 hidden text-[10px] font-semibold tracking-[0.16em] whitespace-nowrap text-muted-foreground uppercase xl:block">
          Fresh groceries, picked &amp; packed
        </span>
      </span>
    </Link>
  )
}
