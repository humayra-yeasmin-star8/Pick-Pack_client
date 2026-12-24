import type { CartItem, CartStoreGroup } from "@/lib/cart/types"

const DEFAULT_API_URL = "http://localhost:5000"

function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/$/, "")
}

interface CartResponse {
  success: boolean
  data?: {
    items: CartItem[]
    storeId?: string
    storeName?: string
  }
  error?: { code: string; message: string }
  meta?: { requestId: string; timestamp: string }
}

async function cartFetch<T>(path: string): Promise<{ data: T; error?: { code: string; message: string } }> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    credentials: "include",
    cache: "no-store",
  })

  if (!response.ok) {
    const text = await response.text()
    return { data: {} as T, error: { code: `${response.status}`, message: text } }
  }

  const result = (await response.json()) as CartResponse
  if (!result.success) {
    return { data: {} as T, error: result.error ?? { code: "REQUEST_FAILED", message: "Cart request failed" } }
  }

  return { data: result.data as T, error: undefined }
}

/**
 * Generic helper that extracts the data payload from a cart API response,
 * handling both the `{ success, data }` wrapper and raw item arrays.
 */
function extractCartItems(response: any): { items: CartItem[]; storeId?: string; storeName?: string } {
  if (response && response.data && Array.isArray(response.data.items)) {
    return {
      items: response.data.items,
      storeId: response.data.storeId,
      storeName: response.data.storeName,
    }
  }
  if (Array.isArray(response)) {
    return { items: response, storeId: undefined, storeName: undefined }
  }
  return { items: [], storeId: undefined, storeName: undefined }
}

export async function getCurrentCart(): Promise<{ items: CartItem[]; storeId?: string; storeName?: string }> {
  const { data, error } = await cartFetch<{ items: CartItem[]; storeId?: string; storeName?: string }>("/api/v1/cart")
  if (error) {
    throw new Error(error.message ?? "Failed to fetch cart")
  }
  return data ?? { items: [] }
}

export async function updateCartItemQuantity(productId: string, quantity: number): Promise<{ items: CartItem[]; storeId?: string; storeName?: string }> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/cart/items/${productId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ quantity }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`HTTP ${response.status}: ${text}`)
  }

  const result = (await response.json()) as CartResponse
  return extractCartItems(result)
}

export async function removeCartItem(productId: string): Promise<{ items: CartItem[]; storeId?: string; storeName?: string }> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/cart/items/${productId}`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`HTTP ${response.status}: ${text}`)
  }

  const result = (await response.json()) as CartResponse
  return extractCartItems(result)
}

export async function clearCart(): Promise<{ items: CartItem[]; storeId?: string; storeName?: string }> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/cart`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`HTTP ${response.status}: ${text}`)
  }

  const result = (await response.json()) as CartResponse
  return extractCartItems(result)
}
