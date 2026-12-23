import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import type { PaginationMeta } from "@/lib/admin/types";
import { formatNumber } from "@/lib/admin/format";

type PaginationProps = {
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
};

export function Pagination({
  pagination,
  onPageChange,
  isLoading = false,
}: PaginationProps) {
  if (!pagination || pagination.totalItems === 0) return null;

  const firstItem = (pagination.page - 1) * pagination.pageSize + 1;
  const lastItem = Math.min(
    pagination.page * pagination.pageSize,
    pagination.totalItems,
  );

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-xs text-[#6b7a70]">
        Showing{" "}
        <span className="font-semibold text-brand-ink">
          {formatNumber(firstItem)}–{formatNumber(lastItem)}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-brand-ink">
          {formatNumber(pagination.totalItems)}
        </span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={!pagination.hasPrevPage || isLoading}
          className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeftIcon className="size-3.5" />
          Previous
        </button>
        <span className="px-1 text-xs font-semibold text-[#5b6b60]">
          Page {pagination.page}
          {pagination.totalPages > 0 ? ` of ${pagination.totalPages}` : ""}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={!pagination.hasNextPage || isLoading}
          className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRightIcon className="size-3.5" />
        </button>
      </div>
    </nav>
  );
}
