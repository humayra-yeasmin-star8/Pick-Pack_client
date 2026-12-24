"use client"

import * as React from "react"

export const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Newest first",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  {
    value: "price-asc",
    label: "Price: low to high",
    sortBy: "price",
    sortOrder: "asc",
  },
  {
    value: "price-desc",
    label: "Price: high to low",
    sortBy: "price",
    sortOrder: "desc",
  },
  {
    value: "rating",
    label: "Top rated",
    sortBy: "rating",
    sortOrder: "desc",
  },
  { value: "name", label: "Name: A to Z", sortBy: "name", sortOrder: "asc" },
] as const

/** Only offered while searching, where it is the default. */
export const BEST_MATCH = {
  value: "best-match",
  label: "Best match",
  sortBy: undefined,
  sortOrder: undefined,
} as const

type FilterValues = {
  minPrice: string
  maxPrice: string
  inStock: boolean
  sort: string
}

type ShopFiltersProps = FilterValues & {
  searching: boolean
  /** Receives only what changed; an empty string clears that filter. */
  onChange: (next: Record<string, string>) => void
}

const FIELD_CLASS =
  "h-10 rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-ink outline-none focus:border-brand-green/40 focus:ring-3 focus:ring-ring/50"

export function ShopFilters({
  minPrice,
  maxPrice,
  inStock,
  sort,
  searching,
  onChange,
}: ShopFiltersProps) {
  const sortOptions = searching ? [BEST_MATCH, ...SORT_OPTIONS] : SORT_OPTIONS
  const [error, setError] = React.useState<string | null>(null)

  function applyPrice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const min = String(form.get("minPrice") ?? "")
    const max = String(form.get("maxPrice") ?? "")
    if (min && max && Number(min) > Number(max)) {
      setError("The minimum price must not be higher than the maximum.")
      return
    }
    setError(null)
    onChange({ minPrice: min, maxPrice: max })
  }

  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <form
        // Reset the inputs when the price filter changes elsewhere (e.g. Clear).
        key={`${minPrice}-${maxPrice}`}
        onSubmit={applyPrice}
        className="flex flex-wrap items-end gap-2"
      >
        <label className="text-xs font-semibold text-brand-ink">
          <span className="mb-1.5 block">Min price (BDT)</span>
          <input
            name="minPrice"
            type="number"
            min={0}
            step="any"
            defaultValue={minPrice}
            placeholder="0"
            className={`${FIELD_CLASS} w-24`}
          />
        </label>
        <label className="text-xs font-semibold text-brand-ink">
          <span className="mb-1.5 block">Max price (BDT)</span>
          <input
            name="maxPrice"
            type="number"
            min={0}
            step="any"
            defaultValue={maxPrice}
            placeholder="Any"
            className={`${FIELD_CLASS} w-24`}
          />
        </label>
        <button
          type="submit"
          className="h-10 rounded-xl bg-brand-green px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark"
        >
          Apply
        </button>
      </form>

      <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-brand-ink">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(event) =>
            onChange({ inStock: event.target.checked ? "true" : "" })
          }
          className="size-4 accent-brand-green"
        />
        In stock only
      </label>

      <label className="text-xs font-semibold text-brand-ink">
        <span className="mb-1.5 block">Sort by</span>
        <select
          value={sort}
          onChange={(event) => onChange({ sort: event.target.value })}
          className={FIELD_CLASS}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {error ? (
        <p role="alert" className="basis-full text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  )
}
