"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
    setError(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return

    setIsSearching(true)
    setError(null)

    try {
      if (onSubmit) {
        onSubmit(trimmed)
      } else {
        // Default: navigate to shop page with search query
        router.push(`/shop?q=${encodeURIComponent(trimmed)}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed")
    } finally {
      setIsSearching(false)
    }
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
          className="h-12 w-full rounded-2xl border border-brand-border bg-brand-cream/40 py-3 pr-28 pl-12 text-sm text-brand-ink shadow-sm outline-none transition-all duration-200 placeholder:text-muted-foreground/80 hover:border-brand-green/30 focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"
          disabled={isSearching}
        />
        {isSearching && (
          <div className="absolute top-1/2 right-2 flex size-4 items-center justify-center">
            <svg
              className="size-4 animate-spin text-brand-green"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="currentColor"
                fill="none"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12l4 8 8-3.95a8 8 0 01-.91 7.07l-6.29 6.29a8 8 0 01-1.06-1.06l6.29-6.29a8 8 0 01-.91-7.07L4 12z"
              />
            </svg>
          </div>
        )}
        {error && (
          <div
            className="absolute top-1/2 right-2 size-4 -translate-y-1/2 text-red-500"
            aria-live="polite"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
              <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2" />
              <line x1="9" y1="15" x2="15" y2="9" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
        )}
        <Button
          type="submit"
          disabled={isSearching || !value.trim()}
          className="absolute top-1/2 right-2 h-9 -translate-y-1/2 rounded-xl px-4 text-sm font-bold transition-colors hover:bg-brand-green/30"
        >
          {isSearching ? (
            <svg
              className="size-4 animate-spin"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                fill="none"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12l4 8 8-3.95a8 8 0 01-.91 7.07l-6.29 6.29a8 8 0 01-1.06-1.06l6.29 6.29a8 8 0 01-.91-7.07L4 12z"
              />
            </svg>
          ) : "Search"}
        </Button>
      </div>
    </form>
  )
}