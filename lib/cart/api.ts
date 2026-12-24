import { fetchFromServer } from "@/lib/fetch"
import type { Cart } from "@/lib/cart/types"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "")

/** Calls a cart endpoint; every one of them returns the updated cart. */
async function cartRequest(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: unknown
): Promise<Cart> {
  const response = await fetchFromServer(`${API_BASE_URL}/api/v1/cart${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const result = (await response.json().catch(() => null)) as {
    data?: Cart
    error?: { message?: string }
  } | null

  if (!response.ok || !result?.data) {
    throw new Error(
      result?.error?.message ?? "Could not update your cart. Please try again."
    )
  }
  return result.data
}

const itemPath = (productId: string) =>
  `/items/${encodeURIComponent(productId)}`

export const cartApi = {
  get: () => cartRequest("", "GET"),
  add: (productId: string, quantity: number) =>
    cartRequest("/items", "POST", { productId, quantity }),
  setQuantity: (productId: string, quantity: number) =>
    cartRequest(itemPath(productId), "PATCH", { quantity }),
  remove: (productId: string) => cartRequest(itemPath(productId), "DELETE"),
  clear: () => cartRequest("", "DELETE"),
}
