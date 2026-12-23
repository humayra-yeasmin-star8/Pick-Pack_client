"use client";

import { ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
};

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  label = "Search",
}: SearchInputProps) {
  return (
    <label className="relative block w-full sm:max-w-xs">
      <span className="sr-only">{label}</span>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8a978e]"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-brand-border bg-white pr-9 pl-9 text-sm text-brand-ink outline-none transition placeholder:text-[#9aa79e] focus:border-brand-green focus:ring-3 focus:ring-brand-green/15"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#8a978e] transition hover:bg-[#f2eddf] hover:text-brand-ink"
        >
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </label>
  );
}

type FilterOption = {
  value: string;
  label: string;
};

type FilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  allLabel?: string;
  className?: string;
};

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = "All",
  className,
}: FilterSelectProps) {
  return (
    <label className={className}>
      <span className="sr-only">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full min-w-36 appearance-none rounded-full border border-brand-border bg-white pr-8 pl-3.5 text-xs font-semibold text-brand-ink outline-none transition focus:border-brand-green focus:ring-3 focus:ring-brand-green/15"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[#8a978e]"
        />
      </span>
    </label>
  );
}

export function ListToolbar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-[#faf8f1] p-3 sm:flex-row sm:flex-wrap sm:items-center">
      {children}
    </div>
  );
}
