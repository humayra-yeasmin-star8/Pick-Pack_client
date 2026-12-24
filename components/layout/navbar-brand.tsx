import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

type NavbarBrandProps = {
  className?: string
  onNavigate?: () => void
  /** Use light wordmark colors on dark surfaces such as the footer. */
  tone?: "default" | "inverted"
  size?: "default" | "large"
  showTagline?: boolean
}

/** The logo has wide margins, so it is enlarged inside a cropped, relative box. */
export function LogoImage() {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={2000}
      height={2000}
      loading="eager"
      className="pointer-events-none absolute top-1/2 left-1/2 w-[200%] max-w-none -translate-x-[45.3%] -translate-y-[50.7%]"
    />
  )
}

export function NavbarBrand({
  className,
  onNavigate,
  tone = "default",
  size = "default",
  showTagline = true,
}: NavbarBrandProps) {
  const inverted = tone === "inverted"
  const large = size === "large"

  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-2xl outline-none focus-visible:ring-3",
        inverted
          ? "focus-visible:ring-brand-yellow-neon/70"
          : "focus-visible:ring-ring/50",
        className
      )}
    >
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm transition-transform duration-200 group-hover:scale-[1.04]",
          large ? "size-12" : "size-10 sm:size-11",
          inverted ? "ring-1 ring-white/20" : "ring-1 ring-brand-green/15"
        )}
      >
        <LogoImage />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight whitespace-nowrap",
            large ? "text-2xl" : "text-xl sm:text-[1.375rem]",
            inverted ? "text-brand-cream" : "text-brand-ink"
          )}
        >
          Pick
          <span
            className={inverted ? "text-brand-yellow" : "text-brand-orange"}
          >
            &amp;
          </span>
          <span
            className={
              inverted ? "text-brand-yellow-neon" : "text-brand-green"
            }
          >
            Pack
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 hidden text-[10px] font-semibold tracking-[0.16em] whitespace-nowrap uppercase xl:block",
              inverted ? "text-brand-cream/70" : "text-muted-foreground"
            )}
          >
            Fresh groceries, picked &amp; packed
          </span>
        )}
      </span>
    </Link>
  )
}
