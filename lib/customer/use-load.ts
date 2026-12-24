"use client"

import * as React from "react"

type LoadResult<T> = { key: string; data: T | null; error: string | null }

/**
 * Loads data for a page and reloads it whenever `key` changes. The latest
 * result stays on screen while the same key is being refreshed.
 */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [result, setResult] = React.useState<LoadResult<T> | null>(null)
  const [reloadToken, setReloadToken] = React.useState(0)

  React.useEffect(() => {
    let active = true
    load().then(
      (data) => active && setResult({ key, data, error: null }),
      (error: unknown) =>
        active &&
        setResult({
          key,
          data: null,
          error:
            error instanceof Error ? error.message : "Something went wrong.",
        })
    )
    return () => {
      active = false
    }
    // `key` identifies what `load` fetches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reloadToken])

  const current = result?.key === key ? result : null
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    isLoading: current === null,
    reload: React.useCallback(() => setReloadToken((token) => token + 1), []),
    setData: (data: T) => setResult({ key, data, error: null }),
  }
}
