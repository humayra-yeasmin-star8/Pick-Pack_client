"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

/**
 * Role consoles render their own shells, so the storefront chrome is hidden on
 * /admin and /store-manager routes. Everything else keeps Navbar/Footer.
 */
function useIsConsoleRoute(): boolean {
  const pathname = usePathname();
  return (
    (pathname?.startsWith("/admin") ?? false) ||
    (pathname?.startsWith("/store-manager") ?? false)
  );
}

export function SiteHeader() {
  return useIsConsoleRoute() ? null : <Navbar />;
}

export function SiteFooter() {
  return useIsConsoleRoute() ? null : <Footer />;
}
