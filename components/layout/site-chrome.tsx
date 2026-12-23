"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

/**
 * The admin console renders its own shell, so the storefront chrome is hidden
 * on /admin routes. Everything else keeps the public Navbar/Footer.
 */
function useIsAdminRoute(): boolean {
  const pathname = usePathname();
  return pathname?.startsWith("/admin") ?? false;
}

export function SiteHeader() {
  return useIsAdminRoute() ? null : <Navbar />;
}

export function SiteFooter() {
  return useIsAdminRoute() ? null : <Footer />;
}
