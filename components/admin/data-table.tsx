import type * as React from "react";

import { cn } from "@/lib/utils";

import { EmptyState, ErrorState } from "./data-states";

export type DataTableColumn<T> = {
  key: string;
  header: React.ReactNode;
  className?: string;
  cell: (row: T) => React.ReactNode;
};

type DataTableProps<T> = {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  skeletonRows?: number;
  caption?: string;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  skeletonRows = 5,
  caption,
}: DataTableProps<T>) {
  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!isLoading && rows.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-[0_1px_2px_rgba(20,38,28,0.04)]">
      <div className="overflow-x-auto">
        <table
          aria-busy={isLoading}
          className="w-full min-w-[720px] border-collapse text-left text-sm"
        >
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className="border-b border-brand-border bg-[#faf8f1]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-[#7a877e] uppercase",
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                  <tr
                    key={`skeleton-${rowIndex}`}
                    className="border-b border-[#f0eadc] last:border-0"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn("px-4 py-4", column.className)}
                      >
                        <span className="block h-3 w-24 animate-pulse rounded bg-[#eee7d8]" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={getRowKey(row)}
                    className="border-b border-[#f0eadc] transition-colors last:border-0 hover:bg-[#fcfaf4]"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn("px-4 py-4 align-middle", column.className)}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
