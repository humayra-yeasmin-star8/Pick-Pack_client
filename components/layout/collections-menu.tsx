"use client"

import Link from "next/link"
import { ChevronDownIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { COLLECTIONS } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type CollectionsMenuProps = {
  active?: boolean
}

export function CollectionsMenu({ active = false }: CollectionsMenuProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        openOnHover
        delay={100}
        closeDelay={150}
        className={cn(
          "group inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 xl:px-4",
          active
            ? "bg-brand-green-dark text-white shadow-sm"
            : "text-brand-ink/80 hover:bg-brand-yellow-neon/35 hover:text-brand-ink data-popup-open:bg-brand-green-soft data-popup-open:text-brand-green"
        )}
      >
        Collections
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-200 group-aria-expanded:rotate-180",
            active ? "" : "text-muted-foreground"
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        sideOffset={10}
        className="w-56 rounded-2xl border border-brand-border bg-popover p-1.5 shadow-xl ring-brand-border/70"
      >
        <DropdownMenuGroup>
          {COLLECTIONS.map((collection) => (
            <DropdownMenuItem
              key={collection.slug}
              render={<Link href={collection.href} />}
              className="min-h-10 cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold focus:bg-brand-green-soft focus:text-brand-green"
            >
              {collection.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
