"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export interface SearchBarProps {
  /** Initial search value */
  initialValue?: string
  /** Called when the user submits a search */
  onSubmit?: (value: string) => void
  /** Optional placeholder text */
  placeholder?: string
}

/**
 * Reusable search bar component.
 *
 * Renders a search form with an input and a submit button.
 * On form submit, it navigates to /shop?q={value} using next/navigation router.
 * The caller can also provide an onSubmit handler for custom behavior.
 */
export function SearchBar({
  initialValue = "",
  onSubmit,
  placeholder = "Search for products, categories, or stores...",
}: SearchBarProps) {
  const router = useRouter()
  const [value, setValue] = useState(initialValue)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return

    if (onSubmit) onSubmit(trimmed)
    else router.push(`/shop?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md"
      role="search"
      aria-label="Search products"
    >
      <label htmlFor="search-input" className="sr-only">
        Search products
      </label>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="search-input"
          type="search"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete="off"
          className="h-12 w-full rounded-full border border-brand-border bg-brand-cream/40 py-3 pr-28 pl-12 text-sm text-brand-ink shadow-sm transition-all duration-200 outline-none placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
        />
        <Button
          type="submit"
          disabled={!value.trim()}
          className="absolute top-1/2 right-1.5 h-9 -translate-y-1/2 px-4"
        >
          Search
        </Button>
      </div>
    </form>
  )
}
