"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type NavbarSearchProps = {
  className?: string;
};

export function NavbarSearch({ className }: NavbarSearchProps) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    if (!query) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  }

  return (
    <form
      role="search"
      aria-label="Search products"
      onSubmit={handleSubmit}
      className={cn("relative", className)}
    >
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search in Pick&Pack"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-brand-border bg-card/80 py-2 pr-4 pl-10 text-sm text-brand-ink shadow-sm outline-none transition-all duration-200 placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
      />
    </form>
  );
}
