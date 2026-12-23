import Link from "next/link"
import { BanknoteIcon, CreditCardIcon, MapPinIcon } from "lucide-react"

import { BackToTop } from "@/components/layout/back-to-top"
import { NavbarBrand } from "@/components/layout/navbar-brand"
import {
  FacebookIcon,
  InstagramIcon,
  XSocialIcon,
  YoutubeIcon,
} from "@/components/layout/social-icons"
import { FOOTER_SECTIONS, SOCIAL_LINKS } from "@/lib/navigation"

/**
 * Payment methods confirmed in MVP docs (BR-009, FR-011): Cash on Delivery
 * and SSLCommerz. Card/mobile-banking brands are intentionally not listed
 * until the SSLCommerz configuration confirms them.
 */
const PAYMENT_METHODS = [
  { label: "Cash on Delivery", icon: BanknoteIcon },
  { label: "SSLCommerz", icon: CreditCardIcon },
] as const

const SOCIAL_ICONS = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  x: XSocialIcon,
} as const

function sectionId(title: string): string {
  return `footer-${title.toLowerCase().replace(/\s+/g, "-")}`
}

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-green-dark text-brand-cream">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-72 rounded-full bg-brand-yellow-neon/10 blur-3xl sm:size-96" />
        <div className="absolute -right-24 -bottom-24 size-80 rounded-full bg-brand-orange/10 blur-3xl sm:size-[26rem]" />
        <div className="absolute inset-0 opacity-[0.05] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
      </div>
      <div
        aria-hidden="true"
        className="relative h-1 w-full bg-linear-to-r from-brand-green via-brand-yellow-neon to-brand-orange"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.55fr)_repeat(3,minmax(0,1fr))] lg:gap-x-10">
          <div className="max-w-sm">
            <NavbarBrand
              tone="inverted"
              size="large"
              showTagline={false}
            />
            <p className="mt-5 text-sm leading-7 text-brand-cream/80">
              Shop fresh groceries from trusted local stores, picked and packed
              with care.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-brand-cream/85">
              <MapPinIcon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-brand-yellow-neon"
              />
              <span>Bangladesh</span>
              <span aria-hidden="true" className="text-brand-cream/35">
                ·
              </span>
              <span>BDT ৳</span>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => {
            const headingId = sectionId(section.title)

            return (
              <nav key={section.title} aria-labelledby={headingId}>
                <h2
                  id={headingId}
                  className="text-xs font-bold tracking-[0.18em] text-brand-yellow-neon uppercase"
                >
                  {section.title}
                </h2>
                <ul className="mt-3 space-y-0.5">
                  {section.links.map((link) => (
                    <li key={`${section.title}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="group inline-flex min-h-11 items-center gap-2.5 rounded-lg py-2 text-sm font-medium text-brand-cream/80 transition-colors duration-200 outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-brand-yellow-neon/70"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full bg-brand-yellow-neon/45 transition-all duration-200 group-hover:scale-125 group-hover:bg-brand-yellow-neon"
                        />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )
          })}
        </div>

        <div className="mt-12 rounded-3xl border border-white/10 bg-black/20 px-5 py-5 backdrop-blur-sm sm:mt-16 sm:px-6">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
            <p className="text-xs leading-5 text-brand-cream/70 sm:text-sm">
              © {CURRENT_YEAR} Pick&amp;Pack. All rights reserved.
            </p>

            <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-5 xl:flex-nowrap xl:gap-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
                <span className="text-[10px] font-bold tracking-[0.16em] text-brand-cream/60 uppercase">
                  Accepted payments
                </span>
                <ul
                  aria-label="Accepted payment methods"
                  className="flex flex-wrap items-center gap-2"
                >
                  {PAYMENT_METHODS.map(({ label, icon: Icon }) => (
                    <li key={label}>
                      <Link
                        href="/"
                        aria-label={`${label} — go to Pick&Pack home`}
                        className="group inline-flex min-h-11 items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand-yellow-neon/70"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-cream px-2.5 py-1.5 text-[11px] font-bold text-brand-ink shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:shadow-md">
                          <Icon
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-brand-green"
                          />
                          {label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
                <span className="text-[10px] font-bold tracking-[0.16em] text-brand-cream/60 uppercase">
                  Follow us
                </span>
                <ul
                  aria-label="Social media"
                  className="flex flex-wrap items-center gap-2"
                >
                  {SOCIAL_LINKS.map((social) => {
                    const Icon = SOCIAL_ICONS[social.platform]

                    return (
                      <li key={social.platform}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${social.label}, opens in new tab`}
                          title={social.label}
                          className="group inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brand-cream/85 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-brand-yellow-neon/40 hover:bg-brand-yellow-neon hover:text-brand-ink focus-visible:ring-3 focus-visible:ring-brand-yellow-neon/70"
                        >
                          <Icon className="size-[18px] transition-transform duration-200 group-hover:scale-110" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>

            <BackToTop className="self-end xl:self-auto" />
          </div>
        </div>
      </div>
    </footer>
  )
}
