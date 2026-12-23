"use client";

import * as React from "react";

import type { ApiResult } from "./api";
import type { PaginationMeta } from "./types";

export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

type Fetcher<T> = (params: {
  page: number;
  pageSize: number;
  [key: string]: string | number;
}) => Promise<ApiResult<T[]>>;

export function useAdminList<T>(
  fetcher: Fetcher<T>,
  filters: Record<string, string> = {},
  pageSize = 10,
) {
  const [page, setPage] = React.useState(1);
  const [items, setItems] = React.useState<T[]>([]);
  const [pagination, setPagination] = React.useState<
    PaginationMeta | undefined
  >();
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  const filterKey = JSON.stringify(filters);
  const previousFilterKey = React.useRef(filterKey);

  if (previousFilterKey.current !== filterKey) {
    previousFilterKey.current = filterKey;
    if (page !== 1) setPage(1);
  }

  const fetcherRef = React.useRef(fetcher);
  fetcherRef.current = fetcher;

  React.useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetcherRef
      .current({ page, pageSize, ...filters })
      .then((result) => {
        if (cancelled) return;
        setItems(result.data);
        setPagination(result.pagination);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setItems([]);
        setPagination(undefined);
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load this list. Please try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // filters is represented by filterKey to avoid refetching on new objects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filterKey, reloadToken]);

  const refresh = React.useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  return {
    items,
    pagination,
    isLoading,
    error,
    page,
    setPage,
    refresh,
  };
}
